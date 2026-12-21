import { Link, useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Beer, BookOpen, Package, LayoutDashboard, Wrench, Settings, Sun, Moon, Calculator, Workflow, LogOut, UserRound, GlassWater } from "lucide-react";
import { useGetMe, getGetMeQueryKey } from "@workspace/api-client-react";
import { useSignOut } from "@/hooks/useSignOut";
import { useSystemHealth } from "@/hooks/useSystemHealth";

const logoUrl = `${import.meta.env.BASE_URL}fermentos-logo.png`;

// Theme toggle. Persists choice in localStorage and toggles the `dark` class
// on <html>. The initial class is set by an inline script in index.html before
// React mounts to avoid a light-mode flash for users who picked dark.
function ThemeToggle() {
  const [isDark, setIsDark] = useState(() =>
    typeof document !== "undefined" && document.documentElement.classList.contains("dark"),
  );
  useEffect(() => {
    const root = document.documentElement;
    if (isDark) root.classList.add("dark");
    else root.classList.remove("dark");
    try {
      localStorage.setItem("fermentos-theme", isDark ? "dark" : "light");
    } catch {
      // localStorage may be unavailable (privacy mode); UI still works for the session.
    }
  }, [isDark]);
  return (
    <button
      type="button"
      onClick={() => setIsDark((v) => !v)}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to light mode" : "Switch to dark mode"}
      className="fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] right-3 z-40 inline-flex items-center justify-center h-9 w-9 rounded-md bg-card border border-border text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors"
    >
      {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
    </button>
  );
}

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/recipes", label: "Recipes", icon: BookOpen },
  { href: "/brew-sessions", label: "Brew Log", icon: Beer, also: ["/boil"] },
  { href: "/taps", label: "On Tap", icon: GlassWater },
  { href: "/ingredients", label: "Ingredients", icon: Package },
  { href: "/equipment", label: "Equipment", icon: Wrench },
  { href: "/flows", label: "Flows", icon: Workflow, badge: "Exp" },
  { href: "/calculators", label: "Calculators", icon: Calculator },
];

// The bottom bar has no room for Calculators, Flows or On Tap; the Dashboard
// links to Flows and the Brew Log to On Tap instead.
const bottomNavItems = navItems.filter(
  (item) => item.href !== "/calculators" && item.href !== "/flows" && item.href !== "/taps",
);

type Indicator = "warning" | "critical";

function IndicatorDot({ indicator }: { indicator: Indicator }) {
  return (
    <span
      className={`absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full ring-1 ring-sidebar ${
        indicator === "critical" ? "bg-destructive" : "bg-amber-500"
      }`}
    />
  );
}

/**
 * Whether a nav item is the current section: its path, or anything below it
 * (a recipe's page highlights Recipes). The query is ignored, so Settings
 * stays lit while its link points at the health panel. `also` adds pages
 * outside the item's path that belong to it.
 */
function useNavActive(href: string, also: readonly string[] = []): boolean {
  const [location] = useLocation();
  const path = href.split("?")[0];
  if (path === "/") return location === "/";
  return [path, ...also].some((p) => location === p || location.startsWith(`${p}/`));
}

function NavItem({
  href, label, icon: Icon, indicator, badge, also,
}: { href: string; label: string; icon: React.ElementType; indicator?: Indicator; badge?: string; also?: readonly string[] }) {
  const isActive = useNavActive(href, also);
  return (
    <Link href={href}>
      <span
        className={`flex items-center gap-3 px-3 py-2.5 rounded-md text-sm font-medium transition-all cursor-pointer ${
          isActive
            ? "bg-primary text-primary-foreground"
            : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        }`}
      >
        <span className="relative shrink-0">
          <Icon className="w-4 h-4" />
          {indicator && <IndicatorDot indicator={indicator} />}
        </span>
        {label}
        {badge && (
          <span className="ml-auto text-[10px] font-semibold uppercase tracking-wide px-1.5 rounded border border-current opacity-70" title="Experimental">
            {badge}
          </span>
        )}
      </span>
    </Link>
  );
}

function BottomNavItem({
  href, label, icon: Icon, indicator, also,
}: { href: string; label: string; icon: React.ElementType; indicator?: Indicator; also?: readonly string[] }) {
  const isActive = useNavActive(href, also);
  return (
    <Link href={href}>
      <span className={`flex flex-col items-center gap-0.5 px-3 py-2 cursor-pointer transition-colors ${
        isActive ? "text-primary" : "text-muted-foreground"
      }`}>
        <span className="relative">
          <Icon className="w-5 h-5" />
          {indicator && <IndicatorDot indicator={indicator} />}
        </span>
        <span className="text-[10px] font-medium leading-tight">{label}</span>
      </span>
    </Link>
  );
}

// Note: the sidebar UpdatePanel that used to live here was moved into
// Settings → System → "App Update". The version chip and update controls
// are now grouped with the other system-level admin tools.

/** Who is signed in, with Sign out. Shown only when a browser is signed in. */
function SignedInAs({ compact }: { compact?: boolean }) {
  const { data: me } = useGetMe({ query: { queryKey: getGetMeQueryKey(), staleTime: 60_000 } });
  const signOut = useSignOut();
  if (!me?.user) return null;
  const button = (
    <button
      type="button"
      onClick={() => signOut.mutate()}
      disabled={signOut.isPending}
      title={`Sign out ${me.user.username}`}
      aria-label="Sign out"
      className={compact
        ? "fixed top-[calc(0.75rem+env(safe-area-inset-top,0px))] left-3 z-40 inline-flex items-center justify-center h-9 w-9 rounded-md bg-card border border-border text-foreground shadow-sm hover:bg-accent hover:text-accent-foreground transition-colors"
        : "inline-flex items-center justify-center h-8 w-8 rounded-md text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors"}
    >
      <LogOut className="w-4 h-4" />
    </button>
  );
  if (compact) return button;
  return (
    <div className="px-3 py-3 border-t border-sidebar-border flex items-center gap-2 text-sm text-sidebar-foreground">
      <UserRound className="w-4 h-4 shrink-0" />
      <span className="truncate flex-1" title={me.user.username}>{me.user.username}</span>
      {button}
    </div>
  );
}

export default function Layout({ children }: { children: React.ReactNode }) {
  // Slower than the 5s poll used on the open Health panel — a passive sidebar
  // dot doesn't need near-real-time freshness, and this cuts background
  // request volume against every other page in the app.
  const { status } = useSystemHealth({ refetchInterval: 60_000 });
  const healthIndicator = status && status.overall !== "ok" ? status.overall : undefined;
  const settingsHref = healthIndicator ? "/settings?tab=system&section=health" : "/settings";

  return (
    <div className="flex min-h-screen bg-background">
      <ThemeToggle />
      {/* Desktop sidebar */}
      {/* Sticky at screen height, so the signed-in footer stays in view on long pages. */}
      <aside className="hidden md:flex w-56 shrink-0 bg-sidebar border-r border-sidebar-border flex-col sticky top-0 h-screen">
        <div className="px-4 py-4 border-b border-sidebar-border flex flex-col items-center gap-2">
          <img src={logoUrl} alt="FermentOS" className="h-20 w-auto object-contain" />
          <span className="text-sm font-semibold tracking-wide text-sidebar-foreground">FermentOS</span>
        </div>
        <nav className="flex-1 overflow-y-auto px-2 py-3 space-y-0.5">
          {navItems.map((item) => (
            <NavItem key={item.href} {...item} />
          ))}
          <NavItem href={settingsHref} label="Settings" icon={Settings} indicator={healthIndicator} />
        </nav>
        <SignedInAs />
      </aside>

      {/* Mobile header */}
      <div className="md:hidden fixed top-0 left-0 right-0 z-30 bg-sidebar border-b border-sidebar-border flex items-center justify-center px-4 safe-area-header">
        <img src={logoUrl} alt="FermentOS" className="h-9 w-auto object-contain" />
      </div>
      <div className="md:hidden"><SignedInAs compact /></div>

      {/* Main content */}
      <main className="flex-1 overflow-auto md:overflow-auto safe-area-main">
        {children}
      </main>

      {/* Mobile bottom nav */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 z-30 bg-sidebar border-t border-sidebar-border flex justify-around items-center safe-area-pb">
        {bottomNavItems.map((item) => (
          <BottomNavItem key={item.href} {...item} />
        ))}
        <BottomNavItem href={settingsHref} label="Settings" icon={Settings} indicator={healthIndicator} />
      </nav>
    </div>
  );
}
