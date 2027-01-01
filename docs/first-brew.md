[FermentOS](../README.md) › [Documentation](README.md)

# Your first brew

Once FermentOS is running, this is the shortest path to a batch you can watch
ferment. It takes about ten minutes.

**1. Add a beer style**

Go to **Settings → Brewing → Beer Styles** and add the styles you actually
brew. Recipes pick their style from this list, so adding one or two first saves
a detour later. (You can also type a style by hand on the recipe.)

While you are in **Settings → Brewing**, **Brewery Name** sets the heading on
the Dashboard, and **Fermentation Temperature → Temperature Unit** switches the
temperatures FermentOS shows (ranges, alerts, readings, the fermentation
chart) between °F and °C. Readings you type in by hand are entered in that unit
too.

**2. Create a recipe**

**Recipes → New Recipe.** Give it a name, pick the style, and set your batch
size. Add the grain bill, hops, and yeast, and optionally the mash and boil
steps.

If you have set up a **brewhouse profile** under **Equipment**, the default one
is picked for you and fills in the batch size and efficiency. Not sure of your
numbers? Start with 72% efficiency, about 1 gal (3–4 L) an hour of boil off and
0.5 gal (1–2 L) left in the kettle, then adjust them after your first brew. The
recipe page then shows how much wort to collect before the boil.

Brewing a MoreBeer or Northern Brewer kit? **Recipes → Import** reads the kit's
PDF instead: MoreBeer's recipe sheet, or Northern Brewer's kit instructions.
Download the PDF from the kit's product page (a scan of the printed sheet will
not work — it has no text to read), upload it, and check what was read before
saving. FermentOS works out which supplier the sheet is from.

- **Style** is not printed on the sheet, so pick one. If a Northern Brewer
  kit's description names one of your styles, it is picked for you.
- Anything the sheet leaves out is flagged at the top — usually an amount, such
  as the clarifier's — and has to be filled in or removed before you can save.
- The sheet suggests several yeasts. Pick the one you will use and it is added
  as an ingredient; the full list stays in the notes.
- Kit names rarely match what you call things. If you track stock, change each
  name to the matching item from **Ingredients** — start typing and pick it from
  the list.

When the sheet covers the LME, DME and All-Grain kits, all three are saved as
**one recipe with three versions**. Shared ingredients appear once; the ones
that differ are marked with the versions they belong to. The recipe page shows
one version at a time, and each ingredient's **Used in** setting can be changed
when you edit it. MoreBeer kits are 5 gallons, which is what the import assumes unless the sheet
states a batch size ("10 gallon batch"). Volumes of water in the tips don't count.

A Northern Brewer sheet is one version: extract and all-grain kits come with
their own sheets. Its hop times, stats box and suggested yeasts are read from
page one. The boil length, and when the other fermentables go in (corn syrup
at flameout, say), come from the brew-day steps on page two. The
sheet's schedule fills in the recipe's days per stage: primary as
**Fermenting**, secondary as **Conditioning** and bottle conditioning as
**Packaged**. The steep temperature and priming amounts go into the notes; the
rest of the walkthrough is the same for every kit and is left out.

Coming from other brewing software? **Recipes → Import** also takes a
**BeerXML** file (.xml), the format BeerSmith, Brewfather, Brewer's Friend and
most others export. You check it on the same screen before anything is saved.

- If the file holds several recipes, you pick the one to import. Choose the
  file again to import another.
- Amounts are converted to your unit system (**Settings → Brewing → Unit System**). Each yeast
  comes in as one packet, with its lab and product code in its notes.
- The file's style is picked when it matches one of yours; otherwise pick one.
- The mash schedule and the boil come in as recipe steps, followed by a step
  for each timed addition: first-wort hops, boil additions by minutes left
  (several at the same time share a step), whirlpool and dry hops. The
  ingredients keep their times too, so the boil timer still calls them. The yeast's
  temperature range becomes the fermentation range, with the recipe's primary
  temperature as the ideal. Primary, secondary and aging times fill in
  **Fermenting**, **Conditioning** and **Packaged**.
- Dry hops come in without a day: BeerXML records how long they stay in, not
  when they go in, so set the day of conditioning yourself.
- Each hop's alpha acid comes in as its **Alpha acid %**. Kit sheets don't print
  it, so add it to a kit's hops from the packets if you want IBU worked out.
- Water profiles and equipment are not imported; the water profile's name is
  kept in the notes.

Set the **fermentation temperature range** while you are here. It is optional,
but it is what lets FermentOS tell you later that a batch is running hot — see
step 7.

If the beer spends conditioning at a different temperature — a cold crash, a
lager, warm bottle conditioning — also set the **conditioning temperature
range**. Leave it blank and FermentOS stops checking temperature once the batch
moves to Conditioning.

For the boil timer, set each boil hop's **Use** to **Boil**. A field appears for
the **minutes left in the boil** when it goes in: 60 for bittering, 15 for
flavor, 0 for flameout. Set whirlpool hops to **Whirlpool**; they are called at
flameout. On a recipe you have already saved, click **+ time** (or the
existing **@ 15 min**) next to a boil or whirlpool ingredient to set or change it.
The pencil beside any ingredient edits the rest: name, amount, unit, type, use
and notes.
A boil addition with no time is listed on the boil page under **No time** and
gets no alert; set its time there or on the recipe to schedule it. A boil step with a
duration sets the boil length; without one, FermentOS uses your longest boil
addition, or 60 minutes.

For dry hops, set the **Use** to **Dry hop** and fill in the **day of
conditioning** it goes in: 0 is the day the batch moves to Conditioning, 3 is
three days after. The recipe page lists them in a **Dry Hop Schedule** card
(its **Add dry hop** button fills in the hop type and use for you). Days are
counted from when the batch last entered Conditioning, so a batch you move
there late gets its dry hops late too. A dry hop with no day is listed but gets
no reminder.

**3. Stock your ingredients** *(optional)*

**Ingredients** is where malts, hops, yeast, and adjuncts live, with quantities
and expiry dates. A hop can carry its **alpha acid %** from the packet, for
working out IBU. Each item can list several suppliers with their price per
unit. Star the one you usually buy from and it shows on the item's row;
otherwise the cheapest is shown. You can skip this entirely and come back to it.

It becomes required only if you turn on **Settings → Brewing → Ingredient
Enforcement**, which stops you starting a brew day when you are short of
something and tells you exactly what is missing. When the brew does start, the
recipe's ingredients are deducted from stock, oldest purchase first, scaled to
the session's batch size: a 10 gal batch of a 5 gal recipe takes twice as much.
It applies
only to sessions started from a recipe, and an ingredient matches stock only
when the name, type and unit are all the same — there is no unit conversion.
An ingredient listed more than once — a hop at 45 minutes, at flameout and as a
dry hop — is added up first, so the check is against the total. For a recipe
with several versions, only the version you are brewing is checked and
deducted.

The deduction follows the batch afterwards. Point a session at another recipe
or version and the old ingredients go back to stock and the new ones are taken
instead; change its batch size while it is still on brew day and the amounts
are redone for the new size. If the new amounts are short, nothing changes and
you are told what is missing. Delete a session on brew day — made by mistake,
or not brewed after all — and what it took goes back. Past brew day the
ingredients were used, so deleting the session or editing its batch size leaves
stock alone. Sessions started before this was tracked, or with enforcement
off, never touch stock when edited.

**4. Start a brew session**

Open the recipe and click **Start Brew Session**, or go to **Brew Log → New
Session** and choose the recipe from the dropdown. Either way FermentOS fills in
the name, batch size, and fermentation and conditioning temperature ranges for you.

If you change the batch size when you start the session, the ingredient amounts
follow it. The boil timer, its alerts and the dry hop reminders show the amounts
for this batch, with a note that they were scaled, and the stock check uses them
too. Changing the batch size later updates what the boil timer and reminders
show, but stock that was already deducted stays as it was.

If the recipe has several versions (an imported kit), you are asked **which
version you are brewing**. That choice decides what is taken from stock and
what the boil timer lists, and it is shown beside the session's name. If you are
short on ingredients for one version, the dialog says what is missing and lets
you switch to another.

You do not need a recipe to log a batch — a **name and a brew date are the only
required fields**, so a spur-of-the-moment brew can be recorded now and tidied
up later. If you skip the recipe, set the fermentation temperature range on the
session itself if you want temperature alerts.

The session starts at **Brew Day** unless you pick another status on the form,
which is how you log a batch that is already fermenting or finished.

**5. Run the boil**

On a Brew Day session, tap **Start Boil** — on the session page, on the
Dashboard, or from the Boil icon described in
[Install it on your phone](phone-app.md). Check the boil length,
then **Start boil**. You get:

- a large countdown that keeps running if you close the app, lock the phone, or reload — and shows the same time on every device
- **Add now** and **Next** cards, and a checklist of every boil and whirlpool addition to tick off as they go in
- a beep, vibration (Android), and on-screen message at each addition and at flameout while the page is open
- a message to your phone at each addition and at flameout even when it is locked, if you have set up [alerts](alerts.md)

**Pause** holds the clock (a boil-over, a stuck valve), and **Finish** ends the
boil; then record your OG on the session. Keeping the screen awake needs
FermentOS on HTTPS, so on a plain home-network install your phone may lock
during the boil. The timer and the alerts carry on regardless.

**6. Attach an iSpindel** *(optional)*

If you have one, drop it in the fermenter and assign it to this session — see
[Connect an iSpindel](ispindel.md). From then on every reading it
sends is logged against this batch automatically.

No iSpindel? Add readings by hand on the session page. The chart and the
readings list work from what you enter. Fermentation insights, the live
telemetry card, alerts, and auto-advance all need an assigned sensor.

**7. Watch it ferment**

Move the session to **Fermenting** using the stage bar at the top of the page.
You now get:

- a chart of gravity and temperature over time
- with a sensor assigned, **fermentation insights** — attenuation so far, how fast it is moving, and whether it looks finished — and a live telemetry card

This is also the point where alerts start earning their keep. Set them up once
and your phone tells you about a stall or a temperature swing without you
opening anything — see [Get alerts on your phone](alerts.md).

**8. Package it and rate it**

When fermentation finishes, advance to **Conditioning**, then **Packaged**.
(FermentOS can make the Conditioning step for you — see **Settings → Brewing →
Fermentation Temperature → Auto-advance to Conditioning**. It needs an assigned
sensor. FermentOS checks every five minutes in the background, so a batch moves
on once the sensor's gravity has stopped moving even if nobody opens its page,
and you can be notified when it does. Flat gravity only counts as finished once
the beer has attenuated at least 50%, so a slow start or a stall is left in
Fermenting. A single batch can override the global setting from **Edit →
Auto-advance to Conditioning**, and moving a batch back to Fermenting by hand,
from the app, Home Assistant or the API, turns auto-advance off for that batch.)

Marking a batch Packaged asks whether it went into a keg or into bottles, and
the answer is shown on the batch afterwards. You can change it any time from
**Edit → Packaged In**. Any iSpindel assigned to the batch is unassigned at this
point, ready for the next one.

**Rate this Batch** opens the tasting scorecard at any stage, though it is meant
for the finished beer: appearance and aroma,
flavor and balance, mouthfeel and carbonation, an overall score out of ten, any
off-flavors, and whether you would brew it again. Those scores roll up to an
average on the recipe, so over time each recipe carries the record of every
batch you have made from it.

**Tweaking a recipe between batches.** Each batch keeps a copy of its recipe as
brewed, taken when the session is created and again when it leaves Brew Day. So
you can edit a recipe freely after a brew: the recipe page's **Version History**
card lists every batch with what changed since the one before it (hops added or
dropped, amounts, timings, OG and so on), and what you've changed since the last
brew. A batch's own page has a **Recipe as brewed** card showing exactly what it
was made with. Batches still in progress follow the live recipe for their boil
timer, dry hop reminders and temperature targets, so an edit mid-ferment still
counts. Batches logged before this feature show as "not recorded".

To try a bigger change without touching the original, click **Fork** on the
recipe. You get a copy (named "… v2" by default) with the same ingredients,
steps and Brew Flow links to change as you like. The recipe page links a fork to
the recipe it came from and lists its own forks, and the Batch History card adds
the batch count and average score across every version.

To brew a recipe at a different size, click **Scale**. Enter the new batch size
(in gallons, or litres on a metric setup) and the dialog shows every ingredient's
old and new amount before you save. You get a copy, named like "Pale Ale
(10 gal)", linked to the original as a fork. Every amount and the water salts
change by the same ratio, so OG, IBU and colour stay the same. Whole items such
as yeast packs and Whirlfloc tabs round up. Step text is copied as written, so
check any amounts typed into it. If the recipe uses a brewhouse profile, the
dialog shows the new pre-boil volume so you can check it fits your kettle.
