[FermentOS](../README.md) › [Documentation](README.md)

# Show what's on tap

Kegerator Mode turns a tablet into a tap list for your kegerator.

![The On Tap page](screenshots/on-tap.jpg)
*The On Tap page: which batch is on each tap, and how the board looks*

1. Open **On Tap** in the sidebar (on a phone, the **On Tap** button at the top
   of the Brew Log) and **Add tap** once for each faucet, left to right. Give a
   tap a name if it helps, such as "Nitro".
2. Pick the batch on each tap. Only packaged batches are offered, kegged ones
   first. Putting a batch on a tap takes it off any other, and **Kicked** empties
   the tap when the keg runs dry. A batch on tap shows **On tap N** on its page.
3. On the tablet, open `http://<host-ip>:<port>/kegerator` and bookmark it or
   add it to the home screen. Tap **Full screen** (browsers that allow it), and
   tap the screen to bring back **Full screen** and **Exit**.

The board shows each tap's beer: a glass in the colour of the recipe's SRM, with bubbles rising through it, the
name and style, ABV (measured, or the recipe's target), IBU, original and final
gravity, its rating as stars (your overall score from **Rate this Batch**, out of
five), your tasting notes, the batch photo and the date it went on tap. Like the
tasting notes, the rating is visible to anyone who can open the board. Tall
screens stack the taps, wide screens line them up, and the text scales to the
tablet. It checks for changes every minute; if FermentOS can't be reached, the
last list stays up with an amber dot by the clock. The heading is your brewery
name from **Settings → Brewing**, if you set one.

Pick the board's look under **Kegerator Mode theme** on the On Tap page:
**Plain** (dark and simple), **English Pub** (wood panelling, bottle-green
boards framed in brass, serif lettering) or **Modern** (frosted glass, each
tap lit in its beer's colour). The tablet changes over at its next refresh.
For still glasses, turn off **Bubbles in the glasses** on the same page.

Turn on **Show what's brewing** on the same page to add a **Brewing now**
panel: beside the taps on a wide screen, below them on a tall one. It shows
up to three batches that are fermenting or conditioning, newest first, each
with its stage and day, its latest temperature and gravity, and the graph of
both over the batch, the same readings as the brew page's fermentation chart.
The stage's temperature range is shaded, and temperatures are in your
fermentation temperature unit. The panel is hidden when nothing is brewing.

- **No sign-in needed.** With [sign-in](security.md#sign-in-and-accounts) on, the tap list
  still opens without an account, so a shared tablet needs none. It shows only
  what's on tap (and, with Show what's brewing on, the name, stage and
  readings of what's brewing): no notes, scores or anything else from the
  app. Leaving the board goes back to the sign-in screen.
- **Keeping the screen on.** Over [HTTPS](https.md)
  the board keeps the tablet's screen awake by itself. Over plain HTTP, set the
  tablet's own screen timeout to never, or use its kiosk or guided-access mode.
- **In Home Assistant.** **Settings → System → Integrations → Home Assistant**
  adds a **FermentOS On Tap** sensor to the REST sensor block it writes (its
  state is how many taps are pouring, with the tap list as an attribute) and a
  **Tap List Card** for your dashboard. The sensor polls every minute. For an
  instant update and a "Now on tap" notification, add the panel's **Update On
  Tap Change** automation and point the [brew event webhook](alerts.md#send-brew-events-to-an-automation-tool)
  at the address it shows, with **Tap changes** ticked. The fields are under
  [What's on tap](home-assistant.md#whats-on-tap).
- **No bubbles in the glasses?** First check that **Bubbles in the glasses**
  is on, on the On Tap page. If it is, the device is asking for less motion,
  and the board leaves them out. Turn that setting off and reload the board:
  - **iPad / iPhone:** Settings → Accessibility → Motion → Reduce Motion
  - **Android:** Settings → Accessibility → Remove animations (the name
    varies by maker)
  - **Windows:** Settings → Accessibility → Visual effects → Animation
    effects. Firefox follows this setting; Chrome and Edge may not, so the
    bubbles can show in one browser and not another on the same PC.
  - **macOS:** System Settings → Accessibility → Display → Reduce motion
