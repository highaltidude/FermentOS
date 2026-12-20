import type { Request, Response, NextFunction } from "express";
import type { IncomingHttpHeaders } from "http";

const WRITE_METHODS = new Set(["POST", "PUT", "PATCH", "DELETE"]);

/**
 * Whether a write request was sent by a browser on behalf of another site.
 *
 * Browsers always attach Sec-Fetch-Site and Origin to cross-origin writes, and
 * a page can't change them, so this is a sound defence against other websites
 * (and other apps on another port of this host) driving the API through the
 * brewer's browser. Non-browser clients — iSpindel, Home Assistant, curl,
 * scripts — send neither header and pass; the auth gate deals with them.
 */
export function isCrossSiteWrite(method: string, headers: IncomingHttpHeaders): boolean {
  if (!WRITE_METHODS.has(method.toUpperCase())) return false;

  const site = headers["sec-fetch-site"];
  if (site === "cross-site" || site === "same-site") return true;

  const origin = headers.origin;
  if (typeof origin !== "string") return false;
  if (origin === "null") return true;
  try {
    return new URL(origin).host !== headers.host;
  } catch {
    return true;
  }
}

/** Requests carrying a Bearer token are API clients, not a browser being steered. */
function hasBearer(headers: IncomingHttpHeaders): boolean {
  return typeof headers.authorization === "string" && /^Bearer\s+\S/i.test(headers.authorization);
}

export function crossSiteGuard(req: Request, res: Response, next: NextFunction): void {
  if (!hasBearer(req.headers) && isCrossSiteWrite(req.method, req.headers)) {
    res.status(403).json({ error: "Cross-site request refused" });
    return;
  }
  next();
}
