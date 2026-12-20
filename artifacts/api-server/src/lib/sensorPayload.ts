/**
 * Payload keys an iSpindel uses for its ingest token. The token is checked on
 * arrival and must never be stored with the reading: readings are shown to
 * anyone who can see the device, and the unauthenticated status endpoint
 * used to return the latest one whole (#277).
 */
export const PAYLOAD_TOKEN_KEYS = ["token", "Token"] as const;

/** The payload without its ingest token. Anything that isn't a plain object is returned as it is. */
export function withoutToken(payload: unknown): unknown {
  if (payload == null || typeof payload !== "object" || Array.isArray(payload)) return payload;
  const rest: Record<string, unknown> = { ...(payload as Record<string, unknown>) };
  for (const key of PAYLOAD_TOKEN_KEYS) delete rest[key];
  return rest;
}
