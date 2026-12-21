import { sql } from "drizzle-orm";
import { db } from "@workspace/db";
import { logger } from "./logger";

/**
 * One-shot data migrations that need to run after a deploy. Each step is
 * idempotent so it's safe to re-run on every boot.
 */
export async function migrateLegacyStatuses(): Promise<void> {
  // Self-healing schema patch: the standard update path runs `drizzle-kit
  // push`, but home-lab users who only `git pull` + restart (or who use the
  // in-app updater on a stale snapshot) would otherwise crash on missing
  // column errors. `IF NOT EXISTS` makes this safely idempotent.
  await db.execute(
    sql`ALTER TABLE brew_sessions ADD COLUMN IF NOT EXISTS planned_date date`,
  );

  // ── Fermentation reading source column (v3) ───────────────────────────
  // Add source column with a default of 'manual', then backfill any rows
  // that were mirrored from iSpindel (identified by the old '[iSpindel]'
  // note prefix written by the pre-source-column mirroring code).
  await db.execute(
    sql`ALTER TABLE fermentation_readings ADD COLUMN IF NOT EXISTS source text NOT NULL DEFAULT 'manual'`,
  );
  const backfilled = await db.execute(
    sql`UPDATE fermentation_readings SET source = 'ispindel' WHERE source = 'manual' AND notes LIKE '[iSpindel]%'`,
  );
  const backfilledCount = (backfilled as { rowCount?: number }).rowCount ?? 0;
  if (backfilledCount > 0) {
    logger.info({ rows: backfilledCount }, "Backfilled fermentation_readings.source = ispindel for legacy iSpindel mirrors");
  }

  // ── Tasting scorecard (v4) ────────────────────────────────────────────
  // Same self-healing rationale as above, then a one-time rescale of the
  // legacy 1-5 star rating onto the new 1-10 overall score. The rescale is a
  // separate column rather than an in-place UPDATE precisely so it can be
  // guarded: `overall_score IS NULL` can't be satisfied twice, whereas an
  // in-place `rating = rating * 2` would re-double a legitimate new score on
  // the next boot.
  for (const [column, type] of [
    ["appearance_aroma_score", "integer"],
    ["flavor_balance_score", "integer"],
    ["mouthfeel_score", "integer"],
    ["overall_score", "integer"],
    ["off_flavors", "text[]"],
    ["brew_again", "text"],
    ["rated_at", "timestamp with time zone"],
  ] as const) {
    await db.execute(
      sql`ALTER TABLE brew_sessions ADD COLUMN IF NOT EXISTS ${sql.raw(column)} ${sql.raw(type)}`,
    );
  }

  // The legacy `rating` column is dropped here rather than by drizzle-kit.
  // Plain `push` — what entrypoint.sh, update.sh and install.sh all run —
  // prompts before a data-loss statement and, with no TTY, takes the default
  // and aborts, exiting 0 without dropping anything. So the drop has to be
  // explicit, and it has to come after the rescale: someone upgrading straight
  // from a pre-1.4.0 release has never run the backfill, and would otherwise
  // lose their stars without them ever reaching overall_score.
  //
  // The whole block can go once every supported install has booted a release
  // containing it — at that point no database still has the column.
  const ratingColumn = await db.execute(
    sql`SELECT 1 FROM information_schema.columns WHERE table_name = 'brew_sessions' AND column_name = 'rating'`,
  );
  if (((ratingColumn as { rowCount?: number }).rowCount ?? 0) > 0) {
    // LEAST(..., 10) because the old rating column carried no bounds — a stray
    // value above 5 would otherwise rescale to an out-of-range score.
    const rescaled = await db.execute(
      sql`UPDATE brew_sessions SET overall_score = LEAST(rating * 2, 10), rated_at = COALESCE(rated_at, updated_at) WHERE rating IS NOT NULL AND overall_score IS NULL`,
    );
    const rescaledCount = (rescaled as { rowCount?: number }).rowCount ?? 0;
    if (rescaledCount > 0) {
      logger.info({ rows: rescaledCount }, "Rescaled legacy 1-5 brew_sessions.rating onto 1-10 overall_score");
    }

    await db.execute(sql`ALTER TABLE brew_sessions DROP COLUMN IF EXISTS rating`);
    logger.info("Dropped legacy brew_sessions.rating column");
  }

  // ── Packaging method (v5) ─────────────────────────────────────────────
  // Same self-healing rationale as above. Nullable with no default: null
  // means "not packaged yet, or packaged before this was tracked", which is
  // exactly right for every existing row.
  await db.execute(
    sql`ALTER TABLE brew_sessions ADD COLUMN IF NOT EXISTS packaging_method text`,
  );

  // ── Recipe water ──────────────────────────────────────────────────────
  // Same self-healing rationale. Null is "no water saved", right for every
  // existing recipe.
  await db.execute(sql`ALTER TABLE recipes ADD COLUMN IF NOT EXISTS water jsonb`);

  // ── A brew's temperature sensor ───────────────────────────────────────
  // Null is "every fermenter sensor", what every existing brew already does.
  await db.execute(sql`ALTER TABLE brew_sessions ADD COLUMN IF NOT EXISTS temp_sensor_id integer`);

  // ── Sensor reading lookups ────────────────────────────────────────────
  // Same self-healing rationale. Readings are always read per device by
  // time; without this index a long-running install scans the whole table
  // on every poll. Same name as the schema's, so drizzle-kit push agrees.
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS sensor_readings_device_received_idx ON sensor_readings (device_id, received_at)`,
  );
  // A brew's readings are read by brew and time (the dashboard, the brew
  // page, the tap board), and mirrored sensors add one every few minutes.
  await db.execute(
    sql`CREATE INDEX IF NOT EXISTS fermentation_readings_session_reading_idx ON fermentation_readings (brew_session_id, reading_at)`,
  );

  // ── Lifecycle simplification (v2) ─────────────────────────────────────
  // Old stages: planned → scheduled → brewing → fermenting → conditioning
  //             → packaged → complete
  // New stages: brew_day → fermenting → conditioning → packaged
  //
  // Mapping:
  //   planned   → brew_day  (was a draft/scheduled state, treated as not-yet-started)
  //   scheduled → brew_day  (same)
  //   brewing   → brew_day  (was the active brew-day stage, now renamed)
  //   complete  → packaged  (terminal state consolidated into packaged)
  //   fermenting, conditioning, packaged — unchanged
  const sessionsBrew = await db.execute(
    sql`UPDATE brew_sessions SET status = 'brew_day' WHERE status IN ('planned', 'scheduled', 'brewing')`,
  );
  const logBrew = await db.execute(
    sql`UPDATE brew_session_status_log SET status = 'brew_day' WHERE status IN ('planned', 'scheduled', 'brewing')`,
  );
  const sessionsComplete = await db.execute(
    sql`UPDATE brew_sessions SET status = 'packaged' WHERE status = 'complete'`,
  );
  const logComplete = await db.execute(
    sql`UPDATE brew_session_status_log SET status = 'packaged' WHERE status = 'complete'`,
  );

  const brewCount = ((sessionsBrew as { rowCount?: number }).rowCount ?? 0) +
    ((logBrew as { rowCount?: number }).rowCount ?? 0);
  const completeCount = ((sessionsComplete as { rowCount?: number }).rowCount ?? 0) +
    ((logComplete as { rowCount?: number }).rowCount ?? 0);

  if (brewCount > 0) {
    logger.info({ rows: brewCount }, "Migrated legacy planned/scheduled/brewing → brew_day");
  }
  if (completeCount > 0) {
    logger.info({ rows: completeCount }, "Migrated legacy complete → packaged");
  }

  // ── Sensor roles on a brew (fermenter / reference) ────────────────────
  // Same self-healing rationale. Existing assignments are fermenter sensors.
  await db.execute(
    sql`ALTER TABLE sensor_device_brew_assignments ADD COLUMN IF NOT EXISTS role text NOT NULL DEFAULT 'fermenter'`,
  );
  await db.execute(
    sql`ALTER TABLE fermentation_readings ADD COLUMN IF NOT EXISTS sensor_device_id integer`,
  );
  // Mirrored rows from before sensor_device_id carry only the device's name
  // (in notes). Link them where that name belongs to exactly one sensor of the
  // matching kind, so switching a sensor to reference can find its rows even
  // after it's renamed. Rows already linked are skipped, so this is idempotent.
  const linked = await db.execute(sql`
    UPDATE fermentation_readings fr
    SET sensor_device_id = sd.id
    FROM sensor_devices sd
    WHERE fr.sensor_device_id IS NULL
      AND fr.source IN ('ispindel', 'shelly')
      AND fr.notes = sd.device_name
      AND (CASE WHEN sd.device_type = 'shelly_probe' THEN 'shelly' ELSE 'ispindel' END) = fr.source
      AND (SELECT count(*) FROM sensor_devices s2
           WHERE s2.device_name = sd.device_name
             AND (CASE WHEN s2.device_type = 'shelly_probe' THEN 'shelly' ELSE 'ispindel' END) = fr.source) = 1
  `);
  const linkedCount = (linked as { rowCount?: number }).rowCount ?? 0;
  if (linkedCount > 0) {
    logger.info({ rows: linkedCount }, "Linked mirrored fermentation_readings to their sensor");
  }
}

/**
 * Moves the single legacy `supplier` / `cost` pair on each inventory item into
 * the `suppliers` list. Runs at boot and after a backup restore, since a backup
 * from before the list existed comes back with only the old columns filled.
 *
 * The same UPDATE clears the legacy pair, which makes the move one-shot: an
 * item whose suppliers were all deleted on purpose doesn't get its old one
 * copied back on the next boot. The columns themselves stay (see the schema).
 * An item that already has suppliers (legacy pair set again after a rollback)
 * gets the legacy one appended, unpreferred, rather than losing it.
 */
/**
 * Readings stored before #277 kept the iSpindel ingest token in raw_payload,
 * where anyone who could see the device could read it. Strip it from every
 * row; on an install that is already clean this matches nothing. Runs at boot
 * and after a restore, since an older backup brings the tokens back.
 */
export async function scrubStoredSensorTokens(): Promise<void> {
  const scrubbed = await db.execute(
    sql`UPDATE sensor_readings SET raw_payload = raw_payload - 'token' - 'Token' WHERE jsonb_typeof(raw_payload) = 'object' AND raw_payload ?| array['token', 'Token']`,
  );
  const count = (scrubbed as { rowCount?: number }).rowCount ?? 0;
  if (count > 0) {
    logger.info({ rows: count }, "Removed the iSpindel ingest token from stored sensor readings");
  }
}

/**
 * Before #279 an iSpindel set to Kelvin was stored as unit 'K' and charted as
 * if it were °C (293 K showed as about 560 °F). Convert those readings to °C,
 * and correct their chart copies: K·9/5+32 minus 491.67 is the right °F. No
 * brew reads above 400 °F, so only a Kelvin copy matches. Runs at boot and
 * after a restore; a clean install matches nothing.
 */
export async function normaliseKelvinReadings(): Promise<void> {
  const readings = await db.execute(
    sql`UPDATE sensor_readings SET temperature = temperature - 273.15, temperature_unit = 'C' WHERE upper(temperature_unit) = 'K'`,
  );
  const charted = await db.execute(
    sql`UPDATE fermentation_readings SET temperature_fahrenheit = temperature_fahrenheit - 491.67 WHERE source = 'ispindel' AND temperature_fahrenheit > 400`,
  );
  const r = (readings as { rowCount?: number }).rowCount ?? 0;
  const c = (charted as { rowCount?: number }).rowCount ?? 0;
  if (r > 0 || c > 0) {
    logger.info({ readings: r, chartRows: c }, "Converted Kelvin iSpindel readings to Celsius");
  }
}

export async function migrateInventorySuppliers(): Promise<void> {
  // Self-healing, for the same git-pull-without-push reason as above.
  await db.execute(
    sql`ALTER TABLE inventory ADD COLUMN IF NOT EXISTS suppliers jsonb NOT NULL DEFAULT '[]'::jsonb`,
  );

  const moved = await db.execute(sql`
    UPDATE inventory
    SET suppliers = suppliers || jsonb_build_array(jsonb_build_object(
          'name', COALESCE(NULLIF(TRIM(supplier), ''), 'Unknown supplier'),
          'price', cost,
          'url', NULL,
          'preferred', suppliers = '[]'::jsonb
        )),
        supplier = NULL,
        cost = NULL
    WHERE NULLIF(TRIM(supplier), '') IS NOT NULL OR cost IS NOT NULL
  `);
  const movedCount = (moved as { rowCount?: number }).rowCount ?? 0;
  if (movedCount > 0) {
    logger.info({ rows: movedCount }, "Moved legacy inventory supplier/cost into suppliers");
  }
}
