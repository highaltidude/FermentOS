/**
 * Beer colour for display: the usual SRM → sRGB chart, one step per SRM
 * from pale straw (1) to black (40). Values past either end clamp.
 */
const SRM_HEX = [
  "#FFE699", "#FFD878", "#FFCA5A", "#FFBF42", "#FBB123", "#F8A600", "#F39C00", "#EA8F00",
  "#E58500", "#DE7C00", "#D77200", "#CF6900", "#CB6200", "#C35900", "#BB5100", "#B54C00",
  "#B04500", "#A63E00", "#A13700", "#9B3200", "#952D00", "#8E2900", "#882300", "#821E00",
  "#7B1A00", "#771900", "#701400", "#6A0E00", "#660D00", "#5E0B00", "#5A0A02", "#600903",
  "#520907", "#4C0505", "#470606", "#440607", "#3F0708", "#3B0607", "#3A070B", "#36080A",
] as const;

/** A neutral amber for a beer whose colour was never recorded. */
export const UNKNOWN_SRM_HEX = "#D77200";

export function srmToHex(srm: number | null | undefined): string {
  if (srm == null || !Number.isFinite(srm)) return UNKNOWN_SRM_HEX;
  const i = Math.min(40, Math.max(1, Math.round(srm))) - 1;
  return SRM_HEX[i];
}

/** Whether text on top of this colour should be dark (pale beers) or light. */
export function srmIsPale(srm: number | null | undefined): boolean {
  return srm != null && Number.isFinite(srm) && srm < 8;
}
