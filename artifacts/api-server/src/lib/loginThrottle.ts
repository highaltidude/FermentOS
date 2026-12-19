/**
 * Slows down password guessing at the sign-in form. Kept in memory: a restart
 * forgets it, which is fine for a home server and needs no table.
 *
 * Each IP + username pair gets 5 free failures; after that every further
 * failure locks the pair out for twice as long as the last, from 30 seconds
 * up to 15 minutes. A successful sign-in clears it.
 */

const FREE_FAILURES = 5;
const FIRST_LOCK_MS = 30_000;
const MAX_LOCK_MS = 15 * 60_000;
/** Forget a pair that has been quiet this long. */
const FORGET_MS = 60 * 60_000;

type Entry = { failures: number; lockedUntil: number; lastFailure: number };

export class LoginThrottle {
  private entries = new Map<string, Entry>();

  private key(ip: string, username: string): string {
    return `${ip}|${username}`;
  }

  /** Milliseconds until another attempt is allowed; 0 when it is. */
  retryAfterMs(ip: string, username: string, now = Date.now()): number {
    const e = this.entries.get(this.key(ip, username));
    return e ? Math.max(0, e.lockedUntil - now) : 0;
  }

  /**
   * Checks and books an attempt in one synchronous step: returns the wait if
   * the pair is locked, otherwise counts the attempt as a failure up front and
   * returns 0. Checking the password takes a while, so counting only after it
   * failed let a burst of parallel guesses all pass the check first. A correct
   * password calls succeed(), which wipes the booking.
   */
  attempt(ip: string, username: string, now = Date.now()): number {
    const wait = this.retryAfterMs(ip, username, now);
    if (wait > 0) return wait;
    this.fail(ip, username, now);
    return 0;
  }

  fail(ip: string, username: string, now = Date.now()): void {
    this.prune(now);
    const key = this.key(ip, username);
    const e = this.entries.get(key) ?? { failures: 0, lockedUntil: 0, lastFailure: now };
    e.failures++;
    e.lastFailure = now;
    if (e.failures >= FREE_FAILURES) {
      const lock = Math.min(MAX_LOCK_MS, FIRST_LOCK_MS * 2 ** (e.failures - FREE_FAILURES));
      e.lockedUntil = now + lock;
    }
    this.entries.set(key, e);
  }

  succeed(ip: string, username: string): void {
    this.entries.delete(this.key(ip, username));
  }

  private prune(now: number): void {
    for (const [key, e] of this.entries) {
      if (now - e.lastFailure > FORGET_MS && now >= e.lockedUntil) this.entries.delete(key);
    }
  }
}
