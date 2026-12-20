/** Estimated ABV % from original and current/final gravity. */
export function estimateAbv(og: number, fg: number): number {
  return (og - fg) * 131.25;
}

/** A temperature-range bound in °F, converting when the range is stored in °C. */
export function tempRangeToF(value: number, unit: string | null | undefined): number {
  return unit === "C" ? value * 9 / 5 + 32 : value;
}

export type TempUnit = "C" | "F";

/**
 * A temperature stored in °F (fermentation readings, the dashboard's latest
 * reading) in the user's unit.
 */
export function fahrenheitIn(valueF: number, unit: TempUnit): number {
  return unit === "C" ? (valueF - 32) * 5 / 9 : valueF;
}

/** A difference between two °F temperatures, in the user's unit. */
export function fahrenheitDeltaIn(deltaF: number, unit: TempUnit): number {
  return unit === "C" ? deltaF * 5 / 9 : deltaF;
}

/** A temperature typed in the user's unit, in °F for storing. */
export function toFahrenheit(value: number, unit: TempUnit): number {
  return unit === "C" ? value * 9 / 5 + 32 : value;
}

/** A stored °F temperature for display, e.g. "20.0°C", to one decimal. */
export function formatFahrenheit(valueF: number, unit: TempUnit): string {
  return `${fahrenheitIn(valueF, unit).toFixed(1)}°${unit}`;
}
