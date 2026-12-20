import { useGetFermentTempUnit, getGetFermentTempUnitQueryKey } from "@workspace/api-client-react";

/**
 * The user's fermentation temperature unit, and whether it has loaded yet.
 * staleTime 0 refetches on every mount so a change made in Settings shows up
 * as soon as a page opens. Until it loads `unit` is "F": anything that turns a
 * typed number into a stored temperature should wait for `ready`.
 */
export function useFermentTempUnitState(): { unit: "C" | "F"; ready: boolean } {
  const { data } = useGetFermentTempUnit({
    query: { staleTime: 0, queryKey: getGetFermentTempUnitQueryKey() },
  });
  return { unit: data?.unit === "C" ? "C" : "F", ready: data != null };
}

/** The user's fermentation temperature unit ("F" until it has loaded). */
export function useFermentTempUnit(): "C" | "F" {
  return useFermentTempUnitState().unit;
}
