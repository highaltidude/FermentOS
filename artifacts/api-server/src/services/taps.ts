import { and, asc, desc, eq, gt, inArray, ne, sql } from "drizzle-orm";
import {
  db,
  tapsTable,
  brewSessionsTable,
  recipesTable,
  fermentationReadingsTable,
  brewSessionStatusLogTable,
} from "@workspace/db";
import { boardBeer, boardReadings, haTaps, localDate, readBubbles, type BoardReading, type HaTaps, type TapBeer } from "../lib/tapBoard";
import type { TapChange } from "../lib/tapEvents";
import { sharedResult } from "../lib/sharedResult";
import { emitTapChanges } from "./brewEvents";
import { tempReadings } from "../lib/tempSource";
import { getBreweryName } from "./breweryName";
import { getConfigValue, setConfigValue } from "./appConfig";

/** More faucets than any home kegerator, so a runaway client can't fill the table. */
export const MAX_TAPS = 24;

// Serialises adding and removing taps, whose positions must stay 1…N.
const TAP_LAYOUT_LOCK = 72_210_001;

type SessionRow = typeof brewSessionsTable.$inferSelect;
type TapRow = typeof tapsTable.$inferSelect;

export interface TapBatch {
  id: number;
  recipeName: string;
  packagedDate: string | null;
  packagingMethod: "keg" | "bottle" | null;
}

export interface TapView {
  id: number;
  position: number;
  label: string | null;
  tappedAt: string | null;
  batch: TapBatch | null;
}

export const KEGERATOR_THEMES = ["plain", "pub", "modern"] as const;
export type KegeratorTheme = (typeof KEGERATOR_THEMES)[number];
const THEME_KEY = "kegerator_theme";

/** How Kegerator Mode looks; plain unless a theme was chosen. */
export async function getKegeratorTheme(): Promise<KegeratorTheme> {
  const v = await getConfigValue(THEME_KEY);
  return (KEGERATOR_THEMES as readonly string[]).includes(v ?? "") ? (v as KegeratorTheme) : "plain";
}

const SHOW_BREWING_KEY = "kegerator_show_brewing";
const BUBBLES_KEY = "kegerator_bubbles";

export interface TapSettings {
  theme: KegeratorTheme;
  showBrewing: boolean;
  bubbles: boolean;
}

export async function getTapSettings(): Promise<TapSettings> {
  const [theme, showBrewing, bubbles] = await Promise.all([
    getKegeratorTheme(),
    getConfigValue(SHOW_BREWING_KEY),
    getConfigValue(BUBBLES_KEY),
  ]);
  return { theme, showBrewing: showBrewing === "true", bubbles: readBubbles(bubbles) };
}

export async function updateTapSettings(change: Partial<TapSettings>): Promise<TapSettings> {
  if (change.theme !== undefined) await setConfigValue(THEME_KEY, change.theme);
  if (change.showBrewing !== undefined) await setConfigValue(SHOW_BREWING_KEY, change.showBrewing ? "true" : "false");
  if (change.bubbles !== undefined) await setConfigValue(BUBBLES_KEY, change.bubbles ? "true" : "false");
  return getTapSettings();
}

/** Most brews the board shows at once; more would leave each graph too small to read. */
const MAX_BOARD_BREWS = 3;

export interface BoardBrew {
  name: string;
  style: string | null;
  status: "fermenting" | "conditioning";
  stageSince: string;
  originalGravity: number | null;
  unit: "F" | "C";
  tempRange: { min: number | null; max: number | null } | null;
  points: BoardReading[];
}

/**
 * What is fermenting or conditioning, for the kiosk: newest brews first,
 * each with its graph. The temperatures follow the same rules as the brew
 * page (the brew's chosen sensor, plus anything entered by hand) and come
 * in the fermentation temperature unit, as the stage's range is stored.
 */
export async function getBoardBrewing(): Promise<BoardBrew[]> {
  const rows = await db
    .select({ session: brewSessionsTable, recipe: recipesTable })
    .from(brewSessionsTable)
    .leftJoin(recipesTable, eq(brewSessionsTable.recipeId, recipesTable.id))
    .where(inArray(brewSessionsTable.status, ["fermenting", "conditioning"]))
    .orderBy(desc(brewSessionsTable.brewDate), desc(brewSessionsTable.id))
    .limit(MAX_BOARD_BREWS);
  if (rows.length === 0) return [];
  const ids = rows.map((r) => r.session.id);

  const [readings, log, unitSetting] = await Promise.all([
    db
      .select({
        brewSessionId: fermentationReadingsTable.brewSessionId,
        readingAt: fermentationReadingsTable.readingAt,
        temperatureFahrenheit: fermentationReadingsTable.temperatureFahrenheit,
        gravity: fermentationReadingsTable.gravity,
        sensorDeviceId: fermentationReadingsTable.sensorDeviceId,
      })
      .from(fermentationReadingsTable)
      .where(inArray(fermentationReadingsTable.brewSessionId, ids)),
    db
      .select({
        brewSessionId: brewSessionStatusLogTable.brewSessionId,
        status: brewSessionStatusLogTable.status,
        changedAt: brewSessionStatusLogTable.changedAt,
      })
      .from(brewSessionStatusLogTable)
      .where(inArray(brewSessionStatusLogTable.brewSessionId, ids)),
    getConfigValue("ferment_temp_unit"),
  ]);
  const unit: "F" | "C" = unitSetting === "C" ? "C" : "F";

  return rows.map(({ session, recipe }) => {
    const status = session.status as "fermenting" | "conditioning";
    const mine = readings.filter((r) => r.brewSessionId === session.id);
    // Temperatures from the chosen sensor only; gravity from every reading.
    const forTemp = new Set(tempReadings(mine, session.tempSensorId, (r) => r.sensorDeviceId));
    const points = boardReadings(
      mine.map((r) => ({ ...r, temperatureFahrenheit: forTemp.has(r) ? r.temperatureFahrenheit : null })),
      unit,
    );
    const entered = log
      .filter((e) => e.brewSessionId === session.id && e.status === status)
      .sort((a, b) => b.changedAt.getTime() - a.changedAt.getTime())[0];
    const cond = status === "conditioning";
    const min = (cond ? session.conditionTempMin : session.fermentTempMin) ?? (cond ? recipe?.conditionTempMin : recipe?.fermentTempMin) ?? null;
    const max = (cond ? session.conditionTempMax : session.fermentTempMax) ?? (cond ? recipe?.conditionTempMax : recipe?.fermentTempMax) ?? null;
    const planned = session.recipeSnapshot?.recipe ?? recipe;
    return {
      name: session.recipeName,
      style: planned?.style?.trim() || null,
      status,
      stageSince: (entered?.changedAt ?? new Date(`${session.brewDate}T00:00:00`)).toISOString(),
      originalGravity: session.originalGravityActual ?? planned?.originalGravity ?? null,
      unit,
      tempRange: min == null && max == null ? null : { min, max },
      points,
    };
  });
}

export interface TapBoard {
  title: string | null;
  theme: KegeratorTheme;
  brewing: BoardBrew[];
  bubbles: boolean;
  taps: { position: number; label: string | null; beer: TapBeer | null }[];
}

function toView(tap: TapRow, session: SessionRow | null): TapView {
  return {
    id: tap.id,
    position: tap.position,
    label: tap.label,
    tappedAt: tap.tappedAt,
    batch: session
      ? {
          id: session.id,
          recipeName: session.recipeName,
          packagedDate: session.packagedDate,
          packagingMethod: session.packagingMethod,
        }
      : null,
  };
}

async function tapsWithSessions() {
  return db
    .select({ tap: tapsTable, session: brewSessionsTable, recipe: recipesTable })
    .from(tapsTable)
    .leftJoin(brewSessionsTable, eq(tapsTable.brewSessionId, brewSessionsTable.id))
    .leftJoin(recipesTable, eq(brewSessionsTable.recipeId, recipesTable.id))
    .orderBy(asc(tapsTable.position));
}

export async function listTaps(): Promise<TapView[]> {
  const rows = await tapsWithSessions();
  return rows.map((r) => toView(r.tap, r.session));
}

async function getTapView(id: number): Promise<TapView | null> {
  const [row] = await db
    .select({ tap: tapsTable, session: brewSessionsTable })
    .from(tapsTable)
    .leftJoin(brewSessionsTable, eq(tapsTable.brewSessionId, brewSessionsTable.id))
    .where(eq(tapsTable.id, id));
  return row ? toView(row.tap, row.session) : null;
}

export async function getTapBoard(): Promise<TapBoard> {
  const [rows, title, settings] = await Promise.all([tapsWithSessions(), getBreweryName(), getTapSettings()]);
  return {
    title,
    theme: settings.theme,
    brewing: settings.showBrewing ? await getBoardBrewing() : [],
    bubbles: settings.bubbles,
    taps: rows.map((r) => ({
      position: r.tap.position,
      label: r.tap.label,
      beer: r.session ? boardBeer(r.session, r.recipe, r.tap.tappedAt) : null,
    })),
  };
}

async function buildHaTaps(): Promise<HaTaps> {
  const rows = await tapsWithSessions();
  return haTaps(rows.map((r) => ({
    position: r.tap.position,
    label: r.tap.label,
    beer: r.session ? boardBeer(r.session, r.recipe, r.tap.tappedAt) : null,
  })));
}

/**
 * /api/ha/taps. Home Assistant may poll it from several sensors at once, so
 * requests a few seconds apart share one read, like /api/ha/status.
 */
export const getHaTaps = sharedResult(5_000, buildHaTaps);

/** The stored photo filename of the batch on a tap, if it has one. */
export async function photoOnTap(position: number): Promise<string | null> {
  const [row] = await db
    .select({ photoPath: brewSessionsTable.photoPath })
    .from(tapsTable)
    .innerJoin(brewSessionsTable, eq(tapsTable.brewSessionId, brewSessionsTable.id))
    .where(eq(tapsTable.position, position));
  return row?.photoPath ?? null;
}

export type AddTapResult = { ok: true; tap: TapView } | { ok: false; error: string };

export async function addTap(label: string | null): Promise<AddTapResult> {
  const id = await db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${TAP_LAYOUT_LOCK})`);
    const [{ count, last }] = await tx
      .select({ count: sql<number>`count(*)::int`, last: sql<number>`coalesce(max(${tapsTable.position}), 0)::int` })
      .from(tapsTable);
    if (count >= MAX_TAPS) return null;
    const [tap] = await tx
      .insert(tapsTable)
      .values({ position: last + 1, label: label?.trim() || null })
      .returning({ id: tapsTable.id });
    return tap.id;
  });
  if (id === null) return { ok: false, error: `A kegerator can have at most ${MAX_TAPS} taps` };
  return { ok: true, tap: (await getTapView(id))! };
}

/** Remove a tap and move the ones after it up, keeping positions 1…N. */
export async function deleteTap(id: number): Promise<boolean> {
  return db.transaction(async (tx) => {
    await tx.execute(sql`select pg_advisory_xact_lock(${TAP_LAYOUT_LOCK})`);
    const [gone] = await tx.delete(tapsTable).where(eq(tapsTable.id, id)).returning({ position: tapsTable.position });
    if (!gone) return false;
    // Two steps, because position is unique and Postgres checks it row by
    // row: shifting 3→2 while 2 is still taken would fail part-way.
    await tx
      .update(tapsTable)
      .set({ position: sql`-${tapsTable.position}` })
      .where(gt(tapsTable.position, gone.position));
    await tx
      .update(tapsTable)
      .set({ position: sql`-${tapsTable.position} - 1`, updatedAt: new Date() })
      .where(sql`${tapsTable.position} < 0`);
    return true;
  });
}

export type UpdateTapResult =
  | { ok: true; tap: TapView }
  | { ok: false; status: 400 | 404; error: string };

/**
 * Rename a tap, put a batch on it or empty it. A batch can only be on one
 * tap, so putting it here takes it off any other. Only packaged batches go
 * on tap: one still fermenting isn't beer yet.
 */
export async function updateTap(
  id: number,
  change: { label?: string | null; brewSessionId?: number | null },
): Promise<UpdateTapResult> {
  // The taps whose batch changed, for the brew webhook once this is saved.
  const changes: TapChange[] = [];
  const result = await db.transaction(async (tx): Promise<UpdateTapResult | null> => {
    const [tap] = await tx.select().from(tapsTable).where(eq(tapsTable.id, id)).for("update");
    if (!tap) return { ok: false, status: 404, error: "Tap not found" };
    const before = async () => {
      if (tap.brewSessionId == null) return null;
      const [prev] = await tx
        .select({ name: brewSessionsTable.recipeName })
        .from(brewSessionsTable)
        .where(eq(brewSessionsTable.id, tap.brewSessionId));
      return { brewSessionId: tap.brewSessionId, name: prev?.name ?? "" };
    };

    const set: Partial<typeof tapsTable.$inferInsert> = { updatedAt: new Date() };
    if (change.label !== undefined) set.label = change.label?.trim() || null;

    if (change.brewSessionId === null) {
      set.brewSessionId = null;
      set.tappedAt = null;
      if (tap.brewSessionId != null) {
        changes.push({ position: tap.position, label: set.label !== undefined ? set.label : tap.label, before: await before(), afterBrewSessionId: null });
      }
    } else if (change.brewSessionId !== undefined && change.brewSessionId !== tap.brewSessionId) {
      const [session] = await tx
        .select({ id: brewSessionsTable.id, status: brewSessionsTable.status, name: brewSessionsTable.recipeName })
        .from(brewSessionsTable)
        .where(eq(brewSessionsTable.id, change.brewSessionId));
      if (!session) return { ok: false, status: 404, error: "Batch not found" };
      if (session.status !== "packaged") {
        return { ok: false, status: 400, error: "Only a packaged batch can go on tap" };
      }
      const emptied = await tx
        .update(tapsTable)
        .set({ brewSessionId: null, tappedAt: null, updatedAt: new Date() })
        .where(and(eq(tapsTable.brewSessionId, session.id), ne(tapsTable.id, id)))
        .returning({ position: tapsTable.position, label: tapsTable.label });
      for (const other of emptied) {
        changes.push({
          position: other.position,
          label: other.label,
          before: { brewSessionId: session.id, name: session.name },
          afterBrewSessionId: null,
        });
      }
      changes.push({
        position: tap.position,
        label: set.label !== undefined ? set.label : tap.label,
        before: await before(),
        afterBrewSessionId: session.id,
      });
      set.brewSessionId = session.id;
      set.tappedAt = localDate();
    }

    await tx.update(tapsTable).set(set).where(eq(tapsTable.id, id));
    return null;
  });
  if (result) return result;
  void emitTapChanges(changes);
  return { ok: true, tap: (await getTapView(id))! };
}

