import { sql } from "drizzle-orm";
import { pgTable, serial, text, real, integer, timestamp, jsonb, boolean, unique, index, uniqueIndex } from "drizzle-orm/pg-core";
import { brewSessionsTable } from "./brew_sessions";

// Generic sensor device registry — supports iSpindel, Tilt, RAPT Pill, etc.
export const sensorDevicesTable = pgTable("sensor_devices", {
  id: serial("id").primaryKey(),
  deviceType: text("device_type").notNull().default("ispindel"),
  deviceName: text("device_name").notNull(),
  // External identifier used to match inbound payloads to a device record.
  // For iSpindel this is the "name" field from the payload. Unique, so two
  // first readings arriving together can't register one sensor twice;
  // lib/db/scripts/pre-push.mjs renames older duplicates before push adds it.
  deviceKey: text("device_key").notNull(),
  enabled: boolean("enabled").notNull().default(true),
  notes: text("notes"),
  lastSeenAt: timestamp("last_seen_at", { withTimezone: true }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  // An index rather than .unique(): push asks before adding a unique
  // constraint to a table with rows, and the Docker entrypoint has no TTY.
  uniqueIndex("sensor_devices_device_key_uq").on(t.deviceKey),
]);

export type SensorDevice = typeof sensorDevicesTable.$inferSelect;

// Time-series telemetry from any sensor device.
export const sensorReadingsTable = pgTable("sensor_readings", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id")
    .notNull()
    .references(() => sensorDevicesTable.id, { onDelete: "cascade" }),
  brewSessionId: integer("brew_session_id").references(() => brewSessionsTable.id, {
    onDelete: "set null",
  }),
  gravity: real("gravity"),
  temperature: real("temperature"),
  temperatureUnit: text("temperature_unit").default("C"),
  angle: real("angle"),
  battery: real("battery"),
  batteryPercentEstimate: real("battery_percent_estimate"),
  rssi: integer("rssi"),
  reportedInterval: integer("reported_interval"),
  rawPayload: jsonb("raw_payload"),
  receivedAt: timestamp("received_at", { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
  // Every read of this table is one device's readings by time (latest, or
  // since an assignment began); without this each is a full-table scan.
  index("sensor_readings_device_received_idx").on(t.deviceId, t.receivedAt),
]);

export type SensorReading = typeof sensorReadingsTable.$inferSelect;

export const sensorAssignmentRoleEnum = ["fermenter", "reference"] as const;
export type SensorAssignmentRole = (typeof sensorAssignmentRoleEnum)[number];

// Tracks which device is currently assigned to which brew session.
// unassignedAt is null for the currently active assignment.
export const sensorDeviceBrewAssignmentsTable = pgTable("sensor_device_brew_assignments", {
  id: serial("id").primaryKey(),
  deviceId: integer("device_id")
    .notNull()
    .references(() => sensorDevicesTable.id, { onDelete: "cascade" }),
  brewSessionId: integer("brew_session_id")
    .notNull()
    .references(() => brewSessionsTable.id, { onDelete: "cascade" }),
  assignedAt: timestamp("assigned_at", { withTimezone: true }).notNull().defaultNow(),
  unassignedAt: timestamp("unassigned_at", { withTimezone: true }),
  /**
   * "fermenter" readings are the brew's fermentation data (chart, alerts,
   * insights). A "reference" sensor (ice bath, room, chamber) is charted on
   * its own and kept out of all of that.
   */
  role: text("role", { enum: sensorAssignmentRoleEnum }).notNull().default("fermenter"),
}, (t) => [
  // At most one open assignment per device. lib/db/scripts/pre-push.mjs
  // closes extra ones left by older versions before push adds this.
  uniqueIndex("sensor_assignments_one_open_uq").on(t.deviceId).where(sql`unassigned_at is null`),
]);

export type SensorDeviceBrewAssignment = typeof sensorDeviceBrewAssignmentsTable.$inferSelect;

// Notification bookkeeping for the scheduled alert monitor. One row per
// (brew session, alert type). This has to survive restarts — without it an
// ongoing temperature excursion would re-notify on every tick forever.
//
//   firstSeenAt    when the condition was first observed, for diagnostics
//   lastNotifiedAt when we last actually sent something, so repeats respect
//                  the configured interval
//   resolvedAt     set when the condition clears, so a later recurrence is
//                  treated as new rather than suppressed
export const brewAlertStateTable = pgTable("brew_alert_state", {
  id: serial("id").primaryKey(),
  brewSessionId: integer("brew_session_id")
    .notNull()
    .references(() => brewSessionsTable.id, { onDelete: "cascade" }),
  alertType: text("alert_type").notNull(),
  firstSeenAt: timestamp("first_seen_at", { withTimezone: true }).notNull().defaultNow(),
  lastNotifiedAt: timestamp("last_notified_at", { withTimezone: true }),
  resolvedAt: timestamp("resolved_at", { withTimezone: true }),
  // Consecutive monitor ticks the condition has been observed, reset on
  // resolve. Bookkeeping only — the temperature debounce counts readings, not
  // ticks (see consecutiveTempExcursions in api-server's lib/tempExcursion.ts).
  seenCount: integer("seen_count").notNull().default(1),
}, (t) => [unique("brew_alert_state_session_type_uq").on(t.brewSessionId, t.alertType)]);

export type BrewAlertState = typeof brewAlertStateTable.$inferSelect;
