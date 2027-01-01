/**
 * What Kegerator Mode shows for the batch on a tap. Import-free on purpose,
 * so it can be unit tested without a database; services/taps.ts does the
 * reads and writes.
 */

/** Bubbles in Kegerator Mode's glasses are on unless turned off, so a board that never saved the setting keeps them. */
export function readBubbles(value: string | null | undefined): boolean {
  return value !== "false";
}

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
  rating: number | null;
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
  overallScore: number | null;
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
 * over the recipe's targets. Nothing private: no ids or private notes;
 * the overall score is the only part of the scorecard shown.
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
    rating: session.overallScore ?? null,
  };
}

/** A tap's beer as Home Assistant and the tap webhook get it: the board's, less the photo flag and tasting notes. */
export type HaTapBeer = Omit<TapBeer, "hasPhoto" | "tastingNotes">;

export interface HaTap {
  position: number;
  label: string | null;
  beer: HaTapBeer | null;
}

export interface HaTaps {
  total: number;
  onTap: number;
  taps: HaTap[];
}

export function haTapBeer(beer: TapBeer): HaTapBeer {
  const { hasPhoto: _photo, tastingNotes: _notes, ...rest } = beer;
  return rest;
}

/** /api/ha/taps: every tap in order, an empty one with a null beer, and how many are pouring. */
export function haTaps(taps: readonly { position: number; label: string | null; beer: TapBeer | null }[]): HaTaps {
  const list = [...taps]
    .sort((a, b) => a.position - b.position)
    .map((t) => ({ position: t.position, label: t.label, beer: t.beer ? haTapBeer(t.beer) : null }));
  return { total: list.length, onTap: list.filter((t) => t.beer).length, taps: list };
}

/** One point on a brew's graph, temperature already in the display unit. */
export interface BoardReading {
  at: string;
  temp: number | null;
  gravity: number | null;
}

export interface RawReading {
  readingAt: Date;
  temperatureFahrenheit: number | null;
  gravity: number | null;
}

const round = (n: number, places: number) => Number(n.toFixed(places));

export function fahrenheitTo(unit: "F" | "C", f: number): number {
  return unit === "C" ? round(((f - 32) * 5) / 9, 1) : round(f, 1);
}

/**
 * A brew's readings for the kiosk graph, oldest first. An iSpindel reports
 * every few minutes, so weeks of fermentation would be thousands of points:
 * readings are averaged into equal slices of time, at most maxPoints of them,
 * each placed at the average time of what it holds. Temperature and gravity
 * average separately, so a slice with only hand-entered gravity still counts.
 */
export function boardReadings(readings: readonly RawReading[], unit: "F" | "C", maxPoints = 200): BoardReading[] {
  const sorted = readings
    .filter((r) => r.temperatureFahrenheit != null || r.gravity != null)
    .sort((a, b) => a.readingAt.getTime() - b.readingAt.getTime());
  if (sorted.length === 0) return [];

  const toPoint = (rs: readonly RawReading[]): BoardReading => {
    const temps = rs.map((r) => r.temperatureFahrenheit).filter((v): v is number => v != null);
    const gravs = rs.map((r) => r.gravity).filter((v): v is number => v != null);
    const avg = (xs: number[]) => xs.reduce((a, b) => a + b, 0) / xs.length;
    return {
      at: new Date(avg(rs.map((r) => r.readingAt.getTime()))).toISOString(),
      temp: temps.length ? fahrenheitTo(unit, avg(temps)) : null,
      gravity: gravs.length ? round(avg(gravs), 4) : null,
    };
  };

  if (sorted.length <= maxPoints) return sorted.map((r) => toPoint([r]));

  const start = sorted[0].readingAt.getTime();
  const span = sorted[sorted.length - 1].readingAt.getTime() - start || 1;
  const buckets: RawReading[][] = Array.from({ length: maxPoints }, () => []);
  for (const r of sorted) {
    const i = Math.min(maxPoints - 1, Math.floor(((r.readingAt.getTime() - start) / span) * maxPoints));
    buckets[i].push(r);
  }
  return buckets.filter((b) => b.length > 0).map(toPoint);
}
