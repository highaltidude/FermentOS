// Runs before every `drizzle-kit push` (see this package's "push" scripts).
//
// Push can't add a unique index while existing rows break it, and it runs
// before the app starts, so a boot-time data migration would be too late.
// Each step here leaves data that already satisfies the schema untouched, so
// it is safe to run on every push, and on a fresh database it does nothing.
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("pre-push: DATABASE_URL is not set");
  process.exit(1);
}

const client = new pg.Client({ connectionString: url });
await client.connect();

async function tableExists(name) {
  const { rows } = await client.query("SELECT to_regclass($1) AS t", [`public.${name}`]);
  return rows[0].t !== null;
}

try {
  // sensor_devices.device_key is unique (#279). Before that, two first
  // readings arriving together could register one sensor twice. The device
  // seen most recently keeps the key; any other gets a suffixed key and keeps
  // its readings and brews, so nothing is lost and it can be deleted later.
  if (await tableExists("sensor_devices")) {
    const { rows } = await client.query(`
      UPDATE sensor_devices d
         SET device_key = d.device_key || ' (duplicate ' || d.id || ')', updated_at = now()
        FROM (
          SELECT id, row_number() OVER (
                   PARTITION BY device_key
                   ORDER BY last_seen_at DESC NULLS LAST, id
                 ) AS rank
            FROM sensor_devices
        ) ranked
       WHERE d.id = ranked.id AND ranked.rank > 1
      RETURNING d.id, d.device_name`);
    for (const r of rows) {
      console.log(`pre-push: sensor ${r.id} (${r.device_name}) shared its key with another sensor; renamed its key`);
    }
  }

  // One open assignment per sensor (#279). Two assigns at once could leave a
  // sensor open on two brews; the newest stays and the others are closed.
  if (await tableExists("sensor_device_brew_assignments")) {
    const { rows } = await client.query(`
      UPDATE sensor_device_brew_assignments a
         SET unassigned_at = now()
        FROM (
          SELECT id, row_number() OVER (
                   PARTITION BY device_id
                   ORDER BY assigned_at DESC, id DESC
                 ) AS rank
            FROM sensor_device_brew_assignments
           WHERE unassigned_at IS NULL
        ) ranked
       WHERE a.id = ranked.id AND ranked.rank > 1
      RETURNING a.device_id, a.brew_session_id`);
    for (const r of rows) {
      console.log(`pre-push: sensor ${r.device_id} was assigned to more than one brew; closed its assignment to brew ${r.brew_session_id}`);
    }
  }
} finally {
  await client.end();
}
