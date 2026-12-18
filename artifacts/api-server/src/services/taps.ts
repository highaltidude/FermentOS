import { and, asc, eq, gt, ne, sql } from "drizzle-orm";
import { db, tapsTable, brewSessionsTable, recipesTable } from "@workspace/db";
import { boardBeer, localDate, type TapBeer } from "../lib/tapBoard";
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

export const KEGERATOR_THEMES = ["plain", "pub"] as const;
export type KegeratorTheme = (typeof KEGERATOR_THEMES)[number];
const THEME_KEY = "kegerator_theme";

/** How Kegerator Mode looks; plain unless a theme was chosen. */
export async function getKegeratorTheme(): Promise<KegeratorTheme> {
  const v = await getConfigValue(THEME_KEY);
  return (KEGERATOR_THEMES as readonly string[]).includes(v ?? "") ? (v as KegeratorTheme) : "plain";
}

export async function setKegeratorTheme(theme: KegeratorTheme): Promise<void> {
  await setConfigValue(THEME_KEY, theme);
}

export interface TapBoard {
  title: string | null;
  theme: KegeratorTheme;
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
  const [rows, title, theme] = await Promise.all([tapsWithSessions(), getBreweryName(), getKegeratorTheme()]);
  return {
    title,
    theme,
    taps: rows.map((r) => ({
      position: r.tap.position,
      label: r.tap.label,
      beer: r.session ? boardBeer(r.session, r.recipe, r.tap.tappedAt) : null,
    })),
  };
}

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
  const result = await db.transaction(async (tx): Promise<UpdateTapResult | null> => {
    const [tap] = await tx.select().from(tapsTable).where(eq(tapsTable.id, id)).for("update");
    if (!tap) return { ok: false, status: 404, error: "Tap not found" };

    const set: Partial<typeof tapsTable.$inferInsert> = { updatedAt: new Date() };
    if (change.label !== undefined) set.label = change.label?.trim() || null;

    if (change.brewSessionId === null) {
      set.brewSessionId = null;
      set.tappedAt = null;
    } else if (change.brewSessionId !== undefined && change.brewSessionId !== tap.brewSessionId) {
      const [session] = await tx
        .select({ id: brewSessionsTable.id, status: brewSessionsTable.status })
        .from(brewSessionsTable)
        .where(eq(brewSessionsTable.id, change.brewSessionId));
      if (!session) return { ok: false, status: 404, error: "Batch not found" };
      if (session.status !== "packaged") {
        return { ok: false, status: 400, error: "Only a packaged batch can go on tap" };
      }
      await tx
        .update(tapsTable)
        .set({ brewSessionId: null, tappedAt: null, updatedAt: new Date() })
        .where(and(eq(tapsTable.brewSessionId, session.id), ne(tapsTable.id, id)));
      set.brewSessionId = session.id;
      set.tappedAt = localDate();
    }

    await tx.update(tapsTable).set(set).where(eq(tapsTable.id, id));
    return null;
  });
  if (result) return result;
  return { ok: true, tap: (await getTapView(id))! };
}

