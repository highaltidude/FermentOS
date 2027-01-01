import { useState, useEffect } from "react";
import { Check, Send } from "lucide-react";
import {
  useGetBrewWebhookSettings,
  useSetBrewWebhookSettings,
  useSendBrewWebhookTest,
  getGetBrewWebhookSettingsQueryKey,
  type BrewWebhookSettings,
  type BrewWebhookEvent,
  type NotificationTestResult,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/hooks/use-toast";
import { errorText } from "../../shared";

const EVENTS: { value: BrewWebhookEvent; label: string; desc: string }[] = [
  { value: "stage_changed", label: "Stage changes", desc: "A batch moves between Brew Day, Fermenting and Conditioning, by hand or by auto-advance" },
  { value: "session_completed", label: "Batch packaged", desc: "A batch is moved to Packaged — sent with its gravities, ABV and batch size" },
  { value: "tap_changed", label: "Tap changes", desc: "A batch goes on a tap or a tap is emptied — sent with the beer now on it" },
];

/** Brew event callbacks (#150): a webhook of its own, apart from alert notifications. */
export function WebhooksPanel() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const { data, isLoading } = useGetBrewWebhookSettings();
  const [draft, setDraft] = useState<BrewWebhookSettings | null>(null);

  useEffect(() => {
    if (data) setDraft(data);
  }, [data]);

  const save = useSetBrewWebhookSettings({
    mutation: {
      onSuccess: (saved) => {
        qc.setQueryData(getGetBrewWebhookSettingsQueryKey(), saved);
        toast({ title: "Webhook settings saved" });
      },
      onError: (e: unknown) => toast({ title: "Failed to save", description: errorText(e), variant: "destructive" }),
    },
  });

  const test = useSendBrewWebhookTest({
    mutation: {
      onSuccess: (result: NotificationTestResult) => {
        // 200 with ok:false is the normal "unreachable" path, not an error.
        if (result.ok) toast({ title: "Test event sent" });
        else toast({ title: "Test failed", description: result.error ?? "Unknown error", variant: "destructive" });
      },
      onError: (e: unknown) => toast({ title: "Test failed", description: errorText(e), variant: "destructive" }),
    },
  });

  if (isLoading || !draft) return <Skeleton className="h-32 rounded-md" />;

  const toggleEvent = (e: BrewWebhookEvent) =>
    setDraft({ ...draft, events: draft.events.includes(e) ? draft.events.filter((x) => x !== e) : [...draft.events, e] });

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="text-sm font-medium text-foreground">Send brew events</div>
          <div className="text-xs text-muted-foreground">A JSON POST for n8n, Make, Node-RED or your own scripts.</div>
        </div>
        <Switch
          checked={draft.enabled}
          label="Send brew events"
          title={draft.enabled ? "Turn off" : "Turn on"}
          onChange={() => setDraft({ ...draft, enabled: !draft.enabled })}
        />
      </div>

      <div>
        <label htmlFor="brew-webhook-url" className="text-xs text-muted-foreground mb-1 block">Webhook URL</label>
        <Input
          id="brew-webhook-url"
          type="url"
          placeholder="http://n8n.local:5678/webhook/brew-events"
          value={draft.url}
          onChange={(e) => setDraft({ ...draft, url: e.target.value })}
        />
      </div>

      <div className="space-y-1.5">
        {EVENTS.map((ev) => {
          const on = draft.events.includes(ev.value);
          return (
            <button
              key={ev.value}
              type="button"
              onClick={() => toggleEvent(ev.value)}
              className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-md border text-left transition-colors ${
                on ? "border-primary bg-primary/5" : "border-border bg-background hover:border-primary/50"
              }`}
            >
              <div>
                <div className="text-sm font-medium text-foreground">{ev.label}</div>
                <div className="text-xs text-muted-foreground">{ev.desc}</div>
              </div>
              <div className={`h-4 w-4 rounded border-2 shrink-0 flex items-center justify-center ${on ? "border-primary bg-primary" : "border-muted-foreground/30"}`}>
                {on && <Check className="w-3 h-3 text-primary-foreground" />}
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex items-center gap-2 pt-1">
        <Button size="sm" onClick={() => save.mutate({ data: draft })} disabled={save.isPending}>
          <Check className="w-3.5 h-3.5 mr-1" />Save
        </Button>
        <Button
          size="sm"
          variant="outline"
          disabled={!data?.url || test.isPending || save.isPending}
          onClick={() => test.mutate()}
        >
          <Send className="w-3.5 h-3.5 mr-1" />{test.isPending ? "Sending…" : "Send test"}
        </Button>
      </div>
      <p className="text-xs text-muted-foreground">
        Save before testing — the test goes to the saved URL. Alert notifications (temperature, stalls, boil and dry hop reminders) are set up separately under Brewing → Notifications.
      </p>
    </div>
  );
}
