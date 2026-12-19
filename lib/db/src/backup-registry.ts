/**
 * BACKUP_REGISTRY — the canonical list of every application table that must
 * be covered by a pg_dump backup. pg_dump already captures all tables in the
 * public schema, so this list's purpose is auditability: if a developer adds
 * a table without updating this file, the CI test in backup-registry.test.ts
 * will fail, forcing an explicit decision (add to BACKUP_REGISTRY or, if the
 * table is intentionally excluded, add to EXCLUDED_TABLES).
 *
 * Naming convention: use the PostgreSQL table name (lowercase, underscores).
 */
export const BACKUP_REGISTRY = [
  "recipes",
  "recipe_ingredients",
  "recipe_steps",
  "brew_sessions",
  "fermentation_readings",
  "brew_session_status_log",
  "inventory",
  "equipment",
  "equipment_profiles",
  "beer_styles",
  "app_config",
  "api_tokens",
  "users",
  "sensor_devices",
  "sensor_readings",
  "sensor_device_brew_assignments",
  "system_health_samples",
  "output_devices",
  "flows",
  "flow_recipes",
  "relay_runs",
  "taps",
] as const;

export type BackedUpTable = (typeof BACKUP_REGISTRY)[number];

/**
 * EXCLUDED_TABLES — tables intentionally omitted from backup coverage checks.
 *
 * Add a table here ONLY if it is truly ephemeral, purely system-managed, or
 * otherwise safe to lose (e.g., session caches, migration state). Every entry
 * must have a comment explaining why it is excluded.
 *
 * Leave empty if all DB tables should be backed up (the common case).
 */
export const EXCLUDED_TABLES: readonly string[] = [
  // Notification debounce bookkeeping for the scheduled alert monitor. Holds
  // no user data — every row is derived from sensor readings and brew session
  // state, and is rebuilt within one monitor tick. Losing it costs at most a
  // single duplicate notification after a restore.
  "brew_alert_state",
  // Brew Flow execution log: relay switches and fail-safe trips, pruned after
  // 14 days. A history of what already happened, not configuration; the flows
  // themselves are backed up.
  "flow_runs",
  // Warnings and errors from the server log, for Settings → Updates and its
  // troubleshooting export. Diagnostic history, not user data; pruned after
  // 30 days, and a restore simply starts a fresh log.
  "error_log",
  // Web UI sign-ins: a hashed cookie value per browser, expiring after 30
  // days unused. Nothing to recover — people simply sign in again. The
  // accounts themselves (users) are backed up.
  "user_sessions",
];
