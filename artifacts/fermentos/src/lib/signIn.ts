/**
 * The 401 the API sends when web UI sign-in is on and this browser isn't
 * signed in: `{ error: "Sign in required", signIn: true }`. Told apart from
 * the API-token 401, which a signed-in browser never sees.
 */
export function isSignInRequiredError(err: unknown): boolean {
  const e = err as { status?: number; data?: { signIn?: boolean } | null };
  return e?.status === 401 && e.data?.signIn === true;
}
