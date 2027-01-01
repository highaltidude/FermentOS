[FermentOS](../README.md) › [Documentation](README.md)

# Automate with Brew Flows

> **Experimental.** Brew Flows are new and are marked Experimental in the app. They switch real equipment, so watch your first batches closely and check that each relay does what you expect.

A Brew Flow switches your [Shelly relays](shelly.md) for you, either to hold a fermenter at a temperature or on a schedule, or alerts you when a temperature crosses a line. Open **Flows** in the sidebar (on a phone, tap the **Brew Flows** card on the Dashboard) and click **New flow**.

## Hold a fermenter at temperature

Choose **Fermentation temperature**, then:

- **Relay**: the Shelly switching your heat wrap or fridge.
- **Temperature from**: an iSpindel, or a Shelly's own probe. A probe updates every few seconds, while an iSpindel reports every 15 minutes or so, so a probe gives much tighter control.
- **Mode, Target and Swing**:
  - In **Heat** mode, the relay turns on once the temperature drops *Swing* below the target, and turns off again when it reaches the target.
  - **Cool** mirrors that above the target. It also keeps the relay off for at least 5 minutes between runs, to protect a fridge compressor. That pause also counts when the relay switched itself off (its Wi-Fi dropped, or it lost power), so it isn't turned straight back on when it reconnects.
- **Only while the sensor's brew is fermenting or conditioning**: lets the flow stand down by itself once you mark the batch Packaged.

Leave **Turn on now** ticked and click **Create flow**. The flow checks the temperature every 30 seconds. The card on the Flows page shows the current reading and whether the relay is on. Expand it to see each step and a log of every switch.

## Cold crash after conditioning

In **Fermentation temperature**, tick **Cold crash after conditioning starts** and set how many days into conditioning to start, and the crash temperature. The relay must switch a fridge, so the flow runs in **Cool** mode. The flow then:

- holds your target while the brew is **Fermenting**;
- keeps holding it for the first days of **Conditioning**;
- cools to the crash temperature once the brew has been conditioning that long, and (if ticked) notifies you as the crash starts.

Days count from when the brew that the temperature sensor is assigned to was moved to Conditioning, by you or by auto-advance. Moving a batch back to Fermenting stops the crash. When the brew isn't at one of those stages, or no brew is assigned to the sensor, the fridge stays off.

On the canvas, the same thing is built from **Days in stage** steps: "Conditioning for less than 3 days" leads to the holding thermostat, and "Conditioning for at least 3 days" leads to the crash thermostat. Thermostats on different branches may share one relay, so they can take turns. If two of them are ever reached at the same time, the flow switches the relay off and alerts you rather than guessing.

## Follow each brew's temperatures, and link flows to recipes

Tick **Use the brew's own temperatures** in **Fermentation temperature** and the flow aims for the ideal **fermentation** temperature while the brew on the sensor is fermenting, and its ideal **conditioning** temperature while it's conditioning: the brew's own values if you set them on the brew, otherwise its recipe's. On the canvas this is a thermostat's **Target** setting. If no brew is assigned to the sensor, or the temperature it should follow isn't set, the flow switches its relays off and alerts you.

To tie a flow to a recipe, open the recipe and use the **Brew Flows** card: **New** creates a fermentation flow that follows the brew's temperatures and is linked to the recipe; **Link an existing flow** links one you already have. In the editor, the flow's **Recipes** setting does the same. A linked flow runs only while a brew of one of its recipes is assigned to its temperature sensor. The rest of the time it **stands by**: its relays stay off and the Flows page says why, but it doesn't alert you, so a fermenter between batches is quiet. Link the same flow to every recipe you brew in that fermenter and it picks up each batch as you assign the sensor. Only temperature flows can be linked.

## Run a relay on a timer

Choose **Timed relay**, pick a relay, choose a time of day (and optionally which days) or every few hours, and set how many minutes it should run. **Run now** on the flow's card tests it straight away.

A schedule flow runs one at a time: if its next time comes round (or you press **Run now**) while a run is still waiting in a delay, that one is skipped and noted in its activity. Editing or turning off a flow stops its own run in progress, noted as stopped; changing any other flow or recipe doesn't touch it.

## Get alerted when a temperature goes too high or low

A flow doesn't have to switch anything. To be told when an ice bath warms up or a fridge stops cooling, choose **Temperature alert**. It needs only a sensor, not a relay. Then set:

- **Temperature from**: the probe or iSpindel to watch. With several probes on one Shelly, each has its own entry.
- **Alert when it goes** above or below a **Temperature**.
- **Re-arm margin**: once it has alerted, it won't alert again until the temperature has come back past the line by this much. A reading hovering right on the line then sends one alert, not one every 30 seconds.
- **Remind every**: how often to repeat the alert while the temperature stays past the line. Leave it blank to be told just once.

The alert goes to the channel you set up in [Get alerts on your phone](alerts.md), so set one up first; the dialog warns you if there isn't one. If the sensor stops reporting, you get a "can't read temperature" alert, and alerts pick up again once it's back. On the canvas, this is a **Temperature** trigger, a **Compare** step with a **Re-arm margin**, and a **Notify** step with **Remind every**. Both settings can be added to any temperature flow.

## Build or change a flow on the canvas

Click **Open** on a flow's card to see it as a diagram, or choose **Blank flow** under **New flow** to start from nothing. Steps run top to bottom:

- **Start with** a trigger. **Temperature** re-checks a sensor every 30 seconds; **Schedule** runs at set times. A flow has exactly one.
- **Only if** steps let the flow continue only while something is true: the temperature is above, below or between values (with an optional re-arm margin so a reading on the line doesn't flap), the time is inside a window (which may cross midnight, and goes by the **Timezone** under Settings → Brewing), the sensor's brew is at a given stage, or it has been at a stage for a number of days.
- **Control** holds a temperature with a thermostat. It must be the last step on its branch.
- **Then** steps act: switch a relay, send a notification (in temperature flows, optionally repeated as a reminder), or (in schedule flows) wait.

Click a step in the left-hand list to add it under the selected step, or drag it onto the canvas. To join two steps, drag from the dot at the bottom of one to the dot at the top of the next. A step can branch into several steps, but each step follows only one. Select a step to change its settings on the right; press **Delete** to remove a step or a line.

Save with **Save** or Ctrl+S. Leaving the editor with unsaved changes asks first. A flow that's turned off saves even when it's unfinished, and any problems are shown in red on the steps they concern. A flow that's on only saves once every step is valid. Steps that don't suit the trigger are greyed out: a schedule can't hold a temperature, and a temperature flow can't wait.

While the flow is on, a green dot marks each step that was reached on the last check, and the lines leading to them move. The temperature step shows the current reading and the thermostat shows whether its relay is on.

On a phone the diagram is read-only. You can still turn the flow on or off and see its activity there.

## What keeps it safe

FermentOS fails **off**. While a flow holds a relay on, it renews a short countdown on the Shelly every 30 seconds. If the countdown isn't renewed for 90 seconds, the Shelly switches itself off, whatever has happened to FermentOS, the Pi or the Wi-Fi. A timed run is counted down by the Shelly in the same way.

A flow also switches its relays off and sends you a notification when it can no longer tell what to do:
- the temperature reading goes stale (a probe unplugged, an iSpindel that has stopped reporting);
- a relay can't be reached;
- the flow hits an error;
- two branches that share a relay are reached at the same time.

If a step in a schedule run fails, such as a relay that can't be reached, the whole run stops there and you get a notification. Other branches don't carry on, even one partway through a wait, and the run's entry in the activity log lists what was done before it stopped. A relay already switched on for a set time is still switched off by the Shelly's own countdown.

A flow with no relays (a temperature alert) has nothing to switch off, so it tells you it can't read the temperature and pauses its alerts instead. It picks up again by itself once the problem clears. These alerts go to the channel you set up in [Get alerts on your phone](alerts.md); set one up if you rely on flows.

After FermentOS restarts, every relay a flow controls is switched off first, then the flows take over again.

A relay can belong to only one flow that's turned on, so two flows can never fight over it. While a flow controls a relay, the relay's manual buttons in Settings are replaced by a link to that flow. Turn the flow off to switch the relay by hand.
