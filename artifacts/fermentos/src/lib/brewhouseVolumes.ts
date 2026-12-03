import { fromLitres } from "./recipeWater";
import { LITRES_PER_GALLON } from "./waterChemistry";

/** Gallons, in the volume unit the settings pick, rounded for display. */
export const galIn = (gallons: number, unit: "gal" | "L") => fromLitres(gallons * LITRES_PER_GALLON, unit);

/** The parts of an equipment profile the volumes depend on. */
export interface BrewhouseLosses {
  boilOffGallonsPerHour: number;
  trubLossGallons: number;
  boilTimeMinutes: number;
}

export interface BrewhouseVolumes {
  /** What goes into the fermenter: the batch size. */
  fermenterGallons: number;
  /** In the kettle at flameout, before trub and chiller losses. */
  postBoilGallons: number;
  /** Wort to collect before the boil. */
  preBoilGallons: number;
}

/**
 * Works back from the fermenter: add what stays in the kettle and chiller
 * for the post-boil volume, then what boils off for the pre-boil volume.
 * Grain absorption and mash tun losses aren't counted, so the total water to
 * heat is more than the pre-boil volume for an all-grain brew.
 */
export function brewhouseVolumes(batchSizeGallons: number, losses: BrewhouseLosses): BrewhouseVolumes {
  const postBoilGallons = batchSizeGallons + losses.trubLossGallons;
  const preBoilGallons = postBoilGallons + losses.boilOffGallonsPerHour * (losses.boilTimeMinutes / 60);
  return { fermenterGallons: batchSizeGallons, postBoilGallons, preBoilGallons };
}
