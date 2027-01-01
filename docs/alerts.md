[FermentOS](../README.md) › [Documentation](README.md)

# Get alerts on your phone

FermentOS checks every active batch that has a sensor assigned every five
minutes and can message you when something needs attention. A batch with only
hand-entered readings is not monitored; boil alerts and dry hop reminders are
the kinds that need no sensor.

| Alert | Fires when |
|-------|-----------|
| Temperature out of range | A reading falls outside the batch's fermentation temperature range — or, while conditioning, its conditioning range if one is set |
| Fermentation stalled | Gravity has not moved for 24 hours while the batch is Fermenting — sent once per batch |
| Sensor offline | Your iSpindel has stopped reporting |
| Sensor battery low | The iSpindel battery drops below 20% |
| Boil additions | A boil timer is running and a hop addition, or flameout, is due |
| Dry hop reminders | A batch in Conditioning has reached a dry hop's day — repeats until you mark it added |
| Moved to Conditioning | Auto-advance has moved a finished batch on to Conditioning — sent once |

Boil additions are the exception to the five-minute check: each one is sent at
the moment it is due, and anything you have already ticked off on the checklist
is skipped. They have their own **Boil additions** checkbox, on by default.

Dry hop reminders don't stop by themselves. Once a dry hop's day arrives, a
**Dry Hops** card on the brew page shows it as due. You get a reminder straight
away, then again every 6 hours, until you click **Mark added** there; the
reminders stop within five minutes. Two dry hops on the same day share one
message. Moving the batch out of Conditioning also stops them. They have their
own **Dry hop reminders** checkbox (on by default), and a **Remind again every**
setting of their own, separate from the general one.

Moved to Conditioning is sent once, at the moment auto-advance moves a batch, and
has its own **Moved to Conditioning** checkbox (on by default). The batch still
moves with the checkbox off or with no delivery method set up; you just aren't
told.

Both delivery methods are **outbound** — FermentOS makes the request, nothing
connects in to it. That is what makes this work on an ordinary home network with
no certificates, no reverse proxy, and no VPN on your phone.

## Using ntfy (easiest)

[ntfy](https://ntfy.sh) is a free push-notification app. Nothing to sign up for.

1. Install **ntfy** from the App Store or Play Store
2. Pick a topic name nobody could guess — treat it like a password, because anyone who knows it can read your alerts. Something like `fermentos-a8f3k2q1` rather than `brewing`
3. In the app, subscribe to that topic
4. In FermentOS, go to **Settings → Brewing → Notifications**, set **Channel** to **ntfy**, and paste the same topic. If you run your own ntfy, change **Server** from the default `https://ntfy.sh`
5. Click **Save**, then **Send test**

Your phone should buzz within a second or two.

## Using a webhook

Set **Channel** to **Webhook** and paste a URL instead. FermentOS sends a JSON
POST, which works directly with Discord and Slack incoming webhooks, or with
n8n, Make, Node-RED, and anything else that accepts one. The payload shape is in
[Webhooks & alert payloads](webhooks.md).

The webhook URL and ntfy server must start with `http://` or `https://`, and
FermentOS won't send to a link-local address such as `169.254.x.x` (where
cloud servers keep their private metadata). `localhost` and addresses on your
own network are fine, so Home Assistant or ntfy on the same machine still
work. Redirects aren't followed: use the address the service gives you.

## Two things worth knowing

**Save before you test.** The test button sends using your *saved* settings, not
what is currently on screen. If you change the topic and hit Send test straight
away, you are testing the old one.

**Temperature alerts need a temperature range.** If neither the session nor its
recipe has a fermentation temperature range set, FermentOS has nothing to
compare a reading against, and temperature alerts will never fire. The other
alerts still work fine. Set the range on the session, or on the recipe so
future batches inherit it.

Conditioning has its own optional range. While a batch is in Conditioning,
temperature is checked against that instead, and if neither the session nor the
recipe has one, temperature alerts are off for that stage. The brew page's chart
lines follow the same rule and are labelled **Cond.** when they show the
conditioning range.

You can also tune how jumpy temperature alerts are with **Settings → Brewing →
Fermentation Temperature → Temperature Alert Threshold**. It is the number of consecutive
out-of-range readings needed before you get told, so opening the fermenter for a
minute does not wake you at 3am. **Re-notify at most every**, in the
Notifications panel, controls how often
a problem that is still ongoing nags you again. Temperature can have its own,
shorter interval — it is the one alert you can act on the moment you hear it, so
an hourly nudge is useful where an hourly battery warning would just be noise.

The stall alert is the exception: it is sent once per batch and never repeats,
and it stops being checked when you move the batch to Conditioning, where flat
gravity is exactly what you want.

## Send brew events to an automation tool

Alerts are for you. To let an automation tool react to your brews — log a batch
to a spreadsheet when it's packaged, or start a cold-crash routine when it moves
to Conditioning — use **Settings → System → Integrations → Webhooks** instead.
It has its own URL, separate from the alert channel, so it works whether your
alerts go to ntfy, Discord or nowhere.

1. Paste the URL your tool gives you (an n8n or Make webhook trigger, a
   Node-RED HTTP-in node, or your own script)
2. Choose the events: **Stage changes** (any move between stages, including
   auto-advance), **Batch packaged** (sent with the batch's gravities and ABV)
   and **Tap changes** (a batch put on a tap, or a tap emptied)
3. Turn on **Send brew events**, click **Save**, then **Send test**

Each event is one JSON POST; the fields are under
[Brew event webhooks](webhooks.md#brew-event-webhooks). The same address rules as the alert
webhook apply. A failed delivery is logged and not retried, and never holds up
saving the brew.
