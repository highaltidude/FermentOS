import cron from "node-cron";
import { and, eq, isNull } from "drizzle-orm";
import {
  db,
  recipesTable,
  recipeIngredientsTable,
  recipeStepsTable,
  brewSessionsTable,
  brewSessionStatusLogTable,
  fermentationReadingsTable,
  sensorDevicesTable,
  sensorReadingsTable,
  sensorDeviceBrewAssignmentsTable,
  inventoryTable,
  equipmentTable,
  equipmentProfilesTable,
  tapsTable,
  outputDevicesTable,
  flowsTable,
  flowRecipesTable,
  appConfigTable,
} from "@workspace/db";
import { logger } from "../lib/logger";
import { buildRecipeSnapshot } from "../lib/recipeHistory";
import { probeDeviceKey } from "../lib/shellyProbes";
import { estimateBatteryPercent } from "../lib/batteryUtil";
import {
  DEMO_BREWERY_NAME,
  DEMO_ISPINDEL_INTERVAL_SEC,
  DEMO_ISPINDEL_KEY,
  DEMO_ISPINDEL_NAME,
  DEMO_SHELLY_HOST,
  demoChamberHistory,
  demoEquipment,
  demoEquipmentProfile,
  demoFlows,
  demoInventory,
  demoIspindelHistory,
  demoIspindelReading,
  demoRecipes,
  demoSessions,
  type DemoRecipeKey,
} from "../lib/demoBrewery";
import { ingestReading } from "./sensorIngest";

/** Demo mode: set only by docker-compose.demo.yml. */
export const isDemoMode = (): boolean => process.env["FERMENTOS_DEMO"] === "true";

const DAY_MS = 86_400_000;
const cToF = (c: number) => Math.round((c * 9 / 5 + 32) * 100) / 100;

/** True when the brewery has no recipes, brews or inventory: the only state the demo seeds into. */
async function isEmpty(): Promise<boolean> {
  const [recipe] = await db.select({ id: recipesTable.id }).from(recipesTable).limit(1);
  const [session] = await db.select({ id: brewSessionsTable.id }).from(brewSessionsTable).limit(1);
  const [item] = await db.select({ id: inventoryTable.id }).from(inventoryTable).limit(1);
  return !recipe && !session && !item;
}

/**
 * Fill an empty database with the sample brewery from lib/demoBrewery.ts.
 * Runs only in demo mode and never touches a database that already has
 * anything in it, so restarting the demo doesn't seed twice.
 */
export async function seedDemoIfEmpty(now = new Date()): Promise<void> {
  if (!isDemoMode()) return;
  if (!(await isEmpty())) {
    logger.info("Demo seed skipped: the database isn't empty");
    return;
  }

  await db.transaction(async (tx) => {
    const [profile] = await tx.insert(equipmentProfilesTable).values(demoEquipmentProfile()).returning();
    await tx.insert(equipmentTable).values(demoEquipment(now));
    await tx.insert(inventoryTable).values(demoInventory(now));

    // Recipes, keeping each one's rows for the brews' snapshots.
    const recipes = new Map<DemoRecipeKey, { id: number; snapshot: (at: Date) => ReturnType<typeof buildRecipeSnapshot> }>();
    for (const r of demoRecipes()) {
      const [recipe] = await tx.insert(recipesTable).values({ ...r.recipe, equipmentProfileId: profile!.id }).returning();
      const ingredients = await tx.insert(recipeIngredientsTable).values(r.ingredients.map((i) => ({ ...i, recipeId: recipe!.id }))).returning();
      const steps = await tx.insert(recipeStepsTable).values(r.steps.map((s) => ({ ...s, recipeId: recipe!.id }))).returning();
      recipes.set(r.key, { id: recipe!.id, snapshot: (at) => buildRecipeSnapshot(recipe!, ingredients, steps, null, at) });
    }

    // Brews, their stage history, hand readings and taps.
    let paleAle: { id: number; pitchedAt: Date } | null = null;
    for (const s of demoSessions(now)) {
      const recipe = recipes.get(s.recipeKey)!;
      const started = s.stages[0]!.at;
      const [session] = await tx
        .insert(brewSessionsTable)
        .values({ ...s.session, recipeId: recipe.id, recipeSnapshot: recipe.snapshot(started), createdAt: started, updatedAt: s.stages.at(-1)!.at })
        .returning();
      await tx.insert(brewSessionStatusLogTable).values(s.stages.map((st) => ({ brewSessionId: session!.id, status: st.status, changedAt: st.at })));
      if (s.manualReadings.length) {
        await tx.insert(fermentationReadingsTable).values(s.manualReadings.map((m) => ({ ...m, brewSessionId: session!.id, source: "manual" as const })));
      }
      if (s.tap) await tx.insert(tapsTable).values({ position: s.tap.position, brewSessionId: session!.id, tappedAt: s.tap.tappedAt });
      if (s.recipeKey === "paleAle") paleAle = { id: session!.id, pitchedAt: s.stages.find((st) => st.status === "fermenting")!.at };
    }
    if (!paleAle) throw new Error("The demo's fermenting brew is missing");

    // The iSpindel on the pale ale: its history, mirrored to the brew's chart as a real one would be.
    const history = demoIspindelHistory(now, paleAle.pitchedAt);
    const [ispindel] = await tx
      .insert(sensorDevicesTable)
      .values({ deviceType: "ispindel", deviceName: DEMO_ISPINDEL_NAME, deviceKey: DEMO_ISPINDEL_KEY, lastSeenAt: history.at(-1)?.at ?? now, createdAt: paleAle.pitchedAt })
      .returning();
    await tx.insert(sensorDeviceBrewAssignmentsTable).values({ deviceId: ispindel!.id, brewSessionId: paleAle.id, assignedAt: paleAle.pitchedAt, role: "fermenter" });
    for (let i = 0; i < history.length; i += 200) {
      const chunk = history.slice(i, i + 200);
      await tx.insert(sensorReadingsTable).values(chunk.map((r) => ({
        deviceId: ispindel!.id, brewSessionId: paleAle!.id, gravity: r.gravity, temperature: r.temperatureC, temperatureUnit: "C",
        angle: r.angle, battery: r.battery, batteryPercentEstimate: estimateBatteryPercent(r.battery), rssi: r.rssi,
        reportedInterval: DEMO_ISPINDEL_INTERVAL_SEC, receivedAt: r.at,
      })));
      await tx.insert(fermentationReadingsTable).values(chunk.map((r) => ({
        brewSessionId: paleAle!.id, readingAt: r.at, gravity: r.gravity, temperatureFahrenheit: cToF(r.temperatureC),
        notes: DEMO_ISPINDEL_NAME, source: "ispindel" as const, sensorDeviceId: ispindel!.id,
      })));
    }

    // The fermentation chamber: a Shelly on the simulator, its probe charted as the brew's reference.
    const [relay] = await tx
      .insert(outputDevicesTable)
      .values({ deviceType: "shelly_gen1", model: "SHSW-1", name: "Fermentation chamber", host: DEMO_SHELLY_HOST })
      .returning();
    const chamber = demoChamberHistory(now, paleAle.pitchedAt);
    const [probe] = await tx
      .insert(sensorDevicesTable)
      .values({ deviceType: "shelly_probe", deviceName: "Fermentation chamber probe", deviceKey: probeDeviceKey(relay!.id, 0), lastSeenAt: chamber.at(-1)?.at ?? now, createdAt: paleAle.pitchedAt })
      .returning();
    await tx.update(outputDevicesTable).set({ probeSensorDeviceId: probe!.id }).where(eq(outputDevicesTable.id, relay!.id));
    await tx.insert(sensorDeviceBrewAssignmentsTable).values({ deviceId: probe!.id, brewSessionId: paleAle.id, assignedAt: paleAle.pitchedAt, role: "reference" });
    if (chamber.length) {
      await tx.insert(sensorReadingsTable).values(chamber.map((c) => ({
        deviceId: probe!.id, brewSessionId: paleAle!.id, temperature: c.tempC, temperatureUnit: "C", receivedAt: c.at,
      })));
    }

    for (const f of demoFlows({ relayId: relay!.id, ispindelId: ispindel!.id })) {
      const [flow] = await tx.insert(flowsTable).values({ name: f.name, description: f.description, enabled: f.enabled, graph: f.graph }).returning();
      if (f.recipeKeys.length) {
        await tx.insert(flowRecipesTable).values(f.recipeKeys.map((k) => ({ flowId: flow!.id, recipeId: recipes.get(k)!.id })));
      }
    }

    await tx.insert(appConfigTable).values({ key: "brewery_name", value: DEMO_BREWERY_NAME }).onConflictDoNothing();
  });

  logger.info("Demo brewery seeded");
}

/**
 * Keep the demo iSpindel reporting every half hour, continuing its curve from
 * when its brew was pitched, so the demo doesn't go quiet (and its flows fail
 * safe on stale readings) a couple of hours after it starts. Readings go
 * through the normal ingest path, so charts and alerts treat them like a real
 * device's. Stops by itself if the device is removed or moved off its brew.
 */
export function startDemoFeeder(): void {
  if (!isDemoMode()) return;
  cron.schedule("*/30 * * * *", () => {
    feedDemoIspindel().catch((e) => logger.warn({ e }, "Demo iSpindel reading failed"));
  });
}

export async function feedDemoIspindel(now = new Date()): Promise<boolean> {
  const [device] = await db.select().from(sensorDevicesTable).where(eq(sensorDevicesTable.deviceKey, DEMO_ISPINDEL_KEY));
  if (!device) return false;
  const [assignment] = await db
    .select()
    .from(sensorDeviceBrewAssignmentsTable)
    .where(and(eq(sensorDeviceBrewAssignmentsTable.deviceId, device.id), isNull(sensorDeviceBrewAssignmentsTable.unassignedAt)));
  if (!assignment) return false;
  const r = demoIspindelReading((now.getTime() - assignment.assignedAt.getTime()) / DAY_MS);
  await ingestReading({
    deviceName: device.deviceName, deviceKey: DEMO_ISPINDEL_KEY, source: "ispindel",
    gravity: r.gravity, temperature: r.temperatureC, temperatureUnit: "C", angle: r.angle, battery: r.battery, rssi: r.rssi,
    interval: DEMO_ISPINDEL_INTERVAL_SEC,
  });
  return true;
}
