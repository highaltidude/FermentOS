import { useEffect, useMemo, useState } from "react";
import { Link } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { GlassWater, Maximize, Plus, Trash2 } from "lucide-react";
import {
  useListTaps,
  getListTapsQueryKey,
  useAddTap,
  useUpdateTap,
  useDeleteTap,
  useListBrewSessions,
  useGetTapSettings,
  getGetTapSettingsQueryKey,
  getGetTapBoardQueryKey,
  useUpdateTapSettings,
  type KegeratorTheme,
  type Tap,
  type BrewSession,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Skeleton } from "@/components/ui/skeleton";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiErrorMessage } from "@/lib/inventoryShortage";
import { formatDate } from "@/lib/format";

const EMPTY = "empty";

const errorText = (err: unknown) => apiErrorMessage(err) ?? "Please try again";

/** Kegged batches first, then the newest. */
function byKegThenNewest(a: BrewSession, b: BrewSession): number {
  const keg = (s: BrewSession) => (s.packagingMethod === "keg" ? 0 : 1);
  return keg(a) - keg(b) || b.brewDate.localeCompare(a.brewDate);
}

/**
 * The kegerator's taps, in the order of the real handles: which batch is on
 * each, and the way into Kegerator Mode.
 */
export default function Taps() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const taps = useListTaps({ query: { queryKey: getListTapsQueryKey() } });
  const packaged = useListBrewSessions({ status: "packaged" });
  const refresh = () => qc.invalidateQueries({ queryKey: getListTapsQueryKey() });

  const addTap = useAddTap({
    mutation: {
      onSuccess: refresh,
      onError: (err) => toast({ title: "Couldn't add a tap", description: errorText(err), variant: "destructive" }),
    },
  });

  const batches = useMemo(() => [...(packaged.data ?? [])].sort(byKegThenNewest), [packaged.data]);
  const list = taps.data ?? [];
  const pouring = list.filter((t) => t.batch).length;

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-5">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <h1 className="text-xl font-bold text-foreground">On Tap</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {list.length === 0 ? "Set up your kegerator's taps" : `${pouring} of ${list.length} taps pouring`}
          </p>
        </div>
        <Link href="/kegerator">
          <Button size="sm">
            <Maximize className="w-4 h-4 mr-1.5" />
            Open Kegerator Mode
          </Button>
        </Link>
      </div>

      <p className="text-sm text-muted-foreground">
        Kegerator Mode is a full-screen tap list for a tablet by the kegerator. Open{" "}
        <span className="font-mono text-foreground">/kegerator</span> on the tablet and bookmark it. It works
        without signing in and shows only what's on tap.
      </p>

      {taps.isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => <Skeleton key={i} className="h-16 w-full" />)}
        </div>
      ) : list.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border p-8 text-center space-y-3">
          <GlassWater className="w-8 h-8 mx-auto text-muted-foreground" />
          <p className="text-sm text-muted-foreground">No taps yet. Add one for each faucet, left to right.</p>
        </div>
      ) : (
        <div className="space-y-2">
          {list.map((tap) => (
            <TapRow key={tap.id} tap={tap} batches={batches} taps={list} onChanged={refresh} />
          ))}
        </div>
      )}

      <Button variant="outline" size="sm" onClick={() => addTap.mutate({ data: {} })} disabled={addTap.isPending}>
        <Plus className="w-4 h-4 mr-1.5" />
        Add tap
      </Button>

      <ThemePicker />

      {!packaged.isLoading && batches.length === 0 && list.length > 0 && (
        <p className="text-sm text-muted-foreground">
          Only packaged batches can go on tap. Mark a batch packaged in the Brew Log and it shows up here.
        </p>
      )}
    </div>
  );
}

function TapRow({ tap, batches, taps, onChanged }: { tap: Tap; batches: BrewSession[]; taps: Tap[]; onChanged: () => void }) {
  const { toast } = useToast();
  const [label, setLabel] = useState(tap.label ?? "");
  useEffect(() => setLabel(tap.label ?? ""), [tap.label]);

  const update = useUpdateTap({
    mutation: {
      onSuccess: onChanged,
      onError: (err) => toast({ title: "Couldn't update the tap", description: errorText(err), variant: "destructive" }),
    },
  });
  const remove = useDeleteTap({
    mutation: {
      onSuccess: onChanged,
      onError: (err) => toast({ title: "Couldn't remove the tap", description: errorText(err), variant: "destructive" }),
    },
  });

  // Choosing a batch that is on another tap moves it here, so say where it is now.
  const onOtherTap = (batchId: number) => taps.find((t) => t.id !== tap.id && t.batch?.id === batchId)?.position;

  const saveLabel = () => {
    const next = label.trim();
    if (next === (tap.label ?? "")) return;
    update.mutate({ id: tap.id, data: { label: next || null } });
  };

  // The batch on tap stays selectable even if it was moved back out of packaged.
  const options = tap.batch && !batches.some((b) => b.id === tap.batch!.id)
    ? [{ id: tap.batch.id, recipeName: tap.batch.recipeName, packagingMethod: tap.batch.packagingMethod } as BrewSession, ...batches]
    : batches;

  return (
    <div className="rounded-lg border border-border bg-card p-3 flex flex-col sm:flex-row sm:items-center gap-3">
      <div className="flex items-center gap-3 sm:w-56 shrink-0">
        <span className="w-9 h-9 shrink-0 rounded-full bg-primary/10 text-primary font-bold flex items-center justify-center">
          {tap.position}
        </span>
        <Input
          value={label}
          maxLength={40}
          placeholder={`Tap ${tap.position}`}
          onChange={(e) => setLabel(e.target.value)}
          onBlur={saveLabel}
          onKeyDown={(e) => e.key === "Enter" && (e.target as HTMLInputElement).blur()}
          className="h-9 text-sm"
          aria-label={`Name for tap ${tap.position}`}
        />
      </div>
      <div className="flex-1 min-w-0">
        <Select
          value={tap.batch ? String(tap.batch.id) : EMPTY}
          onValueChange={(v) => update.mutate({ id: tap.id, data: { brewSessionId: v === EMPTY ? null : Number(v) } })}
          disabled={update.isPending}
        >
          <SelectTrigger className="h-9 text-sm" aria-label={`Batch on tap ${tap.position}`}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={EMPTY}>Empty</SelectItem>
            {options.map((b) => (
              <SelectItem key={b.id} value={String(b.id)}>
                {b.recipeName}
                {b.packagingMethod === "bottle" ? " (bottled)" : ""}
                {onOtherTap(b.id) ? ` · on tap ${onOtherTap(b.id)}` : ""}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        {tap.tappedAt && <p className="text-xs text-muted-foreground mt-1">On tap since {formatDate(tap.tappedAt)}</p>}
      </div>
      <div className="flex items-center gap-2 justify-end">
        {tap.batch && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => update.mutate({ id: tap.id, data: { brewSessionId: null } })}
            disabled={update.isPending}
          >
            Kicked
          </Button>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={() => remove.mutate({ id: tap.id })}
          disabled={remove.isPending}
          aria-label={`Remove tap ${tap.position}`}
          title="Remove this tap"
        >
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
}

const THEMES: { value: KegeratorTheme; name: string; blurb: string; preview: React.CSSProperties; card: React.CSSProperties }[] = [
  {
    value: "plain",
    name: "Plain",
    blurb: "Dark and simple",
    preview: { background: "radial-gradient(ellipse at top, #241d18 0%, #0f0c0a 70%)" },
    card: { background: "rgba(255,255,255,0.07)", border: "1px solid rgba(255,255,255,0.12)", borderRadius: 6 },
  },
  {
    value: "pub",
    name: "English Pub",
    blurb: "Wood, bottle green and brass",
    preview: {
      background:
        "repeating-linear-gradient(90deg, rgba(0,0,0,0.35) 0 2px, transparent 2px 28px), linear-gradient(180deg, #3d2513, #1b0f07)",
    },
    card: { background: "linear-gradient(180deg, #17352a, #0f251d)", border: "2px solid #c79a4b", borderRadius: 3 },
  },
  {
    value: "modern",
    name: "Modern",
    blurb: "Frosted glass, lit by each beer",
    preview: {
      background:
        "radial-gradient(80px 50px at 0% 0%, rgba(99,102,241,0.45), transparent 70%), radial-gradient(80px 50px at 100% 100%, rgba(245,158,11,0.35), transparent 70%), #0a0c12",
    },
    card: { background: "rgba(255,255,255,0.08)", border: "1px solid rgba(255,255,255,0.18)", borderRadius: 8 },
  },
];

/**
 * How Kegerator Mode looks, and whether it shows what's brewing. Saved on the
 * server, so the tablet follows on its next refresh.
 */
function ThemePicker() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const settings = useGetTapSettings({ query: { queryKey: getGetTapSettingsQueryKey() } });
  const current = settings.data?.theme ?? "plain";
  const save = useUpdateTapSettings({
    mutation: {
      onSuccess: (data) => {
        qc.setQueryData(getGetTapSettingsQueryKey(), data);
        qc.invalidateQueries({ queryKey: getGetTapBoardQueryKey() });
      },
      onError: (err) => toast({ title: "Couldn't save the change", description: errorText(err), variant: "destructive" }),
    },
  });

  return (
    <section className="space-y-4 pt-2">
      <div className="flex items-start justify-between gap-4 max-w-xl">
        <span>
          <span className="block text-sm font-semibold text-foreground">Show what's brewing</span>
          <span className="block text-xs text-muted-foreground mt-0.5">
            Adds a Brewing now panel with the temperature and gravity graph of each batch fermenting or
            conditioning (up to three). Like the taps, anyone who can open the board can see it.
          </span>
        </span>
        <Switch
          checked={settings.data?.showBrewing ?? false}
          disabled={settings.isLoading || save.isPending}
          onChange={() => save.mutate({ data: { showBrewing: !(settings.data?.showBrewing ?? false) } })}
          title="Show what's brewing"
        />
      </div>
      <div className="flex items-start justify-between gap-4 max-w-xl">
        <span>
          <span className="block text-sm font-semibold text-foreground">Bubbles in the glasses</span>
          <span className="block text-xs text-muted-foreground mt-0.5">
            Small bubbles rising through each beer. Devices set to reduce motion never show them.
          </span>
        </span>
        <Switch
          checked={settings.data?.bubbles ?? true}
          disabled={settings.isLoading || save.isPending}
          onChange={() => save.mutate({ data: { bubbles: !(settings.data?.bubbles ?? true) } })}
          title="Bubbles in the glasses"
        />
      </div>
      <h2 className="text-sm font-semibold text-foreground">Kegerator Mode theme</h2>
      <div className="grid grid-cols-3 gap-3 max-w-xl" role="radiogroup" aria-label="Kegerator Mode theme">
        {THEMES.map((t) => {
          const selected = current === t.value;
          return (
            <button
              key={t.value}
              type="button"
              role="radio"
              aria-checked={selected}
              disabled={settings.isLoading || save.isPending}
              onClick={() => !selected && save.mutate({ data: { theme: t.value } })}
              className={`rounded-lg border p-2 text-left transition-colors ${selected ? "border-primary ring-2 ring-primary/40" : "border-border hover:border-primary/50"}`}
            >
              <div className="h-16 rounded-md p-2 flex gap-1.5" style={t.preview}>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="flex-1" style={t.card} />
                ))}
              </div>
              <div className="mt-2 text-sm font-medium text-foreground">{t.name}</div>
              <div className="text-xs text-muted-foreground">{t.blurb}</div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
