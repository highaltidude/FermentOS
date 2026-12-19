import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ChevronDown, ChevronRight, Download, Loader2, Trash2 } from "lucide-react";
import {
  useClearErrorLog,
  useListErrorLog,
  getListErrorLogQueryKey,
  type ErrorLogEntry,
  type ListErrorLogParams,
} from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { BASE } from "../../shared";

const PAGE = 200;
const MAX = 1000;

function stamp(at: string): string {
  return new Date(at).toLocaleString(undefined, {
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    second: "2-digit",
  });
}

/** The context under an entry: the stack trace on its own, then the rest. */
function contextText(context: Record<string, unknown>): string {
  const stacks: string[] = [];
  const rest: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(context)) {
    const stack = (v as { stack?: unknown } | null)?.stack;
    if (v && typeof v === "object" && typeof stack === "string") stacks.push(stack);
    else rest[k] = v;
  }
  return [Object.keys(rest).length > 0 ? JSON.stringify(rest, null, 2) : null, ...stacks].filter(Boolean).join("\n\n");
}

function EntryRow({ entry }: { entry: ErrorLogEntry }) {
  const [open, setOpen] = useState(false);
  const hasContext = !!entry.context && Object.keys(entry.context).length > 0;
  return (
    <li className="border-b border-border last:border-0">
      <button
        type="button"
        onClick={() => hasContext && setOpen((o) => !o)}
        className={`w-full flex items-start gap-2 px-3 py-2 text-left ${hasContext ? "hover:bg-muted/50" : "cursor-default"}`}
        aria-expanded={hasContext ? open : undefined}
      >
        <span className="w-3.5 shrink-0 pt-0.5 text-muted-foreground">
          {hasContext && (open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronRight className="w-3.5 h-3.5" />)}
        </span>
        <span className="w-32 shrink-0 text-xs text-muted-foreground tabular-nums pt-0.5">{stamp(entry.at)}</span>
        <Badge variant={entry.level === "warn" ? "warning" : "destructive"} className="shrink-0">
          {entry.level === "warn" ? "Warning" : entry.level === "fatal" ? "Fatal" : "Error"}
        </Badge>
        <span className="text-sm text-foreground break-words min-w-0">{entry.message}</span>
      </button>
      {open && hasContext && (
        <pre className="mx-3 mb-2 ml-9 max-h-72 overflow-auto rounded-md bg-muted/60 p-2 text-[11px] leading-snug text-foreground whitespace-pre-wrap break-all">
          {contextText(entry.context!)}
        </pre>
      )}
    </li>
  );
}

export function ErrorLogPanel() {
  const qc = useQueryClient();
  const { toast } = useToast();
  const [errorsOnly, setErrorsOnly] = useState(false);
  const [limit, setLimit] = useState(PAGE);
  const params: ListErrorLogParams = { limit, ...(errorsOnly ? { level: "error" as const } : {}) };
  const log = useListErrorLog(params, {
    query: { refetchInterval: 30_000, queryKey: getListErrorLogQueryKey(params), placeholderData: (prev) => prev },
  });
  const clear = useClearErrorLog({
    mutation: {
      onSuccess: (r) => {
        qc.invalidateQueries({ queryKey: getListErrorLogQueryKey() });
        toast({ title: "Error log cleared", description: `${r.deleted} entr${r.deleted === 1 ? "y" : "ies"} removed.` });
      },
      onError: () => toast({ title: "Couldn't clear the error log", variant: "destructive" }),
    },
  });

  const entries = log.data?.entries ?? [];
  const total = log.data?.total ?? 0;
  const setFilter = (v: boolean) => {
    setErrorsOnly(v);
    setLimit(PAGE);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-md border border-border p-0.5" role="radiogroup" aria-label="Show">
          {[
            { label: "All", value: false },
            { label: "Errors only", value: true },
          ].map((o) => (
            <button
              key={o.label}
              type="button"
              role="radio"
              aria-checked={errorsOnly === o.value}
              onClick={() => setFilter(o.value)}
              className={`px-3 py-1 text-xs rounded ${errorsOnly === o.value ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"}`}
            >
              {o.label}
            </button>
          ))}
        </div>
        <span className="text-xs text-muted-foreground">
          {log.isLoading ? "" : `${total} ${total === 1 ? "entry" : "entries"}`}
        </span>
        <div className="ml-auto flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            disabled={clear.isPending || total === 0}
            onClick={() => {
              if (confirm("Delete every entry in the error log? This can't be undone.")) clear.mutate();
            }}
          >
            {clear.isPending ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Trash2 className="w-3.5 h-3.5" />}
            Clear
          </Button>
          <Button size="sm" onClick={() => (window.location.href = `${BASE}api/admin/error-log/export`)}>
            <Download className="w-3.5 h-3.5" />
            Export for troubleshooting
          </Button>
        </div>
      </div>
      <p className="text-xs text-muted-foreground">
        The export is a text file with this log, your FermentOS version, and system and database details, to attach to a
        GitHub issue or send to whoever is helping you. Passwords, tokens and keys are removed; device names and
        addresses can still appear in messages, so read it through before posting it publicly.
      </p>

      {log.isLoading ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <Skeleton key={i} className="h-8 w-full" />
          ))}
        </div>
      ) : log.isError ? (
        <p className="text-sm text-destructive">Couldn't load the error log.</p>
      ) : entries.length === 0 ? (
        <p className="text-sm text-muted-foreground">
          {errorsOnly ? "No errors in the last 30 days." : "No errors or warnings in the last 30 days."}
        </p>
      ) : (
        <>
          <ul className="rounded-md border border-border max-h-[32rem] overflow-y-auto">
            {entries.map((e, i) => (
              <EntryRow key={e.id ?? `pending-${e.at}-${i}`} entry={e} />
            ))}
          </ul>
          {entries.length < total && limit < MAX && (
            <Button size="sm" variant="ghost" onClick={() => setLimit((l) => Math.min(l + PAGE, MAX))} disabled={log.isFetching}>
              {log.isFetching ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : null}
              Show older
            </Button>
          )}
          {entries.length < total && limit >= MAX && (
            <p className="text-xs text-muted-foreground">Showing the newest {MAX}. The export includes the same.</p>
          )}
        </>
      )}
    </div>
  );
}
