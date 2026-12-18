import { describe, it, expect } from "vitest";
import {
  hashPassword,
  verifyPassword,
  passwordProblem,
  normalizeUsername,
  randomPassword,
} from "./src/lib/passwords.js";
import {
  readCookie,
  sessionCookieHeader,
  needsTouch,
  sessionExpiry,
  hashSessionToken,
  newSessionToken,
  SESSION_COOKIE,
} from "./src/lib/sessionCookie.js";
import { LoginThrottle } from "./src/lib/loginThrottle.js";

describe("passwords", () => {
  it("verifies the password it hashed, and nothing else", async () => {
    const hash = await hashPassword("correct horse");
    expect(hash).toMatch(/^scrypt\$16384\$8\$1\$/);
    expect(await verifyPassword("correct horse", hash)).toBe(true);
    expect(await verifyPassword("correct horsE", hash)).toBe(false);
  });

  it("salts each hash", async () => {
    expect(await hashPassword("same")).not.toBe(await hashPassword("same"));
  });

  it("rejects a tampered or foreign hash rather than throwing", async () => {
    const hash = await hashPassword("pw123456");
    const parts = hash.split("$");
    parts[5] = Buffer.from("x".repeat(64)).toString("base64");
    expect(await verifyPassword("pw123456", parts.join("$"))).toBe(false);
    expect(await verifyPassword("pw123456", "")).toBe(false);
    expect(await verifyPassword("pw123456", "$2b$10$bcryptlooking")).toBe(false);
    expect(await verifyPassword("pw123456", "scrypt$99999999$8$1$c2FsdA==$aGFzaA==")).toBe(false);
  });

  it("explains an unacceptable password", () => {
    expect(passwordProblem("short")).toMatch(/at least 8/);
    expect(passwordProblem(undefined)).toMatch(/required/);
    expect(passwordProblem("x".repeat(201))).toMatch(/at most/);
    expect(passwordProblem("long enough")).toBeNull();
  });

  it("normalizes usernames and refuses odd ones", () => {
    expect(normalizeUsername("  Drew ")).toBe("drew");
    expect(normalizeUsername("brew.master-2")).toBe("brew.master-2");
    expect(normalizeUsername("")).toBeNull();
    expect(normalizeUsername("has space")).toBeNull();
    expect(normalizeUsername(".dot")).toBeNull();
    expect(normalizeUsername("x".repeat(41))).toBeNull();
    expect(normalizeUsername(5)).toBeNull();
  });

  it("makes random passwords that pass its own rules", () => {
    const pw = randomPassword();
    expect(pw).toHaveLength(16);
    expect(passwordProblem(pw)).toBeNull();
    expect(randomPassword()).not.toBe(pw);
  });
});

describe("session cookie", () => {
  it("reads its cookie among others", () => {
    expect(readCookie(`a=1; ${SESSION_COOKIE}=abc%2Bdef; b=2`, SESSION_COOKIE)).toBe("abc+def");
    expect(readCookie(`${SESSION_COOKIE}_old=x`, SESSION_COOKIE)).toBeNull();
    expect(readCookie(undefined, SESSION_COOKIE)).toBeNull();
    expect(readCookie(`${SESSION_COOKIE}=`, SESSION_COOKIE)).toBeNull();
    expect(readCookie(`${SESSION_COOKIE}=%E0%A4%A`, SESSION_COOKIE)).toBeNull();
  });

  it("writes an HttpOnly, SameSite=Lax cookie, Secure only over HTTPS", () => {
    const plain = sessionCookieHeader("tok", { secure: false, maxAgeSeconds: 60 });
    expect(plain).toBe(`${SESSION_COOKIE}=tok; Path=/; HttpOnly; SameSite=Lax; Max-Age=60`);
    expect(sessionCookieHeader("tok", { secure: true, maxAgeSeconds: 0 })).toMatch(/Max-Age=0; Secure$/);
  });

  it("stores only a hash of the cookie value", () => {
    const { token, hash } = newSessionToken();
    expect(hash).toBe(hashSessionToken(token));
    expect(hash).not.toContain(token);
    expect(token.length).toBeGreaterThanOrEqual(43);
  });

  it("lasts 30 days, pushed forward at most hourly", () => {
    const now = new Date("2026-12-18T12:00:00Z");
    expect(sessionExpiry(now).toISOString()).toBe("2027-01-17T12:00:00.000Z");
    expect(needsTouch(new Date("2026-12-18T11:30:00Z"), now)).toBe(false);
    expect(needsTouch(new Date("2026-12-18T11:00:00Z"), now)).toBe(true);
  });
});

describe("LoginThrottle", () => {
  it("allows five failures, then locks for longer each time", () => {
    const t = new LoginThrottle();
    const at = 1_000_000;
    for (let i = 0; i < 4; i++) t.fail("1.2.3.4", "drew", at);
    expect(t.retryAfterMs("1.2.3.4", "drew", at)).toBe(0);
    t.fail("1.2.3.4", "drew", at);
    expect(t.retryAfterMs("1.2.3.4", "drew", at)).toBe(30_000);
    t.fail("1.2.3.4", "drew", at + 30_000);
    expect(t.retryAfterMs("1.2.3.4", "drew", at + 30_000)).toBe(60_000);
  });

  it("caps the lockout at 15 minutes", () => {
    const t = new LoginThrottle();
    for (let i = 0; i < 30; i++) t.fail("ip", "u", 0);
    expect(t.retryAfterMs("ip", "u", 0)).toBe(15 * 60_000);
  });

  it("keeps pairs apart and clears on success", () => {
    const t = new LoginThrottle();
    for (let i = 0; i < 5; i++) t.fail("ip", "a", 0);
    expect(t.retryAfterMs("ip", "b", 0)).toBe(0);
    expect(t.retryAfterMs("other", "a", 0)).toBe(0);
    t.succeed("ip", "a");
    expect(t.retryAfterMs("ip", "a", 0)).toBe(0);
  });
});
