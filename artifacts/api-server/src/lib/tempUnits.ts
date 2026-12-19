/**
 * Sensor temperatures are stored in °C or °F only, so every consumer (charts,
 * alerts, flow thermostats, Home Assistant) handles just those two. An
 * iSpindel can also report Kelvin, which becomes °C here; any other unit
 * can't be trusted, so its temperature is dropped and the rest of the reading
 * kept.
 */
export type NormalisedTemperature =
  | { temperature: number | null; unit: "C" | "F"; unknownUnit?: undefined }
  | { temperature: null; unit: "C"; unknownUnit: string };

export function normaliseTemperature(value: number | null | undefined, unit: string | null | undefined): NormalisedTemperature {
  const u = (unit ?? "C").trim().toUpperCase();
  if (u === "C" || u === "F") return { temperature: value ?? null, unit: u };
  if (u === "K") return { temperature: value == null ? null : value - 273.15, unit: "C" };
  return { temperature: null, unit: "C", unknownUnit: String(unit) };
}
