import { describe, it, expect } from "vitest";
import { notifyTargetProblem, NOTIFY_RESERVED_MESSAGE } from "./src/lib/notifyTarget.js";
import { isLinkLocalAddress } from "./src/lib/shellyParse.js";

const resolvesTo = (address: string) => async () => [{ address }];
const unresolvable = async () => {
  throw new Error("ENOTFOUND");
};

describe("isLinkLocalAddress", () => {
  it("matches link-local and unspecified addresses only", () => {
    for (const ip of ["169.254.169.254", "0.0.0.0", "::", "fe80::1", "[fe80::1]", "::ffff:169.254.1.1"]) {
      expect(isLinkLocalAddress(ip), ip).toBe(true);
    }
    for (const ip of ["127.0.0.1", "::1", "192.168.1.5", "10.0.0.2", "169.255.0.1", "fd00::1"]) {
      expect(isLinkLocalAddress(ip), ip).toBe(false);
    }
  });
});

describe("notifyTargetProblem", () => {
  it("refuses link-local literals", async () => {
    expect(await notifyTargetProblem("http://169.254.169.254/latest/meta-data", unresolvable)).toBe(NOTIFY_RESERVED_MESSAGE);
    expect(await notifyTargetProblem("http://[fe80::1]:8080/", unresolvable)).toBe(NOTIFY_RESERVED_MESSAGE);
    expect(await notifyTargetProblem("http://0.0.0.0:5432/", unresolvable)).toBe(NOTIFY_RESERVED_MESSAGE);
  });

  it("refuses a name that resolves to a link-local address", async () => {
    expect(await notifyTargetProblem("http://metadata.internal/", resolvesTo("169.254.169.254"))).toBe(NOTIFY_RESERVED_MESSAGE);
  });

  it("refuses other schemes and garbage", async () => {
    expect(await notifyTargetProblem("ftp://example.com/", unresolvable)).toMatch(/http/);
    expect(await notifyTargetProblem("file:///etc/passwd", unresolvable)).toMatch(/http/);
    expect(await notifyTargetProblem("not a url", unresolvable)).toMatch(/http/);
  });

  it("allows the LAN, the internet and the machine itself", async () => {
    expect(await notifyTargetProblem("http://localhost:8123/api/webhook/x", resolvesTo("127.0.0.1"))).toBeNull();
    expect(await notifyTargetProblem("http://192.168.1.5:8123/api/webhook/x", resolvesTo("192.168.1.5"))).toBeNull();
    expect(await notifyTargetProblem("https://ntfy.sh", resolvesTo("159.203.148.75"))).toBeNull();
    expect(await notifyTargetProblem("https://unknown.invalid", unresolvable)).toBeNull();
  });
});
