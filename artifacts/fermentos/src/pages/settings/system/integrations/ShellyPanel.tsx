import { useState, type ReactNode } from "react";
import { Plus, Trash2, Loader2, Power, ShieldCheck, Pencil, Check, X, XCircle, CheckCircle, AlertTriangle, ToggleRight, Timer, Thermometer } from "lucide-react";
import {
  useListOutputDevices,
  getListOutputDevicesQueryKey,
  useCreateOutputDevice,
  useProbeOutputDevice,
  useUpdateOutputDevice,
  useDeleteOutputDevice,
  useSetOutputDeviceRelay,
  useApplyOutputDeviceSafeDefaults,
  useListSensorDevices,
  getListSensorDevicesQueryKey,
  useAssignSensorDevice,
  useUnassignSensorDevice,
  useUpdateSensorDevice,
  useListBrewSessions,
  type OutputDevice,
  type ProbeOutputDeviceResult,
  type OutputDeviceProbe,
  type SensorDeviceWithStatus,
} from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useFermentTempUnit } from "@/hooks/useFermentTempUnit";
import { getErrorMessage } from "@/lib/utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const emptyForm = { name: "", host: "", username: "", password: "", channel: "0" };

function formatTemp(tempC: number, unit: "C" | "F"): string {
  return unit === "F" ? `${(tempC * 9 / 5 + 32).toFixed(1)}°F` : `${tempC.toFixed(1)}°C`;
}

/** "8 s ago", "3 min ago", "2 h ago", "4 d ago". */
function formatAgo(iso: string): string {
  const sec = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 1000));
  if (sec < 60) return `${sec} s ago`;
  if (sec < 3600) return `${Math.floor(sec / 60)} min ago`;
  if (sec < 86_400) return `${Math.floor(sec / 3600)} h ago`;
  return `${Math.floor(sec / 86_400)} d ago`;
}

/** "45 min", "3 h 12 min", "6 d 4 h". */
function formatUptime(sec: number): string {
  const d = Math.floor(sec / 86_400);
  const h = Math.floor((sec % 86_400) / 3600);
  const m = Math.floor((sec % 3600) / 60);
  if (d > 0) return `${d} d ${h} h`;
  if (h > 0) return `${h} h ${m} min`;
  return `${m} min`;
}

const PILL_MODES: Record<string, string> = {
  onewire: "OneWire probe mode",
  ssr: "SSR relay mode",
  dht22: "DHT22 mode",
  analog_in: "analog input mode",
  digital_io: "digital I/O mode",
};

/** What the probe found, as one sentence for the add dialog. */
function describeProbe(p: ProbeOutputDeviceResult, unit: "C" | "F"): string {
  const what = p.isPill
    ? `The Pill${p.pillMode ? ` (${PILL_MODES[p.pillMode] ?? `${p.pillMode} mode`})` : ""}`
    : `a ${p.model}`;
  const parts = [`Found ${what} at ${p.host}.`];
  if (p.relayChannels > 1) parts.push(`It has ${p.relayChannels} relay channels; pick one below and add each separately.`);
  else if (p.hasRelay) parts.push(`Relay is ${p.ison ? "on" : "off"}.`);
  if (p.tempC != null) parts.push(`Probe reads ${formatTemp(p.tempC, unit)}.`);
  else if (p.hasRelay) parts.push("No temperature probe fitted.");
  if (!p.hasRelay && p.tempC == null) {
    parts.push(p.isPill
      ? "It has no relay and no probe reading yet. For a temperature probe, set it to OneWire mode in the Shelly app and plug in a DS18B20; for a relay, use SSR mode."
      : "It has no relay on this channel and no probe reading.");
  } else if (!p.hasRelay) {
    parts.push("No relay, so it will be added as a temperature probe only.");
  }
  return parts.join(" ");
}

/** One probe on a device with several: its name, reading, whether it's in control, and its brew. */
function ProbeRow({ probe, index, sensor, unit, brewPicker, controlBusy, onControl, onRename }: {
  probe: OutputDeviceProbe;
  index: number;
  sensor: SensorDeviceWithStatus | undefined;
  unit: "C" | "F";
  brewPicker: (sensor: SensorDeviceWithStatus, what: string) => ReactNode;
  controlBusy: boolean;
  onControl: () => void;
  onRename: (sensorId: number, name: string) => void;
}) {
  const [editing, setEditing] = useState(false);
  const [name, setName] = useState("");
  const label = sensor?.device.deviceName ?? `Probe ${index + 1}`;
  return (
    <li className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
      <Thermometer className="w-3 h-3 text-muted-foreground shrink-0" />
      {editing && sensor ? (
        <form
          className="flex items-center gap-1"
          onSubmit={(e) => { e.preventDefault(); if (name.trim()) { onRename(sensor.device.id, name.trim()); setEditing(false); } }}
        >
          <Input value={name} onChange={(e) => setName(e.target.value)} className="h-6 w-36 text-xs" autoFocus aria-label="Probe name" />
          <Button type="submit" size="sm" variant="ghost" className="h-6 px-1.5"><Check className="w-3 h-3" /></Button>
          <Button type="button" size="sm" variant="ghost" className="h-6 px-1.5" onClick={() => setEditing(false)}><X className="w-3 h-3" /></Button>
        </form>
      ) : (
        <span className="group flex items-center gap-1">
          <span className="font-medium text-foreground">{label}</span>
          {sensor && (
            <button
              type="button"
              className="sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
              onClick={() => { setName(sensor.device.deviceName); setEditing(true); }}
              title="Rename probe, e.g. Wort or Ambient"
            >
              <Pencil className="w-3 h-3" />
            </button>
          )}
        </span>
      )}
      <span className="tabular-nums text-foreground">{probe.tempC != null ? formatTemp(probe.tempC, unit) : <span className="text-muted-foreground">no reading</span>}</span>
      {probe.isControl ? (
        <Badge variant="muted" title="Flows and brew temperature control read this probe">Controls flows</Badge>
      ) : (
        <button
          type="button"
          className="text-primary underline underline-offset-2 disabled:opacity-50"
          disabled={controlBusy}
          onClick={onControl}
          title="Make flows and brew temperature control read this probe instead"
        >
          Use for control
        </button>
      )}
      {sensor && brewPicker(sensor, "Probe")}
    </li>
  );
}

export function ShellyPanel() {
  const { toast } = useToast();
  const qc = useQueryClient();
  const unit = useFermentTempUnit();
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [probe, setProbe] = useState<ProbeOutputDeviceResult | null>(null);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editName, setEditName] = useState("");
  const [timedMinutes, setTimedMinutes] = useState<Record<number, string>>({});

  // Relay state changes on the device too (its button, its own timer), so keep the list fresh.
  const { data: devices = [] } = useListOutputDevices({ query: { refetchInterval: 10_000, queryKey: getListOutputDevicesQueryKey() } });
  // A probe becomes a sensor the first time it reads, so pick that up without a reload.
  const { data: sensors = [] } = useListSensorDevices({ query: { refetchInterval: 30_000, queryKey: getListSensorDevicesQueryKey() } });
  const { data: brewSessions = [] } = useListBrewSessions();
  const activeSessions = brewSessions.filter((s) => ["brew_day", "fermenting", "conditioning"].includes(s.status));

  const invalidate = () => qc.invalidateQueries({ queryKey: getListOutputDevicesQueryKey() });
  const onError = (title: string) => (err: unknown) =>
    toast({ title, description: getErrorMessage(err), variant: "destructive" });

  const closeAdd = () => { setShowAdd(false); setForm(emptyForm); setProbe(null); };

  const probeDevice = useProbeOutputDevice({
    mutation: { onSuccess: (r) => setProbe(r), onError: onError("Probe failed") },
  });
  const createDevice = useCreateOutputDevice({
    mutation: {
      onSuccess: () => { invalidate(); closeAdd(); toast({ title: "Device added" }); },
      onError: onError("Could not add device"),
    },
  });
  const updateDevice = useUpdateOutputDevice({
    mutation: { onSuccess: () => { invalidate(); setEditingId(null); }, onError: onError("Could not update device") },
  });
  const deleteDevice = useDeleteOutputDevice({
    mutation: {
      onSuccess: () => { invalidate(); toast({ title: "Device removed" }); },
      onError: (err, { id, params }) => {
        // The relay couldn't be switched off first; only the brewer can say whether it's safe to go on.
        if ((err as { status?: number }).status === 502 && !params?.force) {
          if (confirm(`${getErrorMessage(err)}.\n\nRemove it anyway? Check the relay is off yourself.`)) {
            deleteDevice.mutate({ id, params: { force: true } });
          }
          return;
        }
        onError("Could not remove device")(err);
      },
    },
  });
  const setRelay = useSetOutputDeviceRelay({
    mutation: {
      onSuccess: (_, { data }) => {
        invalidate();
        if (data.durationSec) toast({ title: `On for ${Math.round(data.durationSec / 60)} min`, description: "The Shelly switches it off by itself when the time is up." });
      },
      onError: onError("Relay did not switch"),
    },
  });
  const safeDefaults = useApplyOutputDeviceSafeDefaults({
    mutation: {
      onSuccess: () => toast({ title: "Safe default applied", description: "The relay will now come back off after a power cut." }),
      onError: onError("Could not apply safe default"),
    },
  });
  const sensorMutation = { mutation: { onSuccess: () => qc.invalidateQueries({ queryKey: getListSensorDevicesQueryKey() }) } };
  const assignSensor = useAssignSensorDevice(sensorMutation);
  const unassignSensor = useUnassignSensorDevice(sensorMutation);
  const renameSensor = useUpdateSensorDevice({
    mutation: { ...sensorMutation.mutation, onError: onError("Could not rename probe") },
  });

  /** The brew a probe logs to, with a way to take it off; or a picker to put it on one. */
  const brewPicker = (sensor: SensorDeviceWithStatus, what: string) =>
    sensor.assignedBrewSessionId ? (
      <span className="flex items-center gap-1.5">
        <span className="text-xs text-green-600 dark:text-green-400 font-medium">
          {what} → {sensor.assignedBrewName ?? "Active brew"}{sensor.assignedRole === "reference" ? " (reference)" : ""}
        </span>
        <button
          type="button"
          onClick={() => unassignSensor.mutate({ id: sensor.device.id })}
          className="text-muted-foreground hover:text-destructive transition-colors"
          title={`Unassign ${what.toLowerCase()}`}
        >
          <XCircle className="w-3.5 h-3.5" />
        </button>
      </span>
    ) : (
      <select
        className="text-xs bg-background border border-border rounded px-2 py-1 text-foreground max-w-[220px]"
        value=""
        onChange={(e) => {
          if (e.target.value) assignSensor.mutate({ id: sensor.device.id, data: { brewSessionId: Number(e.target.value) } });
        }}
      >
        <option value="">Log {what.toLowerCase()} to brew…</option>
        {activeSessions.map((s) => (
          <option key={s.id} value={s.id}>{s.recipeName}</option>
        ))}
      </select>
    );

  const credentials = { username: form.username || null, password: form.password || null };

  return (
    <div className="bg-card border border-card-border rounded-lg">
      <div className="px-4 py-3 border-b border-card-border flex items-center gap-2">
        <ToggleRight className="w-4 h-4 text-muted-foreground" />
        <div>
          <h2 className="text-sm font-semibold text-foreground">Shelly Devices</h2>
          <p className="text-xs text-muted-foreground mt-0.5">
            Switch a heat wrap, fridge or pump with a Shelly relay on your network (Shelly 1, Plus, Pro, Gen3, Gen4), and read a
            DS18B20 temperature probe, from a Shelly add-on or The Pill by Shelly.
          </p>
        </div>
      </div>

      <div className="p-4 space-y-3">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-muted-foreground">Devices</p>
          <Button type="button" size="sm" variant="outline" onClick={() => setShowAdd(true)}>
            <Plus className="w-3.5 h-3.5 mr-1" />Add device
          </Button>
        </div>

        {devices.length === 0 && (
          <p className="text-xs text-muted-foreground py-2">No devices yet. Add one by its IP address — you'll find it in the Shelly app or your router's device list.</p>
        )}

        <div className="space-y-2">
          {devices.map((d: OutputDevice) => {
            const sensor = sensors.find((s) => s.device.id === d.probeSensorDeviceId);
            const busy = setRelay.isPending && setRelay.variables?.id === d.id;
            // A flow owns this relay; switching by hand would be undone on its next tick.
            const locked = d.controlledBy != null;
            const minutes = timedMinutes[d.id] ?? "15";
            return (
              <div key={d.id} className="bg-muted/30 rounded-lg p-3 border border-border">
                <div className="flex items-start gap-2">
                  <div className="flex-1 min-w-0">
                    {editingId === d.id ? (
                      <form
                        className="flex items-center gap-1.5"
                        onSubmit={(e) => { e.preventDefault(); if (editName.trim()) updateDevice.mutate({ id: d.id, data: { name: editName } }); }}
                      >
                        <Input value={editName} onChange={(e) => setEditName(e.target.value)} className="h-7 text-sm" autoFocus />
                        <Button type="submit" size="sm" variant="ghost" className="h-7 px-2"><Check className="w-3.5 h-3.5" /></Button>
                        <Button type="button" size="sm" variant="ghost" className="h-7 px-2" onClick={() => setEditingId(null)}><X className="w-3.5 h-3.5" /></Button>
                      </form>
                    ) : (
                      <div className="group flex items-center gap-2">
                        <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${d.state.reachable ? "bg-green-500" : "bg-destructive"}`} />
                        <span className="text-sm font-medium text-foreground">{d.name}</span>
                        <span className="text-xs text-muted-foreground font-mono">· {d.host}{d.channel > 0 ? ` ch ${d.channel}` : ""}</span>
                        {d.model && <span className="text-xs text-muted-foreground">· {d.model}</span>}
                        <button
                          type="button"
                          className="sm:opacity-0 sm:group-hover:opacity-100 focus-visible:opacity-100 transition-opacity text-muted-foreground hover:text-foreground"
                          onClick={() => { setEditingId(d.id); setEditName(d.name); }}
                          title="Rename device"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>
                      </div>
                    )}

                    {/* Live status: what it's doing, what it reads, and how fresh that is. */}
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-2">
                      {!d.state.reachable ? (
                        <Badge variant="destructive"><AlertTriangle className="w-3 h-3" />Unreachable</Badge>
                      ) : d.state.hasRelay ? (
                        <Badge variant={d.state.ison ? "success" : "muted"}><Power className="w-3 h-3" />{d.state.ison ? "On" : "Off"}</Badge>
                      ) : (
                        <Badge variant="muted"><Thermometer className="w-3 h-3" />Probe only</Badge>
                      )}
                      {d.state.tempC != null && (
                        <span className={`text-lg font-semibold tabular-nums leading-none ${d.state.reachable ? "text-foreground" : "text-muted-foreground"}`}>
                          {formatTemp(d.state.tempC, unit)}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-0.5 mt-1 text-xs text-muted-foreground">
                      {!d.state.reachable && d.state.lastError && <span className="text-destructive">{d.state.lastError}</span>}
                      {d.state.pillMode && <span>{PILL_MODES[d.state.pillMode] ?? `${d.state.pillMode} mode`}</span>}
                      {d.state.updatedAt && <span title={new Date(d.state.updatedAt).toLocaleString()}>{d.state.reachable ? "Updated" : "Last seen"} {formatAgo(d.state.updatedAt)}</span>}
                      {d.state.reachable && d.state.uptimeSec != null && <span>Up {formatUptime(d.state.uptimeSec)}</span>}
                      {d.state.rssi != null && <span>📶 {d.state.rssi} dBm</span>}
                    </div>
                    {d.state.probeHint && (
                      <p className="text-xs text-amber-700 dark:text-amber-400 mt-1 flex items-start gap-1">
                        <AlertTriangle className="w-3 h-3 shrink-0 mt-px" />{d.state.probeHint}
                      </p>
                    )}

                    {/* Manual control */}
                    {!d.state.hasRelay ? null : locked ? (
                      <p className="text-xs text-muted-foreground mt-2">
                        Controlled by the flow{" "}
                        <Link href="/flows" className="text-primary underline underline-offset-2">{d.controlledBy!.name}</Link>
                        . Turn the flow off to switch it by hand.
                      </p>
                    ) : (
                    <div className="flex flex-wrap items-center gap-2 mt-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={d.state.ison ? "default" : "outline"}
                        className="h-7"
                        disabled={!d.state.reachable || busy}
                        onClick={() => setRelay.mutate({ id: d.id, data: { on: !d.state.ison } })}
                      >
                        {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Power className="w-3.5 h-3.5" />}
                        {d.state.ison ? "Turn off" : "Turn on"}
                      </Button>
                      {/* Reads as a sentence: "or run for [15] min [Start timer]". */}
                      <form
                        className="flex items-center gap-1.5 text-xs text-muted-foreground"
                        onSubmit={(e) => {
                          e.preventDefault();
                          const m = Number(minutes);
                          if (m > 0) setRelay.mutate({ id: d.id, data: { on: true, durationSec: Math.round(m * 60) } });
                        }}
                      >
                        <label htmlFor={`relay-minutes-${d.id}`} className="whitespace-nowrap">or run for</label>
                        <Input
                          id={`relay-minutes-${d.id}`}
                          type="number"
                          min={1}
                          max={1440}
                          value={minutes}
                          onChange={(e) => setTimedMinutes((t) => ({ ...t, [d.id]: e.target.value }))}
                          className="h-7 w-16 text-xs"
                        />
                        <span>min</span>
                        <Button
                          type="submit"
                          size="sm"
                          variant="outline"
                          className="h-7"
                          disabled={!d.state.reachable || busy || !(Number(minutes) > 0)}
                          title={`Turn the relay on now; the Shelly switches it off again after ${Number(minutes) > 0 ? minutes : "that many"} minute${Number(minutes) === 1 ? "" : "s"}`}
                        >
                          <Timer className="w-3.5 h-3.5" />Start timer
                        </Button>
                      </form>
                    </div>
                    )}

                    {/* Each probe is a sensor device, so it can feed a brew's chart and alerts. */}
                    {/* A list once there is a choice to make: several probes, or a control probe gone missing. */}
                    {d.state.probes.length > 1 || (d.state.probes.length === 1 && !d.state.probes[0]!.isControl) ? (
                      <ul className="mt-2 space-y-1.5">
                        {d.state.probes.map((p, i) => (
                          <ProbeRow
                            key={p.id}
                            probe={p}
                            index={i}
                            sensor={sensors.find((s) => s.device.id === p.sensorDeviceId)}
                            unit={unit}
                            brewPicker={brewPicker}
                            controlBusy={updateDevice.isPending}
                            onControl={() => updateDevice.mutate({ id: d.id, data: { controlProbeId: p.id } })}
                            onRename={(sensorId, deviceName) => renameSensor.mutate({ id: sensorId, data: { deviceName } })}
                          />
                        ))}
                      </ul>
                    ) : sensor && (
                      <div className="flex items-center gap-2 mt-2">{brewPicker(sensor, "Probe")}</div>
                    )}
                  </div>

                  <div className="flex items-center gap-1 shrink-0 mt-0.5">
                    {d.state.hasRelay && (
                      <button
                        type="button"
                        onClick={() => safeDefaults.mutate({ id: d.id })}
                        disabled={!d.state.reachable}
                        className="text-muted-foreground hover:text-foreground transition-colors disabled:opacity-40"
                        title="Make the relay come back off after a power cut"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        const msg = d.state.hasRelay ? `Remove "${d.name}"? The relay will be switched off.` : `Remove "${d.name}"?`;
                        if (confirm(msg)) deleteDevice.mutate({ id: d.id });
                      }}
                      className="text-muted-foreground hover:text-destructive transition-colors"
                      title="Remove device"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <Dialog open={showAdd} onOpenChange={(open) => { if (!open) closeAdd(); }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Add a Shelly device</DialogTitle>
          </DialogHeader>
          <form
            className="space-y-3"
            onSubmit={(e) => {
              e.preventDefault();
              if (probe?.ok) {
                const fallbackName = probe.isPill ? "The Pill" : probe.model || "Shelly relay";
                createDevice.mutate({
                  data: { name: form.name || fallbackName, host: probe.host, channel: Number(form.channel) || 0, ...credentials },
                });
              } else {
                probeDevice.mutate({ data: { host: form.host, ...credentials } });
              }
            }}
          >
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">IP address or hostname</label>
              <Input
                value={form.host}
                onChange={(e) => { setForm((f) => ({ ...f, host: e.target.value })); setProbe(null); }}
                placeholder="192.168.1.40"
                className="text-sm"
                required
                autoFocus
              />
            </div>
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Name</label>
              <Input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Fermenter heat wrap" className="text-sm" />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Username <span className="font-normal">(if login is restricted)</span></label>
                {/* Gen2+ devices, The Pill included, always use "admin". */}
                <Input
                  value={form.username}
                  onChange={(e) => { setForm((f) => ({ ...f, username: e.target.value })); setProbe(null); }}
                  placeholder={probe?.generation != null && probe.generation >= 2 ? "admin" : undefined}
                  disabled={probe?.generation != null && probe.generation >= 2}
                  className="text-sm"
                  autoComplete="off"
                />
              </div>
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Password</label>
                <Input type="password" value={form.password} onChange={(e) => { setForm((f) => ({ ...f, password: e.target.value })); setProbe(null); }} className="text-sm" autoComplete="new-password" />
              </div>
            </div>

            {probe?.ok && probe.relayChannels > 1 && (
              <div>
                <label className="text-xs text-muted-foreground mb-1 block">Relay channel</label>
                <select
                  className="w-full text-sm bg-background border border-border rounded-md px-2 h-9 text-foreground"
                  value={form.channel}
                  onChange={(e) => setForm((f) => ({ ...f, channel: e.target.value }))}
                >
                  {Array.from({ length: probe.relayChannels }, (_, i) => <option key={i} value={i}>Channel {i}</option>)}
                </select>
              </div>
            )}

            {probe && (
              probe.ok ? (
                <p className="text-xs text-green-600 dark:text-green-400 flex items-start gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 shrink-0 mt-px" />
                  <span>{describeProbe(probe, unit)}</span>
                </p>
              ) : (
                <p className="text-xs text-destructive flex items-start gap-1.5">
                  <XCircle className="w-3.5 h-3.5 shrink-0 mt-px" />
                  <span>{probe.error}</span>
                </p>
              )
            )}

            <DialogFooter>
              <Button type="button" variant="ghost" size="sm" onClick={closeAdd}>Cancel</Button>
              <Button type="submit" size="sm" disabled={probeDevice.isPending || createDevice.isPending}>
                {(probeDevice.isPending || createDevice.isPending) && <Loader2 className="w-3.5 h-3.5 mr-1 animate-spin" />}
                {probe?.ok ? "Add device" : "Check device"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
