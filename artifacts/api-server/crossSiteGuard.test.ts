import { describe, it, expect } from "vitest";
import { isCrossSiteWrite } from "./src/middlewares/crossSiteGuard.js";

const host = "192.168.1.50:8080";

describe("isCrossSiteWrite", () => {
  it("refuses writes a browser marks as cross-site or same-site", () => {
    expect(isCrossSiteWrite("POST", { host, "sec-fetch-site": "cross-site" })).toBe(true);
    // Another app on this host, e.g. Home Assistant's UI on :8123.
    expect(isCrossSiteWrite("DELETE", { host, "sec-fetch-site": "same-site" })).toBe(true);
  });

  it("refuses a write whose Origin is another host, or opaque", () => {
    expect(isCrossSiteWrite("PUT", { host, origin: "http://evil.example" })).toBe(true);
    expect(isCrossSiteWrite("PUT", { host, origin: "http://192.168.1.50:8123" })).toBe(true);
    expect(isCrossSiteWrite("POST", { host, origin: "null" })).toBe(true);
    expect(isCrossSiteWrite("POST", { host, origin: "not a url" })).toBe(true);
  });

  it("lets the app's own pages write", () => {
    expect(isCrossSiteWrite("POST", { host, "sec-fetch-site": "same-origin", origin: `http://${host}` })).toBe(false);
    expect(isCrossSiteWrite("PATCH", { host, origin: `https://${host}` })).toBe(false);
  });

  it("lets clients that aren't browsers through (curl, iSpindel, Home Assistant)", () => {
    expect(isCrossSiteWrite("POST", { host })).toBe(false);
    expect(isCrossSiteWrite("POST", { host, "sec-fetch-site": "none" })).toBe(false);
  });

  it("never blocks reads", () => {
    expect(isCrossSiteWrite("GET", { host, "sec-fetch-site": "cross-site", origin: "http://evil.example" })).toBe(false);
    expect(isCrossSiteWrite("HEAD", { host, origin: "null" })).toBe(false);
  });
});
