/**
 * Why a temperature flow is holding its relays off: `message` is what the
 * user sees and may carry live detail (how many minutes a sensor has been
 * quiet); `key` names the cause and stays the same while that cause lasts.
 * Alerts and run-log entries are deduplicated on the key, so a growing minute
 * count doesn't re-alert every tick (#278).
 */
export type Failsafe = { key: string; message: string };

/** A sensor that has stopped reporting. The key ignores how long it has been quiet. */
export function staleSensorFailsafe(sensorId: number, name: string, ageMs: number): Failsafe {
  return {
    key: `sensor_stale:${sensorId}`,
    message: `${name} hasn't reported for ${Math.round(ageMs / 60_000)} minutes`,
  };
}

/** Whether a fail-safe is new rather than the one already reported. */
export function isNewFailsafe(prevKey: string | null | undefined, key: string): boolean {
  return prevKey !== key;
}
