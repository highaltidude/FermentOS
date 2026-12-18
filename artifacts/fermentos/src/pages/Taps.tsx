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
  type Tap,
  type BrewSession,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
