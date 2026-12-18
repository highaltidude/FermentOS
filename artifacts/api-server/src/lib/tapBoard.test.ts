import { describe, expect, it } from "vitest";
import { boardBeer, localDate, type BoardSession } from "./tapBoard";

const session = (over: Partial<BoardSession> = {}): BoardSession => ({
  recipeName: "Porch Pale",
  recipeSnapshot: null,
  abvActual: null,
  originalGravityActual: null,
  finalGravityActual: null,
  tastingNotes: null,
  packagedDate: null,
  photoPath: null,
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

  it("carries only guest-facing fields", () => {
    expect(Object.keys(boardBeer(session(), live, null)).sort()).toEqual(
      [
        "abv", "finalGravity", "hasPhoto", "ibu", "name", "originalGravity",
        "packagedDate", "srm", "style", "tappedAt", "tastingNotes",
      ].sort(),
    );
  });
});

describe("localDate", () => {
  it("formats the local calendar date", () => {
    expect(localDate(new Date(2026, 0, 5, 23, 30))).toBe("2026-01-05");
  });
});
