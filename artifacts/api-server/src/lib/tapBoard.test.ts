import { describe, expect, it } from "vitest";
import { boardBeer, boardReadings, fahrenheitTo, haTaps, localDate, readBubbles, type BoardSession } from "./tapBoard";

const session = (over: Partial<BoardSession> = {}): BoardSession => ({
  recipeName: "Porch Pale",
  recipeSnapshot: null,
  abvActual: null,
  originalGravityActual: null,
  finalGravityActual: null,
  tastingNotes: null,
  packagedDate: null,
  photoPath: null,
  overallScore: null,
  ...over,
});

const live = { style: "American Pale Ale", abv: 5.4, ibu: 38, colorSrm: 6, originalGravity: 1.052, finalGravity: 1.011 };

describe("boardBeer", () => {
  it("prefers the recipe as brewed over the live recipe", () => {
    const beer = boardBeer(
      session({ recipeSnapshot: { recipe: { style: "Blonde Ale", abv: 4.8, ibu: 20, colorSrm: 4 } } }),
      live,
      "2026-12-01",
    );
    expect(beer).toMatchObject({ style: "Blonde Ale", abv: 4.8, ibu: 20, srm: 4, tappedAt: "2026-12-01" });
  });

  it("falls back to the live recipe when there is no snapshot", () => {
    expect(boardBeer(session(), live, null)).toMatchObject({ style: "American Pale Ale", ibu: 38, srm: 6 });
  });

  it("uses measured numbers over the recipe's targets", () => {
    const beer = boardBeer(
      session({ abvActual: 5.9, originalGravityActual: 1.056, finalGravityActual: 1.011 }),
      live,
      null,
    );
    expect(beer).toMatchObject({ abv: 5.9, originalGravity: 1.056, finalGravity: 1.011 });
  });

  it("copes with no recipe at all", () => {
    const beer = boardBeer(session(), null, null);
    expect(beer).toMatchObject({ name: "Porch Pale", style: null, abv: null, ibu: null, srm: null });
  });

  it("treats blank text as none, and only says whether there is a photo", () => {
    const beer = boardBeer(session({ tastingNotes: "  ", photoPath: "abc.jpg" }), { ...live, style: " " }, null);
    expect(beer.tastingNotes).toBeNull();
    expect(beer.style).toBeNull();
    expect(beer.hasPhoto).toBe(true);
  });

  it("carries the overall score as the rating, or null when unrated", () => {
    expect(boardBeer(session({ overallScore: 8 }), live, null).rating).toBe(8);
    expect(boardBeer(session(), live, null).rating).toBeNull();
  });

  it("carries only guest-facing fields", () => {
    expect(Object.keys(boardBeer(session(), live, null)).sort()).toEqual(
      [
        "abv", "finalGravity", "hasPhoto", "ibu", "name", "originalGravity",
        "packagedDate", "rating", "srm", "style", "tappedAt", "tastingNotes",
      ].sort(),
    );
  });
});

describe("localDate", () => {
  it("formats the local calendar date", () => {
    expect(localDate(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});

describe("boardReadings", () => {
  const at = (h: number) => new Date(Date.UTC(2026, 11, 1, h));

  it("keeps every reading when there are few, oldest first, in the display unit", () => {
    const pts = boardReadings(
      [
        { readingAt: at(2), temperatureFahrenheit: 68, gravity: 1.04 },
        { readingAt: at(1), temperatureFahrenheit: 50, gravity: null },
      ],
      "C",
    );
    expect(pts).toEqual([
      { at: at(1).toISOString(), temp: 10, gravity: null },
      { at: at(2).toISOString(), temp: 20, gravity: 1.04 },
    ]);
  });

  it("drops readings with neither temperature nor gravity", () => {
    expect(boardReadings([{ readingAt: at(1), temperatureFahrenheit: null, gravity: null }], "F")).toEqual([]);
  });

  it("averages many readings down to at most maxPoints, spanning the whole time", () => {
    const many = Array.from({ length: 1000 }, (_, i) => ({
      readingAt: new Date(at(0).getTime() + i * 60_000),
      temperatureFahrenheit: 60 + (i % 2) * 2,
      gravity: i < 500 ? 1.05 : null,
    }));
    const pts = boardReadings(many, "F", 100);
    expect(pts.length).toBeLessThanOrEqual(100);
    expect(pts.length).toBeGreaterThan(90);
    expect(pts[0].temp).toBe(61);
    expect(pts[0].gravity).toBe(1.05);
    expect(pts[pts.length - 1].gravity).toBeNull();
    expect(new Date(pts[pts.length - 1].at).getTime()).toBeGreaterThan(at(16).getTime());
  });
});

describe("fahrenheitTo", () => {
  it("converts to Celsius to one place, and leaves Fahrenheit alone", () => {
    expect(fahrenheitTo("C", 212)).toBe(100);
    expect(fahrenheitTo("C", 65)).toBe(18.3);
    expect(fahrenheitTo("F", 65.04)).toBe(65);
  });
});

describe("readBubbles", () => {
  it("is on when the setting was never saved", () => {
    expect(readBubbles(null)).toBe(true);
    expect(readBubbles(undefined)).toBe(true);
  });

  it("follows a saved value", () => {
    expect(readBubbles("true")).toBe(true);
    expect(readBubbles("false")).toBe(false);
  });
});

describe("haTaps", () => {
  const beer = boardBeer(
    session({ tastingNotes: "Citrus", photoPath: "p.jpg", abvActual: 5.2, overallScore: 8 }),
    live,
    "2026-12-20",
  );

  it("lists every tap in order, an empty one with a null beer, and counts what's pouring", () => {
    const out = haTaps([
      { position: 2, label: null, beer: null },
      { position: 1, label: "Left", beer },
    ]);
    expect(out.total).toBe(2);
    expect(out.onTap).toBe(1);
    expect(out.taps.map((t) => t.position)).toEqual([1, 2]);
    expect(out.taps[1]).toEqual({ position: 2, label: null, beer: null });
    expect(out.taps[0]!.beer).toMatchObject({ name: "Porch Pale", abv: 5.2, ibu: 38, tappedAt: "2026-12-20", rating: 8 });
  });

  it("leaves out the photo flag and tasting notes", () => {
    const t = haTaps([{ position: 1, label: null, beer }]).taps[0]!;
    expect(t.beer).not.toHaveProperty("hasPhoto");
    expect(t.beer).not.toHaveProperty("tastingNotes");
  });

  it("is empty with no taps", () => {
    expect(haTaps([])).toEqual({ total: 0, onTap: 0, taps: [] });
  });
});
