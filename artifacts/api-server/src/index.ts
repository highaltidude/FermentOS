import app from "./app";
import { logger } from "./lib/logger";
import { initBackupScheduler } from "./services/backup";
import { initTimezone } from "./services/timezone";
import { startRetentionCleanup } from "./services/readingRetention";
import { migrateLegacyStatuses, migrateInventorySuppliers, scrubStoredSensorTokens, normaliseKelvinReadings } from "./lib/dataMigrations";
import { startSystemHealthSampler } from "./services/systemHealthSampler";
import { startAlertMonitor } from "./services/alertMonitor";
import { resumeBoilAlerts } from "./services/boilScheduler";
import { startDevicePoller } from "./services/devicePoller";
import { startFlowEngine, RELAY_HEARTBEAT_SEC } from "./services/flowEngine";
import { closeStaleRelayRuns } from "./services/relayRuns";
import { isNodeSupported, MIN_NODE_VERSION } from "./lib/nodeVersion";
import { startErrorLogFlusher } from "./services/errorLog";
import { startTrustedProxyResolver } from "./lib/trustedProxy";
import { seedDemoIfEmpty, startDemoFeeder } from "./services/demoSeed";
import { pool } from "@workspace/db";

if (!isNodeSupported()) {
  logger.warn(
    { nodeVersion: process.version, minimum: MIN_NODE_VERSION },
    `Node.js ${process.version} is older than FermentOS supports (${MIN_NODE_VERSION} or newer). Kit-sheet PDF import and SFTP backups may not work; upgrade Node.js.`,
  );
}

// An idle connection dropped by Postgres (a restart, an upgrade, the
// container stopping) is reported on the pool. Without a handler Node treats
// it as unhandled and the whole app exits; the pool replaces the connection on
// the next query, so logging it is enough.
pool.on("error", (err) => logger.error({ err }, "Lost a database connection; it will reconnect on the next query"));

// Warnings and errors are captured from the first log line; this saves them
// to the database for Settings → Updates.
startErrorLogFlusher();
startTrustedProxyResolver();

const rawPort = process.env["PORT"];

if (!rawPort) {
  throw new Error(
    "PORT environment variable is required but was not provided.",
  );
}

const port = Number(rawPort);

if (Number.isNaN(port) || port <= 0) {
  throw new Error(`Invalid PORT value: "${rawPort}"`);
}

app.listen(port, (err) => {
  if (err) {
    logger.error({ err }, "Error listening on port");
    process.exit(1);
  }

  logger.info({ port }, "Server listening");
  // The saved timezone goes in first: backups, flows and the nightly jobs all
  // schedule by the clock.
  void initTimezone()
    .catch((e) => logger.error({ e }, "Applying the saved timezone failed"))
    .finally(() => {
      // The demo stack's sample brewery goes in before anything reads the
      // database, so the flow engine starts with its flows. A no-op outside demo mode.
      void seedDemoIfEmpty()
        .catch((e) => logger.error({ e }, "Seeding the demo brewery failed"))
        .finally(startJobs);
    });
});

function startJobs(): void {
  startDemoFeeder();
  // Retention cleanup is registered once backup init settles, whether or not
  // it failed — the same point it was registered when it lived inside it.
  initBackupScheduler()
    .catch((e) => logger.error({ e }, "Backup scheduler init failed"))
    .then(startRetentionCleanup)
    .catch((e) => logger.error({ e }, "Retention cleanup scheduling failed"));
  migrateLegacyStatuses().catch((e) => logger.error({ e }, "Legacy status migration failed"));
  migrateInventorySuppliers().catch((e) => logger.error({ e }, "Inventory suppliers migration failed"));
  scrubStoredSensorTokens().catch((e) => logger.error({ e }, "Removing stored iSpindel tokens failed"));
  normaliseKelvinReadings().catch((e) => logger.error({ e }, "Converting Kelvin readings failed"));
  startSystemHealthSampler();
  startAlertMonitor();
  // Runs left open by the last shutdown are closed before anything can open new ones.
  void closeStaleRelayRuns(RELAY_HEARTBEAT_SEC).then(() => {
    startDevicePoller();
    startFlowEngine().catch((e) => logger.error({ e }, "Flow engine start failed"));
  });
  resumeBoilAlerts().catch((e) => logger.error({ e }, "Boil timer resume failed"));
}
