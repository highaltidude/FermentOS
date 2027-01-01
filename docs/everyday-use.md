[FermentOS](../README.md) › [Documentation](README.md)

# Everyday use

Brew sessions move through four stages, in order:

```
Brew Day  ──▶  Fermenting  ──▶  Conditioning  ──▶  Packaged
```

A new session starts at **Brew Day** by default. The stage bar at the top of the
session page moves a batch forward — or back, if you jumped the gun — in one
click, and every change is written to a timestamped history you can see further
down the page. The brew date records the day grain actually hit the kettle,
which is not always the day you got round to logging it.

Day to day, that means:

- **Dashboard** shows what is fermenting now and what you finished recently, plus a live boil countdown on brew day
- **Brew Log** is the full history of every batch
- **Recipes** carries the average score of every batch brewed from it, so your best recipes surface themselves over time
- **Ingredients** tracks what you have and flags what is about to expire
- **Equipment** holds your brewhouse profiles and a register of your kit, searchable and filtered by category
- **Calculators** has ABV and attenuation, water chemistry, carbonation, hop bitterness, and batch cost (below)

**Water chemistry.** Under **Calculators → Water Chemistry**, enter the six
values from your water report (calcium, magnesium, sodium, sulfate, chloride,
bicarbonate, in ppm) and press **Save as my water** so they are filled in next
time, on any device. Leave them at zero, or press **Use RO water**, for RO or
distilled water. Pick a target, either a style profile such as **Light colored
and hoppy** or a historic city such as **Burton on Trent**, or enter your own,
then the total water volume, and press **Suggest additions**. FermentOS works
out grams of gypsum, calcium chloride, Epsom salt, table salt, and baking soda
that get closest to the target. Change any amount and the resulting profile,
sulfate-to-chloride ratio, and residual alkalinity update as you type. Salts
can only add minerals, so if your water already has more of something than the
target, it tells you to mix in RO or distilled water instead. Chalk is never
suggested, because it barely dissolves without acid or CO₂; for high-alkalinity
targets such as Dublin or Munich the calculator says so rather than making the
water salty with baking soda. Target values
come from Brewer's Friend's published table; treat the historic city ones as a
starting point, not a specification.

**Carbonation.** Under **Calculators → Carbonation**, choose **Bottling** or
**Kegging**, then pick a style to fill in its typical CO₂ level (in volumes),
or type your own. For bottling, enter the batch volume and the warmest
temperature the beer reached after fermentation finished: the beer still holds
some CO₂ from fermentation, and warmer beer holds less, so this sets how much
sugar is needed. It shows the weight of corn sugar, table sugar, dry malt
extract, or honey to add; use one of them. For kegging, enter the temperature
the keg sits at and it shows the regulator pressure to hold until the beer
reaches the target, usually one to two weeks. Volumes and temperatures follow
your unit settings. The dry malt extract and honey amounts are estimates,
because their sugar content varies.

**Hop bitterness.** Under **Calculators → Hop Bitterness (IBU)**, add each hop:
its amount, alpha acid % (from the packet), and whether it goes in the boil
(with the minutes left), the whirlpool (with how long and how hot it stands) or
the dry hop. Set the batch size and the boil gravity (the OG is close enough),
and each hop shows its IBU, with the total below. Or pick a recipe and its hops,
batch size and OG are filled in, alpha acid included where the recipe or your
**Ingredients** page has it. Tinseth is used unless you pick Rager. A whirlpool
hop counts for less the cooler it stands: about half as much at 90 °C (194 °F)
as in the boil, and a quarter at 80 °C (176 °F). Dry hops add aroma, not
bitterness, and a hop added at flameout and chilled straight away adds none.
Under **Work backwards**, give a target IBU and pick a hop, and it says how much
of that hop gets you there with the others as they are.

Under a recipe's stats, **IBU from the hops** gives what its boil and whirlpool
hops work out to (Tinseth, whirlpool hops at 80 °C / 176 °F, for the version
you're looking at), next to the IBU the recipe was saved with. Press **Use** to
save the worked-out figure as the recipe's IBU; nothing changes until you do, so
a kit's printed IBU stays until you choose. A hop without its own alpha acid
uses the one on your **Ingredients** page for the same hop, the most recently
bought lot that has one. If a hop has neither, or isn't measured by weight, the
line says which. Scaling a recipe scales its hops with it, so the worked-out IBU
stays the same.

**Batch cost.** Under **Calculators → Batch Cost**, pick a recipe (and its
version, for a kit with LME and all-grain versions) and FermentOS prices each
ingredient from your **Ingredients** page: the preferred supplier's price, or
the cheapest one listed when the preferred supplier has none. A recipe line in
a different unit from the one the item is priced in is converted, so 8 oz of a
malt priced per lb costs half the per-lb price. Weights convert to weights and
volumes to volumes, but a pack never converts to grams. A line with no price
says why (not on your Ingredients page, no price, or a unit that can't be
converted) and gets a box to type a price per unit. **Add ingredient** adds
anything else by hand, and **Add extra** adds flat costs such as CO₂, a yeast
starter or power. Change the batch size and the amounts scale the way they do
on brew day. It shows the batch total, marked "at least" while anything is
unpriced, and the cost per gallon, pint and 12 oz bottle, or per litre and
500 mL on a metric setup. Costs use today's prices, and nothing is saved.

A recipe's page has a **Cost** card with the same total for the version you're
looking at (pick one when **All** is showing) and the cost per pint, or per
litre on a metric setup. A brew's page has one too, for the version it's
brewing at the batch's size; like the other cards, it can be moved or hidden in
**Brew Page Layout**. Both list what isn't priced and why, and **Open in
calculator** opens the calculator with that recipe, version and size filled in.

**A recipe's water.** To keep the water with a recipe, use **Add water** on the
recipe's **Water** card. It opens the same calculator, starting from your saved
tap water and the recipe's batch size as the total water; pick the target, set
the volume and salts, and **Save**. The card then shows the target, the salts
and the volume they are for, and, with your tap water saved, the profile they
give and the sulfate-to-chloride ratio. **Edit** reopens the calculator where
you left it, and **Remove water** takes it off the recipe. On brew day, the
batch's page lists the salts to add, scaled when the batch is bigger or smaller
than the recipe. Forking a recipe copies its water, and changes to it show in
version history, e.g. "Gypsum: 4 g → 6 g".

Only Brew Day, Fermenting, and Conditioning batches with a sensor assigned are
monitored for alerts. Once a batch is **Packaged** it is finished, and a stale
probe reading will never wake you up about it.

Two housekeeping settings under **Settings → Brewing**. **Reading Retention**
has two windows, both applied every night:
- **Packaged batches** deletes readings older than the age you choose from
  batches marked Packaged. It is off until you turn it on.
- **Sensors not assigned to a brew** deletes readings older than 30 days from a
  probe or iSpindel that isn't assigned to any batch, such as one left plugged
  in between brews. Choose 7, 14, 30 or 90 days, or Forever to keep them all.
  This one is on by default.

Readings from active batches are never deleted, and every sensor keeps its most
recent reading. What retention deletes is gone. The default number of readings
shown on a session page is set there too.

**Settings → Brewing → Brew Page Layout** sets the order of the cards on a brew's
page, top to bottom: move a card with its arrows, or switch it off to hide it.
Changes save straight away and apply on every device. The stage prompts at the
top of the page, like the boil timer and Enter OG, always show. Hiding a card
hides everything in it: hide Telemetry and the "fermentation may be complete"
prompt goes with it. **Reset to default** puts everything back.

**Settings → System → Power** has **Restart App** and, on a bare-metal install,
**Reboot Host**. Both wait while an update, rollback or HTTPS change is running.
