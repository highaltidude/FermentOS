import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2, LogIn } from "lucide-react";
import { useLogin, getGetMeQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { apiErrorMessage } from "@/lib/inventoryShortage";

const logoUrl = `${import.meta.env.BASE_URL}fermentos-logo.png`;

/**
 * Shown in place of the whole app while sign-in is on and this browser isn't
 * signed in. The address bar keeps the page that was asked for, so signing
 * in lands there.
 */
export default function SignIn() {
  const qc = useQueryClient();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const login = useLogin({
    mutation: {
      onSuccess: (me) => {
        qc.setQueryData(getGetMeQueryKey(), me);
        // Anything fetched while signed out failed; fetch it again.
        qc.invalidateQueries({ predicate: (q) => q.queryKey[0] !== getGetMeQueryKey()[0] });
      },
      onError: (err: unknown) => {
        setPassword("");
        setError(apiErrorMessage(err) ?? "Couldn't sign in. Please try again.");
      },
    },
  });

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    login.mutate({ data: { username, password } });
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <form onSubmit={submit} className="w-full max-w-sm bg-card border border-border rounded-lg shadow-sm p-6 space-y-4">
        <div className="flex flex-col items-center gap-2 pb-2">
          <img src={logoUrl} alt="" className="h-16 w-auto object-contain" />
          <h1 className="text-lg font-semibold">Sign in to FermentOS</h1>
        </div>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Username</span>
          <Input
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />
        </label>
        <label className="block space-y-1">
          <span className="text-sm font-medium">Password</span>
          <Input
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </label>
        {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
        <Button type="submit" className="w-full" disabled={login.isPending || !username.trim() || !password}>
          {login.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <LogIn className="w-4 h-4" />}
          Sign in
        </Button>
        <p className="text-xs text-muted-foreground text-center">
          Locked out? See "Sign-in and accounts" in the FermentOS docs (docs/security.md) for the reset command.
        </p>
      </form>
    </div>
  );
}
