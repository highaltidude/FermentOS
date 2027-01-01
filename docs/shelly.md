[FermentOS](../README.md) › [Documentation](README.md)

# Connect a Shelly relay

A [Shelly 1](https://www.shelly.com/) (model SHSW-1) is a small Wi-Fi relay that can switch a heat wrap, a fermentation fridge or a pump. FermentOS talks to it directly over your home network using its local HTTP API — no Shelly cloud account needed. If you fit the Shelly temperature add-on with a DS18B20 probe, FermentOS reads that too.

Newer Shelly relays (Plus, Pro, Gen3 and Gen4) work the same way; FermentOS detects which kind you have when you add it. So does [The Pill by Shelly](https://www.shelly.com/products/the-pill-by-shelly) — see [Using The Pill](#using-the-pill) below.

> **Safety first.** A Shelly 1 switches mains voltage. Have it wired by someone qualified, inside a proper enclosure, and keep the device's own fuse or breaker in place. FermentOS adds software safeguards; it is not a substitute for a thermal cut-out on a heater.

## 1. Put the Shelly on your network

Set the Shelly up with the Shelly app or its own hotspot (`http://192.168.33.1`) so it joins your Wi-Fi, then find its IP address in the app or your router's device list. Giving it a fixed (reserved) IP address in your router saves you updating FermentOS if it changes.

## 2. Add it to FermentOS

Go to **Settings → System → Integrations → Shelly Devices** and click **Add device**. Enter its IP address and click **Check device** — FermentOS confirms it found a Shelly, whether the relay is on, and whether a probe is fitted. If the device has more than one relay channel, pick the channel (add each channel as its own device). Give it a name and click **Add device**. Use the device's own IP address or hostname with no port: a Shelly answers on port 80, and FermentOS won't talk to any other port, to its own machine (`localhost`, `127.0.0.1`) or to link-local addresses.

If you turned on *Restricted Login* in the Shelly's settings, enter the same username and password. On Plus, Pro, Gen3, Gen4 and The Pill the username is always `admin`, so only the password is needed. Credentials are stored on your FermentOS server and never sent back to the browser.

## 3. Make it fail safe

Click the shield icon next to the relay. This sets the Shelly to come back **off** after a power cut, instead of restoring whatever state it was in.

## 4. Switch it

Use **Turn on / Turn off**, or set **or run for … min** and click **Start timer** to turn it on for a fixed time. Timed runs are counted down by the Shelly itself, so the relay still switches off on time even if FermentOS restarts or the network drops.

The list refreshes every ten seconds. Each device shows whether it's **On**, **Off**, **Probe only** or **Unreachable**, its probe temperature (with a row per probe if it has more than one; see [More than one probe](#more-than-one-probe)), how long ago it last answered, how long it has been up, its Wi-Fi signal and, for The Pill, its mode. **Unreachable** means FermentOS couldn't reach the device on its last three tries — check it is powered and on Wi-Fi, and that its IP address hasn't changed.

## 5. Log the probe to a brew *(optional)*

Once FermentOS sees a probe reading, a **Log probe to brew…** dropdown appears under the relay. Pick an active brew and the probe's temperature is added to that brew's fermentation chart every five minutes, labelled *Shelly probe*, and counts towards its temperature alerts — the same as an iSpindel would.

## 6. Control a brew's temperature

Open the brew and find the **Temperature control** card (shown while it's on brew day, fermenting or conditioning). Pick the **Probe** (The Pill, a Shelly add-on probe or an iSpindel), a relay to **Heat with**, a relay to **Cool with**, or both, and how far the temperature may drift either side of the target. Click **Turn on temperature control**.

FermentOS puts the probe on the brew and holds the brew at its ideal **fermentation** temperature while it's fermenting, then its ideal **conditioning** temperature while it's conditioning: the brew's own values, otherwise its recipe's. The heater comes on once the temperature is the drift below the target and the cooler once it's the drift above it; both stop at the target, so they never run together. A cooler waits at least five minutes between runs to spare the compressor.

The card then shows the current temperature, the target and what each relay is doing, and lets you pause or remove the control. Behind the scenes it is a [Brew Flow](brew-flows.md) linked to the brew's recipe, so you can also open it in **Flows**, and it fails safe the same way: if the probe stops reporting or the brew has no ideal temperature, the relays switch off and you're alerted.

Below it, the **Heating & cooling** chart shows how long the relays ran for this brew, as stacked bars of heating and cooling minutes. Choose **Day** for one bar per day across the brew, or **Hour** for one day hour by hour (use the arrows to step between days). Hover a bar for the minutes and the share of that hour or day the relay was on. A relay counts towards a brew while a temperature flow following one of the brew's sensors has it on, including the time until the Shelly's own countdown switches it off if FermentOS stops. Run time is recorded from version 1.15 on, so earlier brews have no chart. A finished brew keeps its chart.

## Using The Pill

The Pill by Shelly is a tiny USB-powered Shelly that does one job at a time, chosen by its **mode**. Set the mode in the Shelly app; FermentOS shows the mode it finds but never changes it.

- **OneWire mode — a temperature probe.** Plug a Shelly DS18B20 probe into its 3.5 mm jack, tape the probe to the fermenter (or drop it in a thermowell), and add The Pill as above. It has no relay, so it shows as *Probe only*: log it to a brew like any probe, use it for a brew's [Temperature control](#6-control-a-brews-temperature), or pick it under **Temperature from** in a Brew Flow to drive a separate relay. A probe that updates every ten seconds gives much tighter control than an iSpindel.
- **SSR mode — two relays.** With the solid-state relay add-on, The Pill has two relay channels. Add it once per channel you use, choosing **Channel 0** or **Channel 1**. Each channel then works exactly like any other Shelly relay, including timed runs, fail-safe defaults and Brew Flows.

If you switch a Pill to a different mode later, FermentOS notices on its next poll. A Pill that was a flow's relay and is now a probe makes that flow fail off until you pick another relay.

With the five-probe splitter each probe is its own sensor; see [More than one probe](#more-than-one-probe).

If a Pill in OneWire mode shows *No DS18B20 found*, check the probe is pushed fully into the jack and shows up in the Shelly app. The DHT22, analog and digital I/O modes are detected but give FermentOS nothing to use.

## More than one probe

The Pill (with the five-probe splitter) and the Shelly temperature add-on can each read several DS18B20 probes. FermentOS registers every probe as its own sensor the first time it reads, named *&lt;device&gt; probe*, *&lt;device&gt; probe 2* and so on, and logs each one every five minutes. Hover a probe and click the pencil to give it a clearer name, such as *Wort* or *Ambient*. That name sticks if you rename the device later.

Each probe has its own **Log probe to brew…** dropdown, its own history, and its own entry in the Home Assistant feed.

You can put several probes on one brew, say one in the wort and one in an ice bath. Once a brew has more than one sensor, its page shows a **Sensors on this brew** card where each sensor is either:
- **Fermenter**: the beer's temperature. Its readings make up the fermentation chart, readings list, temperature alerts and fermentation insights. A newly assigned sensor starts as a fermenter.
- **Reference**: anything else, such as an ice bath, the room or the chamber. It gets its own chart on the brew page, titled with the probe's name, and is kept out of the fermentation data and alerts. Switching a sensor to Reference also moves its earlier readings off the fermentation chart, while its own history stays on its chart. To be alerted when a reference probe gets too warm, use a [Temperature alert](brew-flows.md#get-alerted-when-a-temperature-goes-too-high-or-low) flow.

With two fermenter sensors on one brew, such as an iSpindel in the beer and a Shelly probe in a thermowell, both send a temperature, and by default the chart's temperature line and the temperature alerts use whichever reported last. To go by one of them, pick it under **Temperature from** on the same card. Its temperature alone is then drawn on the chart, shown on the telemetry card and checked for temperature alerts. Gravity still comes from any sensor that measures it, hand-entered readings still show, and the readings list keeps every row. The choice applies to earlier readings too, and goes back to **Every fermenter sensor** if that sensor is taken off the brew or switched to Reference.

The settings page marks a reference probe's brew with *(reference)*. Sensor temperatures everywhere follow your temperature unit setting, whatever unit the device reports in.

One probe is marked **Controls flows**. That's the probe the brew's [Temperature control](#6-control-a-brews-temperature) and any flow set to the device itself reads. At first it's the lowest-numbered probe; click **Use for control** on another to switch. The new probe takes over the old one's brew. A Brew Flow can also read one particular probe: each probe has its own entry under **Temperature from**, and the brew's Temperature control card shows the device's other probes next to the controlling reading.

If the probe in control is unplugged, FermentOS doesn't fall back to another probe, which could be measuring the room. Flows reading it switch their relays off and alert you, and the device shows a warning until you plug the probe back in or choose another.

## Try it without hardware (development)

`scripts/shelly-sim.ts` is a stand-in Shelly 1 for testing. Run it with `node scripts/shelly-sim.ts` (Node 24 or later), start the API with `SHELLY_ALLOW_ANY_HOST=true` (the dev Docker stack sets it already) so FermentOS accepts a port other than 80 on its own machine, add `localhost:8081` as the relay address, and set the fake probe's temperature with `curl 'localhost:8081/sim?temp=21.5'`.

With `GEN=2` it stands in for The Pill instead: `GEN=2 PILL_MODE=onewire node scripts/shelly-sim.ts` for a probe, or `GEN=2 PILL_MODE=ssr SHELLY_PASS=secret node scripts/shelly-sim.ts` for two relay channels behind a password (username `admin`).

Add `PROBES=2` or `PROBES=3` for more DS18B20s (add-on slots 1 and 2 on the Shelly 1, `temperature:201` and `:202` on The Pill). Drive them with `temp2=`, `probe2=off` and so on.
