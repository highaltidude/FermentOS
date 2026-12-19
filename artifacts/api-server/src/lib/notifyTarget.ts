import { lookup as dnsLookup } from "dns/promises";
import { isLinkLocalAddress } from "./shellyParse";

export const NOTIFY_RESERVED_MESSAGE =
  "That address is reserved for the machine's own network setup, not a notification service";

type Lookup = (host: string) => Promise<Array<{ address: string }>>;
const defaultLookup: Lookup = (host) => dnsLookup(host, { all: true });

/**
 * Why FermentOS won't send a notification to this URL, or null when it will.
 * It must be http(s), and neither name nor what it resolves to may be
 * link-local (cloud metadata lives at 169.254.169.254): the test endpoint
 * would otherwise let a caller probe those addresses (#277). Loopback stays
 * allowed, for Home Assistant or ntfy on the same machine. A name that
 * doesn't resolve is left for the send itself to fail on.
 */
export async function notifyTargetProblem(url: string, lookup: Lookup = defaultLookup): Promise<string | null> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    return "Enter a full address starting with http:// or https://";
  }
  if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
    return "Enter a full address starting with http:// or https://";
  }
  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (isLinkLocalAddress(host)) return NOTIFY_RESERVED_MESSAGE;
  try {
    const addresses = await lookup(host);
    if (addresses.some((a) => isLinkLocalAddress(a.address))) return NOTIFY_RESERVED_MESSAGE;
  } catch {
    // Unresolvable: the send reports it can't deliver.
  }
  return null;
}
