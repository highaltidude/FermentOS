[FermentOS](../README.md) › [Documentation](README.md)

# Backups & restore

Managed from **Settings → System → Backups**.

FermentOS takes a `pg_dump` of the whole database. You can run one on demand,
download it, or schedule a run every day at 2 AM or every Sunday at 2 AM. A
scheduled run pushes to your SFTP server if one is configured, and writes to the
local disk if it is not, or if the SFTP push fails. If FermentOS was off or
asleep when a scheduled run was due, or that run failed (no successful backup
since the most recent scheduled 2 AM), it takes the missed backup two minutes after it next starts, unless the
scheduled run has started by then. Local backups can be deleted
automatically after 5 to 60 days. Restores work from an uploaded file or from
any backup still in local history.

The schedule, the retention period and the pre-update backup choice are saved
as soon as you pick them. The SFTP server details and the local backup
directory, under **Configure Backup Destinations**, are saved with **Save
Config**.

Backups hold the database only. Brew photos are files in `data/uploads`; copy
that folder yourself if you want them backed up.

A restore replaces the whole database in one step: if the file turns out to be
damaged part-way through, nothing changes. A file that was cut off during a
download or upload is refused before anything is touched. A backup taken on an
older version of FermentOS is brought up to the current one's tables and
columns as it is restored.

Local backups land in `data/backups` inside the install directory. On Docker that
is bind-mounted to `./data/backups` on the host, so a dump is still there after a
rebuild — and still reachable if the container itself will not start.

Two things worth setting up before you need them:

- **Back up before updating.** Under **Configure Backup Destinations**, set
  **Pre-Update Backup** to **Save Local** or **Push to SFTP** and a snapshot is
  taken automatically before an in-app update runs, so a bad deploy is
  recoverable. It is off by default.
- **Check the coverage audit.** It compares the tables actually in your database
  against the list FermentOS knows about, and reports a percentage. Anything
  unclassified shows up as missing coverage, which is the signal that a new
  table shipped without being accounted for. In-app updates are refused while
  coverage is below 100%.

Restoring is destructive — it wipes and replays the public schema. On a
bare-metal install you can also restore from the command line with
`./restore.sh backup.sql`; it reads `DATABASE_URL` from `.env`, brings a backup
from an older version up to the current tables and columns, and starts the
service again afterwards, even when the restore fails. It does not work for
Docker. The endpoint reference is under
[Backups](api-reference.md#backups) in the API reference.
