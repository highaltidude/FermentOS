import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, KeyRound, Loader2, LogOut, Plus, Trash2, UserRound } from "lucide-react";
import {
  useGetMe,
  getGetMeQueryKey,
  useListUsers,
  getListUsersQueryKey,
  useCreateUser,
  useDeleteUser,
  useResetUserPassword,
  useSetSignInRequired,
  useLogin,
  useChangePassword,
  useLogoutEverywhere,
  type AuthUser,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { apiErrorMessage } from "@/lib/inventoryShortage";

const errorText = (err: unknown, fallback: string) => apiErrorMessage(err) ?? fallback;

/**
 * Web UI sign-in: the accounts that can sign in, the switch that makes
 * signing in required, and your own password.
 */
export function AccountsPanel() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const me = useGetMe({ query: { queryKey: getGetMeQueryKey() } });
  const users = useListUsers({ query: { queryKey: getListUsersQueryKey() } });

  const refresh = () => {
    qc.invalidateQueries({ queryKey: getListUsersQueryKey() });
    qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
  };

  const [newUsername, setNewUsername] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [signInFor, setSignInFor] = useState<"enable" | null>(null);
  const [signInName, setSignInName] = useState("");
  const [signInPassword, setSignInPassword] = useState("");
  const [resetting, setResetting] = useState<AuthUser | null>(null);
  const [resetPassword, setResetPasswordValue] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [changedPassword, setChangedPassword] = useState("");

  const login = useLogin();
  const setSignIn = useSetSignInRequired({
    mutation: {
      onSuccess: (data) => {
        refresh();
        toast({ title: data.required ? "Sign-in is on" : "Sign-in is off" });
      },
      onError: (err) => toast({ title: "Couldn't change sign-in", description: errorText(err, "Please try again"), variant: "destructive" }),
    },
  });
  const createUser = useCreateUser();
  const deleteUser = useDeleteUser({
    mutation: {
      onSuccess: () => { refresh(); toast({ title: "Account removed" }); },
      onError: (err) => toast({ title: "Couldn't remove the account", description: errorText(err, "Please try again"), variant: "destructive" }),
    },
  });
  const resetUserPassword = useResetUserPassword({
    mutation: {
      onSuccess: () => {
        toast({ title: `Password set for ${resetting?.username}`, description: "They have been signed out everywhere." });
        setResetting(null);
        setResetPasswordValue("");
      },
      onError: (err) => toast({ title: "Couldn't set the password", description: errorText(err, "Please try again"), variant: "destructive" }),
    },
  });
  const changePassword = useChangePassword({
    mutation: {
      onSuccess: () => {
        setCurrentPassword("");
        setChangedPassword("");
        toast({ title: "Password changed", description: "Your other devices have been signed out." });
      },
      onError: (err) => toast({ title: "Couldn't change your password", description: errorText(err, "Please try again"), variant: "destructive" }),
    },
  });
  const logoutEverywhere = useLogoutEverywhere({
    mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getGetMeQueryKey() }) },
  });

  if (me.isPending || users.isPending) {
    return <div className="space-y-2">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-10 rounded-md" />)}</div>;
  }

  const signedIn = me.data?.user ?? null;
  const required = me.data?.signInRequired ?? false;
  const accounts = users.data ?? [];
  const overHttp = typeof window !== "undefined" && window.location.protocol === "http:";

  const turnOn = () => {
    if (signedIn) setSignIn.mutate({ data: { required: true } });
    else {
      // Only a signed-in browser can turn sign-in on, so it can't lock itself out.
      setSignInName(accounts.length === 1 ? accounts[0]!.username : "");
      setSignInFor("enable");
    }
  };

  const signInThenEnable = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await login.mutateAsync({ data: { username: signInName, password: signInPassword } });
      setSignInFor(null);
      setSignInPassword("");
      await qc.invalidateQueries({ queryKey: getGetMeQueryKey() });
      setSignIn.mutate({ data: { required: true } });
    } catch (err) {
      toast({ title: "Couldn't sign in", description: errorText(err, "Please try again"), variant: "destructive" });
    }
  };

  const addAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    const username = newUsername;
    const password = newPassword;
    const firstAccount = !signedIn && accounts.length === 0;
    let created;
    try {
      created = await createUser.mutateAsync({ data: { username, password } });
    } catch (err) {
      toast({ title: "Couldn't add the account", description: errorText(err, "Please try again"), variant: "destructive" });
      return;
    }
    // The account exists from here on, whatever happens with signing in.
    setNewUsername("");
    setNewPassword("");
    refresh();
    toast({ title: `Added ${created.username}` });
    // The first account is almost always your own: sign this browser in as
    // it, ready for sign-in to be turned on.
    if (!firstAccount) return;
    try {
      await login.mutateAsync({ data: { username, password } });
      refresh();
    } catch (err) {
      toast({
        title: `Added ${created.username}, but couldn't sign this browser in`,
        description: `${errorText(err, "Please try again").replace(/\.$/, "")}. Sign in when you turn on Require sign-in.`,
        variant: "destructive",
      });
    }
  };

  const toggleDisabled = setSignIn.isPending || (!required && accounts.length === 0);

  return (
    <div className="space-y-4">
      <div className="flex items-start justify-between gap-3 p-3 rounded-md border border-border bg-background">
        <div className="space-y-0.5">
          <div className="text-sm font-medium text-foreground">Require sign-in</div>
          <div className="text-xs text-muted-foreground">
            Every page asks for a username and password, and requests from other programs need an API token.
            Home Assistant's status sensor, iSpindel uploads and the health check keep working without one.
          </div>
        </div>
        <button
          type="button"
          role="switch"
          aria-checked={required}
          aria-label="Require sign-in"
          disabled={toggleDisabled}
          onClick={() => (required ? setSignIn.mutate({ data: { required: false } }) : turnOn())}
          className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${required ? "bg-primary" : "bg-muted"} ${toggleDisabled ? "opacity-50 cursor-not-allowed" : "cursor-pointer"}`}
        >
          <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform ${required ? "translate-x-5" : "translate-x-0.5"}`} />
        </button>
      </div>

      {accounts.length === 0 && (
        <div className="flex items-start gap-2 text-xs text-muted-foreground rounded-md border border-dashed border-border p-3">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
          <span>Add your account below first. This browser is signed in as it, ready to turn sign-in on.</span>
        </div>
      )}

      {overHttp && (accounts.length > 0 || required) && (
        <div className="flex items-start gap-2 text-xs text-muted-foreground rounded-md border border-dashed border-border p-3">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
          <span>
            You're on plain HTTP, so passwords cross your network unencrypted. Turn on HTTPS below to protect them.
          </span>
        </div>
      )}

      {signInFor === "enable" && (
        <form onSubmit={signInThenEnable} className="space-y-2 rounded-md border border-border bg-background p-3">
          <div className="text-sm font-medium text-foreground">Sign in to turn sign-in on</div>
          <div className="text-xs text-muted-foreground">So you aren't locked out, this browser signs in as one of the accounts first.</div>
          <div className="flex flex-col sm:flex-row gap-2">
            <Input aria-label="Username" placeholder="Username" autoComplete="username" autoCapitalize="none" value={signInName} onChange={(e) => setSignInName(e.target.value)} className="text-sm" />
            <Input aria-label="Password" placeholder="Password" type="password" autoComplete="current-password" value={signInPassword} onChange={(e) => setSignInPassword(e.target.value)} className="text-sm" />
            <div className="flex gap-2 shrink-0">
              <Button type="submit" size="sm" disabled={login.isPending || !signInName.trim() || !signInPassword}>
                {login.isPending && <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" />}Sign in and turn on
              </Button>
              <Button type="button" size="sm" variant="outline" onClick={() => setSignInFor(null)}>Cancel</Button>
            </div>
          </div>
        </form>
      )}

      <form onSubmit={addAccount} className="space-y-2">
        <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Add Account</div>
        <div className="flex flex-col sm:flex-row gap-2">
          <Input aria-label="New username" placeholder="Username" autoComplete="off" autoCapitalize="none" spellCheck={false} maxLength={40} value={newUsername} onChange={(e) => setNewUsername(e.target.value)} className="text-sm" />
          <Input aria-label="New account password" placeholder="Password (8+ characters)" type="password" autoComplete="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className="text-sm" />
          <Button type="submit" size="sm" className="shrink-0" disabled={createUser.isPending || !newUsername.trim() || newPassword.length < 8}>
            {createUser.isPending ? <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin" /> : <Plus className="w-3.5 h-3.5 mr-1.5" />}
            Add
          </Button>
        </div>
      </form>

      {accounts.length > 0 && (
        <div className="space-y-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Accounts</div>
          <div className="space-y-1">
            {accounts.map((u) => (
              <div key={u.id} className="rounded-md border border-border bg-background">
                <div className="flex items-center gap-3 px-3 py-2.5">
                  <UserRound className="w-3.5 h-3.5 text-muted-foreground shrink-0" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm text-foreground truncate">
                      {u.username}
                      {signedIn?.id === u.id && <span className="ml-2 text-xs text-muted-foreground">(you)</span>}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      added {new Date(u.createdAt).toLocaleDateString()}
                      {u.lastLoginAt ? ` · last signed in ${new Date(u.lastLoginAt).toLocaleString()}` : " · never signed in"}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => { setResetting(resetting?.id === u.id ? null : u); setResetPasswordValue(""); }}
                    className="p-1 text-muted-foreground hover:text-foreground transition-colors"
                    title="Set password"
                    aria-label={`Set password for ${u.username}`}
                  >
                    <KeyRound className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => { if (confirm(`Remove ${u.username}? They will be signed out everywhere.`)) deleteUser.mutate({ id: u.id }); }}
                    className="p-1 text-muted-foreground hover:text-destructive transition-colors"
                    title="Remove account"
                    aria-label={`Remove ${u.username}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
                {resetting?.id === u.id && (
                  <form
                    onSubmit={(e) => { e.preventDefault(); resetUserPassword.mutate({ id: u.id, data: { password: resetPassword } }); }}
                    className="flex gap-2 px-3 pb-3"
                  >
                    <Input aria-label={`New password for ${u.username}`} placeholder="New password (8+ characters)" type="password" autoComplete="new-password" value={resetPassword} onChange={(e) => setResetPasswordValue(e.target.value)} className="text-sm" />
                    <Button type="submit" size="sm" className="shrink-0" disabled={resetUserPassword.isPending || resetPassword.length < 8}>Set</Button>
                  </form>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {signedIn && (
        <div className="border-t border-border pt-3 space-y-2">
          <div className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Your Account — {signedIn.username}</div>
          <form
            onSubmit={(e) => { e.preventDefault(); changePassword.mutate({ data: { currentPassword, newPassword: changedPassword } }); }}
            className="flex flex-col sm:flex-row gap-2"
          >
            <Input aria-label="Current password" placeholder="Current password" type="password" autoComplete="current-password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="text-sm" />
            <Input aria-label="New password" placeholder="New password (8+ characters)" type="password" autoComplete="new-password" value={changedPassword} onChange={(e) => setChangedPassword(e.target.value)} className="text-sm" />
            <Button type="submit" size="sm" className="shrink-0" disabled={changePassword.isPending || !currentPassword || changedPassword.length < 8}>
              Change password
            </Button>
          </form>
          <Button
            type="button"
            size="sm"
            variant="outline"
            disabled={logoutEverywhere.isPending}
            onClick={() => { if (confirm("Sign out on every device, this one included?")) logoutEverywhere.mutate(); }}
          >
            <LogOut className="w-3.5 h-3.5 mr-1.5" />Sign out everywhere
          </Button>
        </div>
      )}
    </div>
  );
}
