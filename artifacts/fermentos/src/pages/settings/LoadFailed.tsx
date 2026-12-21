import { Button } from "@/components/ui/button";

/** A settings panel whose data didn't load, with a way to try again. */
export function LoadFailed({ what = "these settings", onRetry }: { what?: string; onRetry: () => void }) {
  return (
    <div className="flex items-center justify-between gap-2 rounded-md border border-destructive/30 bg-destructive/10 px-3 py-2 text-xs text-destructive">
      <span>Couldn't load {what}.</span>
      <Button size="sm" variant="outline" className="h-7" onClick={onRetry}>Retry</Button>
    </div>
  );
}
