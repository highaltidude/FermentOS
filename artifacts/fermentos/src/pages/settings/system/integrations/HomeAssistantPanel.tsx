import { useMemo, type ReactNode } from "react";
import { CheckCircle, Copy, Home } from "lucide-react";
import { useCopyToClipboard } from "../../useCopyToClipboard";
import { plainHttpOrigin } from "../../shared";

/**
 * A webhook id for Home Assistant, which treats it as the secret. randomUUID
 * only exists on HTTPS pages, and FermentOS is often opened over plain HTTP,
 * so this uses getRandomValues, which works on both.
 */
function newWebhookId(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  return `fermentos-taps-${Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("")}`;
}

type Copy = ReturnType<typeof useCopyToClipboard>;

function EndpointRow({ id, url, copier }: { id: string; url: string; copier: Copy }) {
  return (
    <div className="flex items-center gap-2 rounded-md border border-border bg-muted/30 px-3 py-2">
      <code className="text-[11px] font-mono flex-1 truncate text-foreground">{url}</code>
      <button
        onClick={() => copier.copy(id, url)}
        className="shrink-0 text-muted-foreground hover:text-foreground transition-colors"
        title="Copy URL"
      >
        {copier.copiedKey === id ? <CheckCircle className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
}

function CopyBlock({ id, title, text, copier, children }: {
  id: string;
  title: ReactNode;
  text: string;
  copier: Copy;
  children?: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">{title}</p>
        <button
          onClick={() => copier.copy(id, text)}
          className="flex items-center gap-1 text-[11px] text-muted-foreground hover:text-foreground transition-colors"
        >
          {copier.copiedKey === id ? <CheckCircle className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
          Copy
        </button>
      </div>
      {children}
      <pre className="text-[10px] font-mono leading-relaxed bg-muted/40 rounded-md border border-border px-3 py-2.5 overflow-x-auto whitespace-pre text-foreground/80">{text}</pre>
    </div>
  );
}

export function HomeAssistantPanel() {
  const copier = useCopyToClipboard();
  const webhookId = useMemo(newWebhookId, []);

  const endpointUrl = `${plainHttpOrigin()}/api/ha/status`;
  const tapsUrl = `${plainHttpOrigin()}/api/ha/taps`;
  const haWebhookUrl = `http://homeassistant.local:8123/api/webhook/${webhookId}`;

  // /api/ha/status returns an array of your configured sensor devices, not a
  // single "current brew" object — replace iSpindel001 below with the
  // deviceName shown for your device in the iSpindel Integration panel.
  // /api/ha/taps is one object; its tap list rides along as an attribute.
  const restSensorYaml = `rest:
  - resource: ${endpointUrl}
    scan_interval: 60
    sensor:
      - name: "FermentOS iSpindel001 Gravity"
        unique_id: fermentos_ispindel001_gravity
        value_template: >-
          {% set d = value_json | selectattr('deviceName','eq','iSpindel001') | first %}
          {{ d.latestReading.gravity if d and d.latestReading else '' }}
        state_class: measurement
      - name: "FermentOS iSpindel001 Temperature"
        unique_id: fermentos_ispindel001_temperature
        value_template: >-
          {% set d = value_json | selectattr('deviceName','eq','iSpindel001') | first %}
          {{ d.latestReading.temperature if d and d.latestReading else '' }}
        state_class: measurement
      - name: "FermentOS iSpindel001 Connection"
        unique_id: fermentos_ispindel001_connection
        value_template: >-
          {% set d = value_json | selectattr('deviceName','eq','iSpindel001') | first %}
          {{ d.connectionStatus if d else 'unknown' }}
      - name: "FermentOS iSpindel001 Assigned Brew"
        unique_id: fermentos_ispindel001_brew
        value_template: >-
          {% set d = value_json | selectattr('deviceName','eq','iSpindel001') | first %}
          {{ d.assignedBrewName if d and d.assignedBrewName else 'Unassigned' }}
      - name: "FermentOS iSpindel001 Fermentation Status"
        unique_id: fermentos_ispindel001_fermentation_status
        value_template: >-
          {% set d = value_json | selectattr('deviceName','eq','iSpindel001') | first %}
          {{ d.insights.fermentationStatus if d and d.insights else 'unknown' }}
  - resource: ${tapsUrl}
    scan_interval: 60
    sensor:
      - name: "FermentOS On Tap"
        unique_id: fermentos_on_tap
        value_template: "{{ value_json.onTap }}"
        json_attributes:
          - taps
          - total`;

  const lovelaceCardYaml = `type: markdown
title: 🍺 FermentOS
content: >-
  {% if states('sensor.fermentos_ispindel001_connection') != 'unknown' %}
  ## {{ states('sensor.fermentos_ispindel001_assigned_brew') }}

  **Connection:** {{ states('sensor.fermentos_ispindel001_connection') | title }}

  **Fermentation:** {{ states('sensor.fermentos_ispindel001_fermentation_status') | replace('_', ' ') | title }}

  {% if states('sensor.fermentos_ispindel001_gravity') != '' %}
  **Gravity:** {{ states('sensor.fermentos_ispindel001_gravity') }}
  {% endif %}

  {% if states('sensor.fermentos_ispindel001_temperature') != '' %}
  **Temp:** {{ states('sensor.fermentos_ispindel001_temperature') }}
  {% endif %}
  {% else %}
  *iSpindel001 hasn't reported yet.*
  {% endif %}`;

  const tapCardYaml = `type: markdown
title: 🍺 On Tap
content: >-
  {% set taps = state_attr('sensor.fermentos_on_tap', 'taps') or [] %}
  {% for t in taps %}
  **{{ t.label or 'Tap ' ~ t.position }}:** {% if t.beer %}{{ t.beer.name }}{% if t.beer.style %} · {{ t.beer.style }}{% endif %}{% if t.beer.abv is not none %} · {{ t.beer.abv }}% ABV{% endif %}{% if t.beer.ibu is not none %} · {{ t.beer.ibu | round(0) | int }} IBU{% endif %}{% else %}*empty*{% endif %}

  {% else %}
  *No taps set up yet.*
  {% endfor %}`;

  const automationYaml = `alias: "FermentOS: tap changed"
mode: queued
triggers:
  - trigger: webhook
    webhook_id: ${webhookId}
    allowed_methods: [POST]
    local_only: true
conditions:
  - condition: template
    value_template: "{{ trigger.json.event == 'tap_changed' }}"
actions:
  - action: homeassistant.update_entity
    target:
      entity_id: sensor.fermentos_on_tap
  - if:
      - condition: template
        value_template: "{{ trigger.json.action == 'tapped' }}"
    then:
      - action: persistent_notification.create
        data:
          title: "Now on tap"
          message: >-
            {{ trigger.json.tap.label or 'Tap ' ~ trigger.json.tap.position }}:
            {{ trigger.json.beer.name }}`;

  return (
    <div className="bg-card border border-card-border rounded-lg">
      <div className="px-4 py-3 border-b border-card-border flex items-center gap-2">
        <Home className="w-4 h-4 text-muted-foreground" />
        <div>
          <h2 className="text-sm font-semibold text-foreground">Home Assistant</h2>
          <p className="text-xs text-muted-foreground mt-0.5">REST sensor endpoints for HA dashboards and automations.</p>
        </div>
      </div>
      <div className="p-4 space-y-4">
        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Status Endpoint</p>
          <EndpointRow id="url" url={endpointUrl} copier={copier} />
          <p className="text-[11px] text-muted-foreground leading-snug">
            Always accessible — no Bearer token needed even when API auth is enabled.
            Returns a JSON array of your configured sensor devices, each with its latest reading, connection status, assigned brew, and fermentation insights (<code className="font-mono">[]</code> if no devices are registered yet).
          </p>
        </div>

        <div className="space-y-1.5">
          <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide">Taps Endpoint</p>
          <EndpointRow id="taps-url" url={tapsUrl} copier={copier} />
          <p className="text-[11px] text-muted-foreground leading-snug">
            Also open without a token. Lists every tap from On Tap with the beer on it (name, style, ABV, IBU, gravities, date tapped) or <code className="font-mono">null</code> when it's empty, plus how many are pouring.
          </p>
        </div>

        <CopyBlock
          id="sensor"
          title={<>REST Sensor Config <span className="normal-case font-normal">(configuration.yaml)</span></>}
          text={restSensorYaml}
          copier={copier}
        />

        <CopyBlock id="card" title="Lovelace Card" text={lovelaceCardYaml} copier={copier} />

        <CopyBlock id="tap-card" title="Tap List Card" text={tapCardYaml} copier={copier}>
          <p className="text-[11px] text-muted-foreground leading-snug">
            A markdown card listing each tap and what's on it, from the <code className="font-mono">FermentOS On Tap</code> sensor above.
          </p>
        </CopyBlock>

        <CopyBlock
          id="automation"
          title={<>Update On Tap Change <span className="normal-case font-normal">(optional automation)</span></>}
          text={automationYaml}
          copier={copier}
        >
          <p className="text-[11px] text-muted-foreground leading-snug">
            Without this, the tap list updates at the next poll (every minute). With it, Home Assistant refreshes the
            moment a keg goes on or comes off and shows a notification. Add it as a new automation (Edit in YAML), then
            on the <span className="font-medium">Webhooks</span> card above enter this address, with your Home Assistant's own
            address in place of <code className="font-mono">homeassistant.local</code>, switch it on and tick{" "}
            <span className="font-medium">Tap changes</span>:
          </p>
          <EndpointRow id="ha-webhook" url={haWebhookUrl} copier={copier} />
        </CopyBlock>
      </div>
    </div>
  );
}
