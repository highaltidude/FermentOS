import { Router } from "express";
import { and, eq, ne, desc, gte, lte, isNull, inArray } from "drizzle-orm";
import { db, sensorDevicesTable, brewSessionsTable, fermentationReadingsTable, brewSessionStatusLogTable, sensorReadingsTable, sensorDeviceBrewAssignmentsTable, tapsTable } from "@workspace/db";
import {
  ListBrewSessionsQueryParams,
  CreateBrewSessionBody,
  UpdateBrewSessionBody,
  AddFermentationReadingBody,
  UpsertBrewRatingBody,
  ControlBoilBody,
  MarkDryHopAddedParams,
  SetBrewTempSensorBody,
} from "@workspace/api-zod";
import type { Request, Response, NextFunction } from "express";
import { boilPhase } from "../lib/boilTimer";
import { parseIdParam } from "../lib/http";
import { SESSION_UPLOADS_DIR } from "../lib/paths";
import { photoExtension, PHOTO_TYPE_MESSAGE } from "../lib/uploads";
import { scheduleBoilAlerts, clearBoilAlerts } from "../services/boilScheduler";
import { createBrewSession, recipeVariantsOf } from "../services/brewSessionCreate";
import { captureRecipeSnapshot, withoutSnapshot } from "../services/recipeSnapshot";
import { loadDryHopSchedule, scheduleForSession } from "../services/dryHops";
import { getAutoConditioning } from "../services/autoConditioning";
import { emitBrewStageChange, emitTapChanges } from "../services/brewEvents";
import type { TapChange } from "../lib/tapEvents";
import { overrulesAutoAdvance } from "../lib/autoAdvance";
import { diffRecipeSnapshots } from "../lib/recipeHistory";
import { brewRelayRuns, anyRelays } from "../services/relayRuns";
import {
  consumeRecipeIngredientsTx,
  isInventoryEnforcementEnabled,
  restoreDeductionsTx,
  ShortageAbort,
} from "../services/inventoryEnforcement";
import { redoesDeduction, type Deduction } from "../lib/inventoryLedger";
import multer from "multer";
import path from "path";
import fs from "fs";
import { randomBytes } from "crypto";

function calcAbv(og: number | null | undefined, fg: number | null | undefined): number | null {
  if (og == null || fg == null) return null;
  return Math.round((og - fg) * 131.25 * 100) / 100;
}

fs.mkdirSync(SESSION_UPLOADS_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, SESSION_UPLOADS_DIR),
  // The extension comes from the checked type, never the uploaded name.
  filename: (_req, file, cb) => {
    cb(null, `session-${Date.now()}-${randomBytes(4).toString("hex")}${photoExtension(file.mimetype)}`);
  },
});
const upload = multer({
  storage,
  limits: { fileSize: 20 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    if (photoExtension(file.mimetype)) return cb(null, true);
    cb(Object.assign(new Error(PHOTO_TYPE_MESSAGE), { status: 400, expose: true }));
  },
});

/** upload.single, answering a refused or oversized file with a JSON 4xx rather than a 500. */
function uploadPhoto(req: Request, res: Response, next: NextFunction): void {
  upload.single("photo")(req, res, (err: unknown) => {
    if (!err) return next();
    if (err instanceof multer.MulterError) {
      const status = err.code === "LIMIT_FILE_SIZE" ? 413 : 400;
      res.status(status).json({ error: err.code === "LIMIT_FILE_SIZE" ? "Photos can be at most 20 MB" : err.message });
      return;
    }
    if ((err as { expose?: boolean }).expose) {
      res.status(400).json({ error: (err as Error).message });
      return;
    }
    next(err);
  });
}

/** Best-effort removal of a stored photo; a failure is logged, never thrown. */
function unlinkSessionPhoto(req: Request, photoPath: string, failureMessage: string): void {
  const filePath = path.join(SESSION_UPLOADS_DIR, photoPath);
  try {
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
  } catch (err) {
    req.log.warn({ err, path: filePath }, failureMessage);
  }
}

const router = Router();

router.get("/brew-sessions", async (req, res) => {
  const query = ListBrewSessionsQueryParams.safeParse(req.query);
  if (!query.success) return res.status(400).json({ error: "Invalid query parameters" });

  const conditions = [
    query.data.status ? eq(brewSessionsTable.status, query.data.status) : undefined,
    query.data.recipeId ? eq(brewSessionsTable.recipeId, query.data.recipeId) : undefined,
  ].filter((c) => c !== undefined);

  const rows = await db
    .select()
    .from(brewSessionsTable)
    .where(conditions.length ? and(...conditions) : undefined)
    .orderBy(desc(brewSessionsTable.brewDate));

  return res.json(rows.map(withoutSnapshot));
});

router.post("/brew-sessions", async (req, res) => {
  const body = CreateBrewSessionBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const outcome = await createBrewSession(body.data);
  if (outcome.kind === "shortage") {
    return res.status(409).json({ error: "Insufficient inventory", shortages: outcome.shortages });
  }
  if (outcome.kind === "invalid_variant") {
    return res.status(400).json({
      error: `This recipe has several versions — choose one of: ${outcome.variants.join(", ")}`,
    });
  }
  return res.status(201).json(withoutSnapshot(outcome.session));
});

router.get("/brew-sessions/:id", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  const [session] = await db
    .select()
    .from(brewSessionsTable)
    .where(eq(brewSessionsTable.id, id));
  if (!session) return res.status(404).json({ error: "Brew session not found" });

  const [readings, statusLog] = await Promise.all([
    db
      .select()
      .from(fermentationReadingsTable)
      .where(eq(fermentationReadingsTable.brewSessionId, id))
      .orderBy(fermentationReadingsTable.readingAt),
    db
      .select()
      .from(brewSessionStatusLogTable)
      .where(eq(brewSessionStatusLogTable.brewSessionId, id))
      .orderBy(brewSessionStatusLogTable.changedAt),
  ]);

  return res.json({ ...withoutSnapshot(session), readings, statusLog });
});

// The recipe as this batch was brewed, and what has changed in it since.
// ── PUT /brew-sessions/:id/temp-sensor ────────────────────────────────────
// Which fermenter sensor the brew's temperature comes from; null for all.
router.put("/brew-sessions/:id/temp-sensor", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;
  const body = SetBrewTempSensorBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "sensorDeviceId must be a sensor id or null" });

  const [existing] = await db.select({ id: brewSessionsTable.id }).from(brewSessionsTable).where(eq(brewSessionsTable.id, id));
  if (!existing) return res.status(404).json({ error: "Brew session not found" });

  const sensorDeviceId = body.data.sensorDeviceId ?? null;
  if (sensorDeviceId != null) {
    const [onBrew] = await db
      .select({ id: sensorDeviceBrewAssignmentsTable.id })
      .from(sensorDeviceBrewAssignmentsTable)
      .where(and(
        eq(sensorDeviceBrewAssignmentsTable.deviceId, sensorDeviceId),
        eq(sensorDeviceBrewAssignmentsTable.brewSessionId, id),
        isNull(sensorDeviceBrewAssignmentsTable.unassignedAt),
        eq(sensorDeviceBrewAssignmentsTable.role, "fermenter"),
      ));
    if (!onBrew) return res.status(409).json({ error: "That sensor isn't a fermenter sensor on this brew" });
  }

  const [session] = await db
    .update(brewSessionsTable)
    .set({ tempSensorId: sensorDeviceId, updatedAt: new Date() })
    .where(eq(brewSessionsTable.id, id))
    .returning();
  return res.json(withoutSnapshot(session!));
});

// ── GET /brew-sessions/:id/relay-runs ─────────────────────────────────────
router.get("/brew-sessions/:id/relay-runs", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;
  const [session] = await db.select({ id: brewSessionsTable.id }).from(brewSessionsTable).where(eq(brewSessionsTable.id, id));
  if (!session) return res.status(404).json({ error: "Brew session not found" });
  const [runs, hasRelays] = await Promise.all([brewRelayRuns(id), anyRelays()]);
  return res.json({ runs, hasRelays });
});

router.get("/brew-sessions/:id/recipe-snapshot", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  const [session] = await db
    .select({ recipeId: brewSessionsTable.recipeId, recipeSnapshot: brewSessionsTable.recipeSnapshot })
    .from(brewSessionsTable)
    .where(eq(brewSessionsTable.id, id));
  if (!session) return res.status(404).json({ error: "Brew session not found" });

  const snapshot = session.recipeSnapshot ?? null;
  const live = snapshot && session.recipeId != null
    ? await captureRecipeSnapshot(session.recipeId, snapshot.variant)
    : null;
  return res.json({ snapshot, changesSinceBrew: snapshot && live ? diffRecipeSnapshots(snapshot, live) : null });
});

router.put("/brew-sessions/:id", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  const body = UpdateBrewSessionBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const existing = await db.select().from(brewSessionsTable).where(eq(brewSessionsTable.id, id));
  if (!existing[0]) return res.status(404).json({ error: "Brew session not found" });

  const { brewDate: brewDateRawUpd, plannedDate: plannedDateRawUpd, ...restUpdate } = body.data;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updatePayload: any = { ...restUpdate, updatedAt: new Date() };
  if (brewDateRawUpd !== undefined) updatePayload.brewDate = brewDateRawUpd;
  // plannedDate is nullable — explicit null clears it, undefined leaves untouched.
  if (plannedDateRawUpd !== undefined) updatePayload.plannedDate = plannedDateRawUpd;

  // The version only means something against the recipe it belongs to, so
  // check it whenever either of the two changes.
  if (body.data.recipeVariant !== undefined || body.data.recipeId !== undefined) {
    const recipeId = body.data.recipeId !== undefined ? body.data.recipeId : existing[0].recipeId;
    const variants = await recipeVariantsOf(recipeId);
    if (!variants) {
      updatePayload.recipeVariant = null;
    } else {
      // Left out, the stored version has to be one this recipe has: after a
      // switch of recipe it may be null or the old recipe's.
      const variant = body.data.recipeVariant !== undefined ? body.data.recipeVariant : existing[0].recipeVariant;
      if (!variant || !variants.includes(variant)) {
        return res.status(400).json({
          error: `This recipe has several versions — choose one of: ${variants.join(", ")}`,
        });
      }
    }
  }

  // Done here rather than in the page so a move back from Home Assistant or a
  // script counts too; otherwise the next auto-advance check would undo it.
  if (body.data.status === "fermenting" && existing[0].status === "conditioning" && overrulesAutoAdvance({
    fromStatus: existing[0].status,
    toStatus: body.data.status,
    perBrew: existing[0].autoAdvanceToConditioning,
    global: await getAutoConditioning(),
    requested: body.data.autoAdvanceToConditioning,
  })) {
    updatePayload.autoAdvanceToConditioning = false;
  }

  // Auto-calculate ABV when session is packaged or when OG/FG change on a packaged session
  const resultingStatus = updatePayload.status ?? existing[0].status;
  const resultingOg = updatePayload.originalGravityActual ?? existing[0].originalGravityActual;
  const resultingFg = updatePayload.finalGravityActual ?? existing[0].finalGravityActual;

  if (resultingStatus === "packaged" && updatePayload.abvActual === undefined) {
    const gravityChanged =
      updatePayload.originalGravityActual !== undefined ||
      updatePayload.finalGravityActual !== undefined;
    if (existing[0].abvActual == null || gravityChanged) {
      const calculated = calcAbv(resultingOg, resultingFg);
      if (calculated != null) updatePayload.abvActual = calculated;
    }
  }

  // Re-take the recipe-as-brewed record when the batch is pointed at another
  // recipe or version, and when brew day ends: sessions are often made ahead
  // of time, and edits up to then are part of what was brewed. Unlinking the
  // recipe keeps the record it had.
  const nextRecipeId = body.data.recipeId !== undefined ? body.data.recipeId : existing[0].recipeId;
  const nextVariant = updatePayload.recipeVariant !== undefined ? updatePayload.recipeVariant : existing[0].recipeVariant;
  const leavesBrewDay = existing[0].status === "brew_day" && body.data.status !== undefined && body.data.status !== "brew_day";
  if (nextRecipeId != null && (leavesBrewDay || nextRecipeId !== existing[0].recipeId || nextVariant !== existing[0].recipeVariant)) {
    const snapshot = await captureRecipeSnapshot(nextRecipeId, nextVariant ?? null);
    if (snapshot) updatePayload.recipeSnapshot = snapshot;
  }

  // A batch that took stock gives it back and takes what the new recipe,
  // version or brew-day batch size needs instead: all of it, or none if the
  // new amounts are short.
  const nextBatchSize: number = updatePayload.batchSizeGallons ?? existing[0].batchSizeGallons;
  const redo = redoesDeduction({
    deductions: existing[0].inventoryDeductions,
    status: existing[0].status,
    before: { recipeId: existing[0].recipeId, recipeVariant: existing[0].recipeVariant, batchSizeGallons: existing[0].batchSizeGallons },
    after: { recipeId: nextRecipeId ?? null, recipeVariant: nextVariant ?? null, batchSizeGallons: nextBatchSize },
  });

  let session: typeof brewSessionsTable.$inferSelect | undefined;
  if (redo && nextRecipeId != null) {
    const enforce = await isInventoryEnforcementEnabled();
    try {
      session = await db.transaction(async (tx) => {
        // Re-read under a lock so two edits at once can't both give the stock back.
        const [locked] = await tx
          .select({ inventoryDeductions: brewSessionsTable.inventoryDeductions })
          .from(brewSessionsTable)
          .where(eq(brewSessionsTable.id, id))
          .for("update");
        if (!locked) return undefined;
        await restoreDeductionsTx(tx, locked.inventoryDeductions ?? []);
        let inventoryDeductions: Deduction[] | null = null;
        if (enforce) {
          const result = await consumeRecipeIngredientsTx(tx, nextRecipeId, nextVariant ?? null, nextBatchSize);
          if (!result.ok) throw new ShortageAbort(result.shortages);
          inventoryDeductions = result.deductions;
        }
        const [row] = await tx
          .update(brewSessionsTable)
          .set({ ...updatePayload, inventoryDeductions })
          .where(eq(brewSessionsTable.id, id))
          .returning();
        return row;
      });
    } catch (err) {
      if (err instanceof ShortageAbort) {
        return res.status(409).json({ error: "Insufficient inventory", shortages: err.shortages });
      }
      throw err;
    }
  } else {
    [session] = await db.update(brewSessionsTable).set(updatePayload).where(eq(brewSessionsTable.id, id)).returning();
  }
  if (!session) return res.status(404).json({ error: "Brew session not found" });

  // A running boil's alerts were built from the old version's additions.
  if (session.recipeId !== existing[0].recipeId || session.recipeVariant !== existing[0].recipeVariant) {
    await scheduleBoilAlerts(id).catch((err) =>
      req.log.error({ err, brewSessionId: id }, "Failed to schedule boil alerts"));
  }

  if (body.data.status && body.data.status !== existing[0].status) {
    await db.insert(brewSessionStatusLogTable).values({
      brewSessionId: id,
      status: body.data.status,
      changedAt: new Date(),
    });
    // Not awaited: a slow webhook must not hold up the save.
    void emitBrewStageChange(id, existing[0].status, body.data.status, { automatic: false });
  }

  // Auto-unassign any active sensor devices when a session is marked packaged
  let devicesUnassigned = 0;
  if (body.data.status === "packaged") {
    const result = await db
      .update(sensorDeviceBrewAssignmentsTable)
      .set({ unassignedAt: new Date() })
      .where(
        and(
          eq(sensorDeviceBrewAssignmentsTable.brewSessionId, id),
          isNull(sensorDeviceBrewAssignmentsTable.unassignedAt),
        )
      )
      .returning();
    devicesUnassigned = result.length;
  }

  return res.json({ ...withoutSnapshot(session), devicesUnassigned });
});

router.delete("/brew-sessions/:id", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  // A batch deleted on brew day was most likely made by mistake, so the stock
  // it took goes back. Past brew day the ingredients really were used.
  // The foreign key empties its tap without a word, so note the tap first
  // and tell the brew webhook once the batch is gone.
  const { photoPath, emptiedTap } = await db.transaction(async (tx) => {
    const [onTap] = await tx
      .select({ position: tapsTable.position, label: tapsTable.label, name: brewSessionsTable.recipeName })
      .from(tapsTable)
      .innerJoin(brewSessionsTable, eq(tapsTable.brewSessionId, brewSessionsTable.id))
      .where(eq(tapsTable.brewSessionId, id));
    // The foreign key alone would leave the tap's date behind on an empty tap.
    if (onTap) {
      await tx
        .update(tapsTable)
        .set({ brewSessionId: null, tappedAt: null, updatedAt: new Date() })
        .where(eq(tapsTable.brewSessionId, id));
    }
    const [gone] = await tx
      .delete(brewSessionsTable)
      .where(eq(brewSessionsTable.id, id))
      .returning({
        status: brewSessionsTable.status,
        inventoryDeductions: brewSessionsTable.inventoryDeductions,
        photoPath: brewSessionsTable.photoPath,
      });
    if (gone?.status === "brew_day" && gone.inventoryDeductions?.length) {
      await restoreDeductionsTx(tx, gone.inventoryDeductions);
    }
    const emptiedTap: TapChange | null = gone && onTap
      ? { position: onTap.position, label: onTap.label, before: { brewSessionId: id, name: onTap.name }, afterBrewSessionId: null }
      : null;
    return { photoPath: gone?.photoPath ?? null, emptiedTap };
  });
  if (emptiedTap) void emitTapChanges([emptiedTap]);
  if (photoPath) unlinkSessionPhoto(req, photoPath, "Failed to delete photo file");
  clearBoilAlerts(id);
  return res.status(204).send();
});

router.get("/brew-sessions/:id/readings", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  const readings = await db
    .select()
    .from(fermentationReadingsTable)
    .where(eq(fermentationReadingsTable.brewSessionId, id))
    .orderBy(fermentationReadingsTable.readingAt);

  return res.json(readings);
});

router.post("/brew-sessions/:id/readings", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  const body = AddFermentationReadingBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const [reading] = await db
    .insert(fermentationReadingsTable)
    .values({ ...body.data, brewSessionId: id, readingAt: new Date(body.data.readingAt), source: "manual" })
    .returning();
  return res.status(201).json(reading);
});

router.delete("/readings/:id", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  // Fetch the reading before deleting so we know the source and readingAt
  const [reading] = await db
    .select()
    .from(fermentationReadingsTable)
    .where(eq(fermentationReadingsTable.id, id));

  if (reading?.source === "ispindel" || reading?.source === "shelly") {
    // Unlink the sensor reading this row mirrors, so it leaves the brew's
    // telemetry too: the same brew, within a minute, and only from the sensor
    // that sent it, so another sensor reporting at the same moment keeps its
    // reading. Rows mirrored before sensor_device_id existed name the sensor
    // in their notes; if even that finds nothing, any sensor's reading in the
    // window goes, as before.
    let deviceIds = reading.sensorDeviceId != null ? [reading.sensorDeviceId] : [];
    if (deviceIds.length === 0 && reading.notes) {
      const shellyType = eq(sensorDevicesTable.deviceType, "shelly_probe");
      const named = await db
        .select({ id: sensorDevicesTable.id })
        .from(sensorDevicesTable)
        .where(and(
          eq(sensorDevicesTable.deviceName, reading.notes),
          reading.source === "shelly" ? shellyType : ne(sensorDevicesTable.deviceType, "shelly_probe"),
        ));
      deviceIds = named.map((d) => d.id);
    }
    const readingTime = new Date(reading.readingAt);
    const windowStart = new Date(readingTime.getTime() - 60_000);
    const windowEnd = new Date(readingTime.getTime() + 60_000);
    await db
      .update(sensorReadingsTable)
      .set({ brewSessionId: null })
      .where(
        and(
          eq(sensorReadingsTable.brewSessionId, reading.brewSessionId),
          gte(sensorReadingsTable.receivedAt, windowStart),
          lte(sensorReadingsTable.receivedAt, windowEnd),
          deviceIds.length > 0 ? inArray(sensorReadingsTable.deviceId, deviceIds) : undefined,
        )
      );
  }

  await db.delete(fermentationReadingsTable).where(eq(fermentationReadingsTable.id, id));
  return res.status(204).send();
});

router.delete("/status-log/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });

  await db.delete(brewSessionStatusLogTable).where(eq(brewSessionStatusLogTable.id, id));
  return res.status(204).send();
});

router.post("/brew-sessions/:id/photo", uploadPhoto, async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file uploaded" });
  // The file is already on disk by now, so a refused upload removes it.
  const refuse = (status: number, error: string) => {
    unlinkSessionPhoto(req, req.file!.filename, "Failed to delete refused photo");
    return res.status(status).json({ error });
  };
  const id = Number(req.params.id);
  if (!id) return refuse(400, "Invalid id");

  const [existing] = await db.select().from(brewSessionsTable).where(eq(brewSessionsTable.id, id));
  if (!existing) return refuse(404, "Brew session not found");

  if (existing.photoPath) unlinkSessionPhoto(req, existing.photoPath, "Failed to delete previous photo");

  const filename = req.file.filename;
  await db.update(brewSessionsTable).set({ photoPath: filename, updatedAt: new Date() }).where(eq(brewSessionsTable.id, id));
  return res.json({ photoPath: filename });
});

router.delete("/brew-sessions/:id/photo", async (req, res) => {
  const id = Number(req.params.id);
  if (!id) return res.status(400).json({ error: "Invalid id" });

  const [existing] = await db.select().from(brewSessionsTable).where(eq(brewSessionsTable.id, id));
  if (!existing) return res.status(404).json({ error: "Brew session not found" });

  if (existing.photoPath) unlinkSessionPhoto(req, existing.photoPath, "Failed to delete photo file");

  await db.update(brewSessionsTable).set({ photoPath: null, updatedAt: new Date() }).where(eq(brewSessionsTable.id, id));
  return res.status(204).send();
});

// Boil timer. Its own sub-resource for the same reason as the scorecard below:
// the detail page re-sends the whole session on every save, which would stomp
// on a running timer. Every change reschedules the server-side addition alerts.
router.post("/brew-sessions/:id/boil", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  const body = ControlBoilBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const [existing] = await db.select().from(brewSessionsTable).where(eq(brewSessionsTable.id, id));
  if (!existing) return res.status(404).json({ error: "Brew session not found" });

  const { action, boilMinutes, doneAdditionIds } = body.data;
  const phase = boilPhase(existing);
  const now = new Date();
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const update: any = { updatedAt: now };

  switch (action) {
    case "start":
      if (boilMinutes == null) return res.status(400).json({ error: "boilMinutes is required to start" });
      Object.assign(update, {
        boilMinutes,
        boilStartedAt: now,
        boilPausedAt: null,
        boilPausedMs: 0,
        boilEndedAt: null,
        boilDoneAdditionIds: doneAdditionIds ?? [],
      });
      break;
    case "pause":
      if (phase !== "running") return res.status(400).json({ error: "Boil is not running" });
      update.boilPausedAt = now;
      break;
    case "resume":
      if (phase !== "paused") return res.status(400).json({ error: "Boil is not paused" });
      update.boilPausedMs = (existing.boilPausedMs ?? 0) + (now.getTime() - existing.boilPausedAt!.getTime());
      update.boilPausedAt = null;
      break;
    case "finish":
      if (phase !== "running" && phase !== "paused") return res.status(400).json({ error: "Boil is not in progress" });
      // Fold an open pause in so elapsed time stays correct after the fact.
      if (existing.boilPausedAt) {
        update.boilPausedMs = (existing.boilPausedMs ?? 0) + (now.getTime() - existing.boilPausedAt.getTime());
        update.boilPausedAt = null;
      }
      update.boilEndedAt = now;
      break;
    case "reset":
      Object.assign(update, {
        boilMinutes: null,
        boilStartedAt: null,
        boilPausedAt: null,
        boilPausedMs: null,
        boilEndedAt: null,
        boilDoneAdditionIds: null,
      });
      break;
    case "checklist":
      break;
  }

  if (action !== "start" && action !== "reset") {
    // Lengthening or shortening a boil already under way.
    if (boilMinutes != null) {
      if (phase === "idle") return res.status(400).json({ error: "Boil has not started" });
      update.boilMinutes = boilMinutes;
    }
    if (doneAdditionIds !== undefined) update.boilDoneAdditionIds = doneAdditionIds;
  }

  const [session] = await db.update(brewSessionsTable).set(update).where(eq(brewSessionsTable.id, id)).returning();

  // A failure to schedule must not fail the request — the timer itself is
  // saved and the page still counts down and beeps.
  await scheduleBoilAlerts(id).catch((err) =>
    req.log.error({ err, brewSessionId: id }, "Failed to schedule boil alerts"));

  return res.json(withoutSnapshot(session!));
});

// Dry hop schedule. Marking an addition added is what clears its repeating
// reminder: the alert monitor resolves the row on its next tick. Kept out of
// UpdateBrewSessionBody for the same stomping reason as the boil timer.
router.get("/brew-sessions/:id/dry-hops", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;
  const schedule = await loadDryHopSchedule(id);
  if (!schedule) return res.status(404).json({ error: "Brew session not found" });
  return res.json(schedule);
});

async function setDryHopAdded(req: Request, res: Response, added: boolean) {
  const params = MarkDryHopAddedParams.safeParse(req.params);
  if (!params.success) return res.status(400).json({ error: "Invalid id" });
  const { id, ingredientId } = params.data;

  const [existing] = await db.select().from(brewSessionsTable).where(eq(brewSessionsTable.id, id));
  if (!existing) return res.status(404).json({ error: "Brew session not found" });

  const ids = new Set(existing.dryHopAddedIds ?? []);
  if (added) ids.add(ingredientId);
  else ids.delete(ingredientId);

  const [session] = await db
    .update(brewSessionsTable)
    .set({ dryHopAddedIds: [...ids], updatedAt: new Date() })
    .where(eq(brewSessionsTable.id, id))
    .returning();
  return res.json(await scheduleForSession(session!));
}

router.post("/brew-sessions/:id/dry-hops/:ingredientId/added", (req, res) => setDryHopAdded(req, res, true));
router.delete("/brew-sessions/:id/dry-hops/:ingredientId/added", (req, res) => setDryHopAdded(req, res, false));

// The tasting scorecard lives on its own sub-resource rather than in
// UpdateBrewSessionBody: the detail page re-sends the whole session on every
// mutation, so a scorecard field in that body would be nulled out by an
// unrelated status or gravity save.
router.put("/brew-sessions/:id/rating", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  const body = UpsertBrewRatingBody.safeParse(req.body);
  if (!body.success) return res.status(400).json({ error: "Invalid request body" });

  const [session] = await db
    .update(brewSessionsTable)
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    .set({ ...body.data, ratedAt: new Date(), updatedAt: new Date() } as any)
    .where(eq(brewSessionsTable.id, id))
    .returning();
  if (!session) return res.status(404).json({ error: "Brew session not found" });
  return res.json(withoutSnapshot(session!));
});

router.delete("/brew-sessions/:id/rating", async (req, res) => {
  const id = parseIdParam(req, res);
  if (id === undefined) return;

  await db
    .update(brewSessionsTable)
    .set({
      appearanceAromaScore: null,
      flavorBalanceScore: null,
      mouthfeelScore: null,
      overallScore: null,
      offFlavors: null,
      brewAgain: null,
      ratedAt: null,
      updatedAt: new Date(),
    })
    .where(eq(brewSessionsTable.id, id));
  return res.status(204).send();
});

export default router;
