import dns from "dns";
import net from "net";
import { logger } from "./logger";

/**
 * Which peers may tell us the real client address in X-Forwarded-For.
 *
 * Only the bundled Caddy. Natively it reaches the app over loopback; in Docker
 * it is the `caddy` service, named by FERMENTOS_TRUSTED_PROXY in
 * docker-compose.https.yml. Caddy replaces any X-Forwarded-For a client sends
 * with the address it really saw, so the header can't be forged through it.
 * Anyone reaching the app port directly is not trusted, so a header they make
 * up is ignored and req.ip stays their own address.
 */

function normalise(addr: string): string {
  return addr.startsWith("::ffff:") && net.isIPv4(addr.slice(7)) ? addr.slice(7) : addr;
}

export function isTrustedProxyAddress(addr: string | undefined, proxies: ReadonlySet<string>): boolean {
  if (!addr) return false;
  const a = normalise(addr);
  if (a === "::1" || a.startsWith("127.")) return true;
  return proxies.has(a);
}

const resolved = new Set<string>();

async function refresh(host: string): Promise<void> {
  try {
    const found = await dns.promises.lookup(host, { all: true });
    resolved.clear();
    for (const { address } of found) resolved.add(normalise(address));
  } catch {
    // Caddy not up yet, or not part of this install: trust loopback only.
    resolved.clear();
  }
}

/** For app.set("trust proxy", …). Only the peer itself (hop 0) can be trusted. */
export function trustedProxy(addr: string, hop: number): boolean {
  return hop === 0 && isTrustedProxyAddress(addr, resolved);
}

export function startTrustedProxyResolver(): void {
  const host = process.env.FERMENTOS_TRUSTED_PROXY?.trim();
  if (!host) return;
  void refresh(host).then(() => logger.info({ host, addresses: [...resolved] }, "Trusting X-Forwarded-For from the HTTPS proxy"));
  // Container addresses change when Caddy is recreated.
  setInterval(() => void refresh(host), 60_000).unref();
}
