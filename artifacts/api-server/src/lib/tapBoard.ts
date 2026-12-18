/**
 * What Kegerator Mode shows for the batch on a tap. Import-free on purpose,
 * so it can be unit tested without a database; services/taps.ts does the
 * reads and writes.
 */

export interface TapBeer {
  name: string;
  style: string | null;
  abv: number | null;
  ibu: number | null;
  srm: number | null;
  originalGravity: number | null;
  finalGravity: number | null;
  tastingNotes: string | null;
  tappedAt: string | null;
  packagedDate: string | null;
  hasPhoto: boolean;
}

/** The recipe numbers the board uses, as brewed (snapshot) or as it stands. */
export interface PlannedBeer {
  style?: string | null;
  abv?: number | null;
  ibu?: number | null;
  colorSrm?: number | null;
  originalGravity?: number | null;
  finalGravity?: number | null;
}

export interface BoardSession {
  recipeName: string;
  recipeSnapshot: { recipe: PlannedBeer } | null;
  abvActual: number | null;
  originalGravityActual: number | null;
  finalGravityActual: number | null;
  tastingNotes: string | null;
  packagedDate: string | null;
  photoPath: string | null;
}

/** The server's own calendar date, which is the brewery's. */
export function localDate(now = new Date()): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${p(now.getMonth() + 1)}-${p(now.getDate())}`;
}

const blank = (s: string | null | undefined) => (s && s.trim() ? s.trim() : null);

/**
 * What a guest sees of a batch. The recipe as brewed (snapshot) wins over
 * the live recipe, which may have been edited since; measured numbers win
 * over the recipe's targets. Nothing private: no ids, notes or scores.
 */
export function boardBeer(session: BoardSession, recipe: PlannedBeer | null, tappedAt: string | null): TapBeer {
  const planned: PlannedBeer = session.recipeSnapshot?.recipe ?? recipe ?? {};
  return {
    name: session.recipeName,
    style: blank(planned.style),
    abv: session.abvActual ?? planned.abv ?? null,
    ibu: planned.ibu ?? null,
    srm: planned.colorSrm ?? null,
    originalGravity: session.originalGravityActual ?? planned.originalGravity ?? null,
    finalGravity: session.finalGravityActual ?? planned.finalGravity ?? null,
    tastingNotes: blank(session.tastingNotes),
    tappedAt,
    packagedDate: session.packagedDate ?? null,
    hasPhoto: !!session.photoPath,
  };
}
