# Changelog

## [1.25.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.24.1...fermentos-v1.25.0) (2027-01-01)


### Features

* **calculators:** a Hop Bitterness calculator works out IBU from hop additions ([fc7c026](https://github.com/highaltidude/FermentOS/commit/fc7c026e9b9711c01e39b17e4179c201e6ad857c)), refs [#308](https://github.com/highaltidude/FermentOS/issues/308)
* **calculators:** the Batch Cost calculator prices a recipe from your ingredient prices ([4ac6fea](https://github.com/highaltidude/FermentOS/commit/4ac6feafc540f5fb89661da524159d567812711d)), refs [#307](https://github.com/highaltidude/FermentOS/issues/307)
* **ha:** /api/ha/taps lists what's on each tap, and tap changes go to the brew webhook ([fca914c](https://github.com/highaltidude/FermentOS/commit/fca914ccf10eed7614a4f00f2899bf45d35261e5)), refs [#309](https://github.com/highaltidude/FermentOS/issues/309)
* **recipes:** hops carry an alpha acid %, on recipes and on the Ingredients page ([8870adf](https://github.com/highaltidude/FermentOS/commit/8870adfe7c61c2358285441426d9e36bbce375a5))
* **ui:** Home Assistant settings write the tap sensor and card, and the Webhooks card sends tap changes ([f91dad8](https://github.com/highaltidude/FermentOS/commit/f91dad81a3ca0aa0fbec42f3a3d5dd6aa53e5c82)), refs [#309](https://github.com/highaltidude/FermentOS/issues/309)
* **ui:** recipe and brew pages show what the batch costs ([4801d2b](https://github.com/highaltidude/FermentOS/commit/4801d2b200761bde81b9bfaf89da8944de466289)), refs [#307](https://github.com/highaltidude/FermentOS/issues/307)
* **ui:** recipe pages work out IBU from their hops ([4da07dc](https://github.com/highaltidude/FermentOS/commit/4da07dc10078898ba661d1866481b9010809836d)), refs [#308](https://github.com/highaltidude/FermentOS/issues/308)


### Bug Fixes

* **node:** FermentOS needs Node.js 22.12 or newer, which SFTP backups now require ([0d267c8](https://github.com/highaltidude/FermentOS/commit/0d267c808b1cce8b230c0ee183d37c7909acfbd0))
* **taps:** deleting a batch that's on tap no longer leaves a date on the empty tap ([680220f](https://github.com/highaltidude/FermentOS/commit/680220f37c0fa136857a778394dd9dade1ff3e61))

## [1.24.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.24.0...fermentos-v1.24.1) (2026-12-23)


### Bug Fixes

* **deps:** bump es-toolkit from 1.52.0 to 1.54.0 ([9da5c5f](https://github.com/highaltidude/FermentOS/commit/9da5c5f8ebc3aeecd320c3f4f79d8d473d347ca6))
* **import:** a MoreBeer kit sheet that uses Northern Brewer hops is no longer read as a Northern Brewer sheet ([4807a6d](https://github.com/highaltidude/FermentOS/commit/4807a6d5aa94e63439f891d439e618c500078fd6))

## [1.24.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.23.0...fermentos-v1.24.0) (2026-12-22)


### Features

* **ui:** the Webhooks card sets up brew event callbacks ([2be1bc1](https://github.com/highaltidude/FermentOS/commit/2be1bc18e868814ea07a1dd5d2fc53b3d9f3bf3e)), refs [#150](https://github.com/highaltidude/FermentOS/issues/150)
* **webhooks:** brew stage changes and finished batches POST to a webhook ([45f3a2c](https://github.com/highaltidude/FermentOS/commit/45f3a2c62e2558d2ff884ab2427150a42bb3bffa)), refs [#150](https://github.com/highaltidude/FermentOS/issues/150)


### Bug Fixes

* **ui:** API calls work when FermentOS is served under a base path ([b100fc7](https://github.com/highaltidude/FermentOS/commit/b100fc7c0245f9a4e1d382b21576a75623580345))

## [1.23.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.22.1...fermentos-v1.23.0) (2026-12-21)


### Features

* **kegerator:** tap cards show the beer's rating as stars ([d44c754](https://github.com/highaltidude/FermentOS/commit/d44c7548fb18a732a1c9b39044b0ceabcd4fcfe4))


### Bug Fixes

* **admin:** Restart App and Reboot Host wait while an update, rollback or HTTPS change is running ([b681a38](https://github.com/highaltidude/FermentOS/commit/b681a385c7243fa59f9761e29186d703e15d056c)), refs [#287](https://github.com/highaltidude/FermentOS/issues/287)
* **admin:** rollback on Docker explains that it isn't available instead of saying the commit is missing ([51e59df](https://github.com/highaltidude/FermentOS/commit/51e59df61a3e7931b1d5c1af4c7de92d3b6db6aa)), refs [#287](https://github.com/highaltidude/FermentOS/issues/287)
* **boil:** overlapping boil-timer changes no longer send duplicate or early boil alerts ([796a380](https://github.com/highaltidude/FermentOS/commit/796a380ebdc111fd7a29daeb7a38b780b4388206)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)
* **flows:** flow on/off switches are named after their flow for screen readers ([bd58c8a](https://github.com/highaltidude/FermentOS/commit/bd58c8a263515ca933199fd5afd917a66cfc555b)), refs [#288](https://github.com/highaltidude/FermentOS/issues/288)
* **flows:** the thermostat's Min. off field shows the 5-minute rest set when switching to Cool ([9da51d1](https://github.com/highaltidude/FermentOS/commit/9da51d16953179f5de84576c5723c0f115ddbbbe)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)
* **health:** the temperature bar's colour matches the temperature status ([d6fb658](https://github.com/highaltidude/FermentOS/commit/d6fb658f9efa0361112e9c51da533a301844a9ef)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)
* **layout:** the theme and sign-out buttons clear the iPhone notch in the installed app ([1651130](https://github.com/highaltidude/FermentOS/commit/1651130e596afa05796d977b3abd253a51e9cdda)), refs [#286](https://github.com/highaltidude/FermentOS/issues/286)
* **logs:** clearing the error log during a save doesn't bring the cleared entries back ([aa598fa](https://github.com/highaltidude/FermentOS/commit/aa598faf21eb4dd29a855c20f3c1853e24a5cfc7)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)
* **nav:** the sidebar and bottom bar highlight the current section on detail pages and Settings ([2d875e4](https://github.com/highaltidude/FermentOS/commit/2d875e41d49d38c8e67f0eafcf69c3aa67d2e26a)), refs [#286](https://github.com/highaltidude/FermentOS/issues/286)
* **photos:** a refused upload or a deleted brew doesn't leave its photo behind ([feca834](https://github.com/highaltidude/FermentOS/commit/feca834a9e1527966d87f6cbcfc03aed5ff6b812)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)
* **rating:** Enter on a star, button or menu in the rating wizard activates it instead of skipping ahead ([3c4b154](https://github.com/highaltidude/FermentOS/commit/3c4b154138b772320bae98e752433ab9742ad010)), refs [#288](https://github.com/highaltidude/FermentOS/issues/288)
* **reboot:** the reboot panel stops waiting and says so if the host never goes down or never comes back ([250e075](https://github.com/highaltidude/FermentOS/commit/250e0751c3ee3b66e7e30bf6238462635b7b00d1)), refs [#287](https://github.com/highaltidude/FermentOS/issues/287)
* **recipes:** ingredient suggestions can be picked with the arrow keys and Enter ([b674851](https://github.com/highaltidude/FermentOS/commit/b674851c0661e0622cb0fb6171d4bd1013c380d3)), refs [#288](https://github.com/highaltidude/FermentOS/issues/288)
* **restart:** the restart panel tells a finished restart from one that hasn't happened yet ([1ade82f](https://github.com/highaltidude/FermentOS/commit/1ade82ff3f4a991c6e6775ef417e0affb5075b0f)), refs [#287](https://github.com/highaltidude/FermentOS/issues/287)
* **sensors:** reading lists answer a bad limit or offset with defaults instead of a server error ([89d117f](https://github.com/highaltidude/FermentOS/commit/89d117fc53188e850dc2114a18eb09b521a7e8b0)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)
* **settings:** links to a settings tab or section work while Settings is already open ([9cf5a0b](https://github.com/highaltidude/FermentOS/commit/9cf5a0b36226944548a688515b419d747411247a)), refs [#286](https://github.com/highaltidude/FermentOS/issues/286)
* **settings:** switching back to the System tab returns to the section you left ([712ccf9](https://github.com/highaltidude/FermentOS/commit/712ccf9a1fb8411a76f31e887083d4fcba6e38f7)), refs [#286](https://github.com/highaltidude/FermentOS/issues/286)
* **settings:** the auto-conditioning, ingredient check and iSpindel switches have names for screen readers ([5e2ce65](https://github.com/highaltidude/FermentOS/commit/5e2ce65d498f05c7a3e34c2fe038ab5573e6503a)), refs [#288](https://github.com/highaltidude/FermentOS/issues/288)
* **settings:** the update panel and backup audit say when they can't load, with a retry ([176f757](https://github.com/highaltidude/FermentOS/commit/176f757954641a91629be93f5236e3c5e78aa36c)), refs [#287](https://github.com/highaltidude/FermentOS/issues/287)
* **shelly:** a device disabled or edited mid-poll isn't left looking reachable ([e88ffe3](https://github.com/highaltidude/FermentOS/commit/e88ffe3ed5491bc16d4608b44b55b3a8d50842ee)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)
* **ui:** brew photos and the update checker work under a non-root base path ([016134c](https://github.com/highaltidude/FermentOS/commit/016134c4b4ea18f78c3910bf6c687f2fdad74559)), refs [#290](https://github.com/highaltidude/FermentOS/issues/290)
* **ui:** hover-only row actions show on phones and when tabbed to ([ee275f8](https://github.com/highaltidude/FermentOS/commit/ee275f81cde830e4a1ed92995c11d10034385a79)), refs [#288](https://github.com/highaltidude/FermentOS/issues/288)
* **updates:** finishing an update checks the server once, not in a new loop every two seconds ([039a050](https://github.com/highaltidude/FermentOS/commit/039a0508702ad629096e1f40249c587eb924b993)), refs [#287](https://github.com/highaltidude/FermentOS/issues/287)
* **water:** a volume typed before the unit setting loads keeps the unit it was typed in ([5115be3](https://github.com/highaltidude/FermentOS/commit/5115be3e79cac826a804efa7bb0369139c41f322)), refs [#289](https://github.com/highaltidude/FermentOS/issues/289)


### Performance Improvements

* **readings:** brew readings are indexed by brew and time, and the dashboard reads only the latest ([260e361](https://github.com/highaltidude/FermentOS/commit/260e361a761a693645bf66c1a0455a1fda416e6a)), refs [#290](https://github.com/highaltidude/FermentOS/issues/290)

## [1.22.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.22.0...fermentos-v1.22.1) (2026-12-20)


### Bug Fixes

* **accounts:** adding your first account no longer reports failure when only the sign-in step fails ([8c3c5cc](https://github.com/highaltidude/FermentOS/commit/8c3c5cc9ed75640d34ba67d6d14851fa6d1484c8)), refs [#282](https://github.com/highaltidude/FermentOS/issues/282)
* **api:** client errors keep their message in production instead of "Internal server error" ([09d9f1d](https://github.com/highaltidude/FermentOS/commit/09d9f1d373f464f7f2672a822335d3c601932055)), refs [#283](https://github.com/highaltidude/FermentOS/issues/283)
* **api:** drop wildcard CORS and refuse cross-site writes ([62fc348](https://github.com/highaltidude/FermentOS/commit/62fc348d0b47188a574c65d312e5dbdbf06db862)), refs [#276](https://github.com/highaltidude/FermentOS/issues/276)
* **auth:** API lockdown requires sign-in; stop trusting browser headers for it ([26382fb](https://github.com/highaltidude/FermentOS/commit/26382fbbd644aa3491da2876f4c61e3e53b90e47)), refs [#276](https://github.com/highaltidude/FermentOS/issues/276)
* **auth:** count sign-in attempts before checking the password, and see the real client behind Caddy ([e905115](https://github.com/highaltidude/FermentOS/commit/e9051158570d2b9ad8e718013216dd65ae067314)), refs [#276](https://github.com/highaltidude/FermentOS/issues/276)
* **auth:** describe API access as it now works ([b9430c9](https://github.com/highaltidude/FermentOS/commit/b9430c9d98571e0096ea9d8c83cc464d4de1f1c6)), refs [#276](https://github.com/highaltidude/FermentOS/issues/276)
* **auth:** read-scope tokens can't download backups or read stored secrets ([3a5efbd](https://github.com/highaltidude/FermentOS/commit/3a5efbda59d81102ac0dcb2d824ec98dea79df5e)), refs [#276](https://github.com/highaltidude/FermentOS/issues/276)
* **auth:** reject non-boolean switches, and never delete the last account in a race ([4113611](https://github.com/highaltidude/FermentOS/commit/4113611ed35ce8fea9d177ab28a52724b15ae097)), refs [#276](https://github.com/highaltidude/FermentOS/issues/276)
* **backups:** a backup download that can't read its file answers with an error instead of crashing the server ([d60f62a](https://github.com/highaltidude/FermentOS/commit/d60f62a19c767e6c36fa2a2452fece8de69796b5)), refs [#283](https://github.com/highaltidude/FermentOS/issues/283)
* **backups:** a failed backup no longer stops the missed-backup catch-up from retrying ([cafb819](https://github.com/highaltidude/FermentOS/commit/cafb819a7cee6a2045909bf8f9a2521ee2b98e9a)), refs [#284](https://github.com/highaltidude/FermentOS/issues/284)
* **backups:** pg_dump runs without freezing the server, and big databases no longer time out ([9f3bfc9](https://github.com/highaltidude/FermentOS/commit/9f3bfc92502ba9a90ce63f86970a7a8e64562ce3)), refs [#283](https://github.com/highaltidude/FermentOS/issues/283)
* **backups:** restoring a backup no longer freezes the server ([71f3e80](https://github.com/highaltidude/FermentOS/commit/71f3e80967f2a4b313857904355b1a75a99235df)), refs [#283](https://github.com/highaltidude/FermentOS/issues/283)
* **backups:** saving a local backup copies the dump without freezing the server ([e19bee6](https://github.com/highaltidude/FermentOS/commit/e19bee6496e8390eeae382d8375a3c938fbc7c17)), refs [#283](https://github.com/highaltidude/FermentOS/issues/283)
* **backups:** schedule, retention and pre-update backup save as soon as you pick them ([10721d1](https://github.com/highaltidude/FermentOS/commit/10721d1b8f3969b9da4791ece0f15a3b6e9545e7)), refs [#282](https://github.com/highaltidude/FermentOS/issues/282)
* **backups:** Test SFTP Connection tries the details in the form, saved or not ([85541c6](https://github.com/highaltidude/FermentOS/commit/85541c643c82cdfac6969ebfe4e145995f5519dd)), refs [#282](https://github.com/highaltidude/FermentOS/issues/282)
* **boil:** a boil page for a missing brew session says so instead of loading forever ([bdd6aec](https://github.com/highaltidude/FermentOS/commit/bdd6aec51377e33596e01e0408fbeb508fb00f14)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **boil:** the boil length can be cleared and retyped, and sessions without a recipe start at 60 minutes ([45395ef](https://github.com/highaltidude/FermentOS/commit/45395ef049a87670ccf70d297d4396f47e60c13d)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **brews:** a new brew session defaults to today's local date, not UTC's ([5a402f9](https://github.com/highaltidude/FermentOS/commit/5a402f9d42348941c1349723d5fe4c250597c338)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **brews:** picking another recipe for a new session replaces the temperature ranges ([b7467a7](https://github.com/highaltidude/FermentOS/commit/b7467a7597fc6844c42b45e28446180f8d0e1adf)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **brews:** readings, the chart and the dashboard show temperatures in your chosen unit ([b325c44](https://github.com/highaltidude/FermentOS/commit/b325c442a80d1d63e356f4d5ab1835a7948998f0)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **brews:** the fermentation chart's start and end markers show again ([c7bfcd5](https://github.com/highaltidude/FermentOS/commit/c7bfcd5244bfc636608d7bc358dd2831c9deb54d)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **brews:** the fermentation chart's temperature axis rounds to one decimal ([1d98f5c](https://github.com/highaltidude/FermentOS/commit/1d98f5c3cf58e1b986a14f4e540c3d61341c8e34)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **calculators:** the ABV calculator accepts final gravities below 1.000 ([71090bd](https://github.com/highaltidude/FermentOS/commit/71090bd98614381080048a501d3b13098f86b8ea)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **equipment:** clearing brand, serial, notes and other optional fields now saves ([63cf428](https://github.com/highaltidude/FermentOS/commit/63cf428c852491cdd72a5c7e987b89a00baddcb0)), refs [#280](https://github.com/highaltidude/FermentOS/issues/280)
* **flows:** a failed notification-settings lookup no longer fails the flow run ([4c3e18d](https://github.com/highaltidude/FermentOS/commit/4c3e18de22c00ea57b6fa5a7af052f29d6d60cb7)), refs [#283](https://github.com/highaltidude/FermentOS/issues/283)
* **flows:** alert once when a sensor goes stale, not every minute ([828c9af](https://github.com/highaltidude/FermentOS/commit/828c9af21c630241745067824a6631bfc0bf542a)), refs [#278](https://github.com/highaltidude/FermentOS/issues/278)
* **flows:** editing one flow no longer cancels another flow's running schedule ([18fffb3](https://github.com/highaltidude/FermentOS/commit/18fffb3094d7c7dddf31380e88faa4e7ca2e16e7)), refs [#278](https://github.com/highaltidude/FermentOS/issues/278)
* **flows:** keep relay heartbeats on time when notifications or DNS are slow ([a91af99](https://github.com/highaltidude/FermentOS/commit/a91af9927ba6d8cd317110acf2dd17c641d7190b)), refs [#278](https://github.com/highaltidude/FermentOS/issues/278)
* **flows:** new-flow defaults follow your temperature unit even when it loads after the page ([02af1c6](https://github.com/highaltidude/FermentOS/commit/02af1c6d07412c73925e45dab33d5bc2760fd77a)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **flows:** run time windows and schedules in your timezone ([1539ce7](https://github.com/highaltidude/FermentOS/commit/1539ce7226468f567d983da7e85327e7eea078d4)), refs [#278](https://github.com/highaltidude/FermentOS/issues/278)
* **flows:** trust the relay's real state for compressor protection ([7877042](https://github.com/highaltidude/FermentOS/commit/7877042222f657fb1a7d4d52c4e74ff02f1b5168)), refs [#278](https://github.com/highaltidude/FermentOS/issues/278)
* **flows:** two flows can never end up switching the same relay ([d9ffa96](https://github.com/highaltidude/FermentOS/commit/d9ffa96c84fe3a238aae562aefbdf69c32f238fd)), refs [#278](https://github.com/highaltidude/FermentOS/issues/278)
* **https:** an unwritable https.log no longer crashes the server ([441fb56](https://github.com/highaltidude/FermentOS/commit/441fb564c9cca46b67a16af12e497494e3ed70d6)), refs [#283](https://github.com/highaltidude/FermentOS/issues/283)
* **install:** docker-install.sh syncs the FermentOS checkout, not whatever directory you ran it from ([db394f6](https://github.com/highaltidude/FermentOS/commit/db394f690869c0fa293cde34c2ec731271850aef)), refs [#284](https://github.com/highaltidude/FermentOS/issues/284)
* **install:** re-running install.sh no longer changes the database password when it can't read it from .env ([1732ed6](https://github.com/highaltidude/FermentOS/commit/1732ed6f226de136ef6b40ff6ad477aa5f6a8416)), refs [#284](https://github.com/highaltidude/FermentOS/issues/284)
* **inventory:** clearing an ingredient's dates or notes now saves ([6da03b0](https://github.com/highaltidude/FermentOS/commit/6da03b057186674b46b5dd00eeb06721df67d85d)), refs [#280](https://github.com/highaltidude/FermentOS/issues/280)
* **notifications:** refuse link-local webhook/ntfy targets and stop reporting what the far end said ([9311f91](https://github.com/highaltidude/FermentOS/commit/9311f91a47dd361e15639e410ea7b30606ed9401)), refs [#277](https://github.com/highaltidude/FermentOS/issues/277)
* **photos:** accept only images and serve uploads as files, never pages ([219301a](https://github.com/highaltidude/FermentOS/commit/219301a3ba2e26e000d724920545ec8d4785f864)), refs [#277](https://github.com/highaltidude/FermentOS/issues/277)
* **recipes:** a failed recipe create says why, and a second click can't make a duplicate ([94128d5](https://github.com/highaltidude/FermentOS/commit/94128d50c743be1ba916186074d094c5b842ca3f)), refs [#281](https://github.com/highaltidude/FermentOS/issues/281)
* **recipes:** clearing a field in the recipe editor now saves ([e75807d](https://github.com/highaltidude/FermentOS/commit/e75807db07aebc5b6591688877fb3a5a9f06ef63)), refs [#280](https://github.com/highaltidude/FermentOS/issues/280)
* **recipes:** opening another recipe from a recipe page starts fresh ([a991416](https://github.com/highaltidude/FermentOS/commit/a991416584d650be2725f63b336f5e73182c775c)), refs [#285](https://github.com/highaltidude/FermentOS/issues/285)
* **recipes:** the recipe list refreshes after a recipe is created, edited or deleted ([8973cc6](https://github.com/highaltidude/FermentOS/commit/8973cc6173bbb00fa2f740c53f579fba8432b54e)), refs [#281](https://github.com/highaltidude/FermentOS/issues/281)
* **restore:** restore.sh brings an older backup up to date and always restarts the service ([9ddb54e](https://github.com/highaltidude/FermentOS/commit/9ddb54e51b2c5cc30352bae0bb56d996922d7457)), refs [#284](https://github.com/highaltidude/FermentOS/issues/284)
* **restore:** restoring works on PostgreSQL 14 and older, where the app doesn't own the public schema ([1d22355](https://github.com/highaltidude/FermentOS/commit/1d22355f73fe329486021edc7f866e129dc17047)), refs [#284](https://github.com/highaltidude/FermentOS/issues/284)
* **sensors:** assigning a sensor is checked and atomic ([6f693f4](https://github.com/highaltidude/FermentOS/commit/6f693f430ee1fc1a3e9e78a3edeadaad214dda79)), refs [#279](https://github.com/highaltidude/FermentOS/issues/279)
* **sensors:** convert Kelvin iSpindel readings to Celsius ([32b6509](https://github.com/highaltidude/FermentOS/commit/32b6509ed49d4a1cc6dbb8862dd25f044ec495fd)), refs [#279](https://github.com/highaltidude/FermentOS/issues/279)
* **sensors:** deleting a mirrored reading only unlinks that sensor's reading ([76dfb81](https://github.com/highaltidude/FermentOS/commit/76dfb8144d739876bc1d488a515a30633bda4a80)), refs [#279](https://github.com/highaltidude/FermentOS/issues/279)
* **sensors:** ignore readings from a disabled iSpindel ([84c6df1](https://github.com/highaltidude/FermentOS/commit/84c6df196dbb820afc77252edf33bd00b9711764)), refs [#279](https://github.com/highaltidude/FermentOS/issues/279)
* **sensors:** never store or show the iSpindel ingest token ([8c713f6](https://github.com/highaltidude/FermentOS/commit/8c713f6c96418414e04c9cd387411d3f9f56ce77)), refs [#277](https://github.com/highaltidude/FermentOS/issues/277)
* **sensors:** one device per sensor key ([d533946](https://github.com/highaltidude/FermentOS/commit/d533946108baa830686ab94cec07d939319b2c40)), refs [#279](https://github.com/highaltidude/FermentOS/issues/279)
* **sensors:** removing or unassigning an iSpindel says why it failed ([12977c2](https://github.com/highaltidude/FermentOS/commit/12977c2cef78f1504c0d5f2eb2774abb22431c33)), refs [#281](https://github.com/highaltidude/FermentOS/issues/281)
* **sensors:** saving the iSpindel token without editing it no longer deletes it ([cb51370](https://github.com/highaltidude/FermentOS/commit/cb51370d6e23b3dee00df1ae9707266b75784693)), refs [#282](https://github.com/highaltidude/FermentOS/issues/282)
* **sensors:** say why the iSpindel panel couldn't save a device or send a reading ([6c7dcdd](https://github.com/highaltidude/FermentOS/commit/6c7dcdd0654727ceaf18e175c4c9bacc9f8b93c0)), refs [#279](https://github.com/highaltidude/FermentOS/issues/279)
* **sensors:** the iSpindel simulator's battery field is in volts, as the device sends it ([4cd784a](https://github.com/highaltidude/FermentOS/commit/4cd784aa9f79f0eff957dd7b269dc855c7bd0949)), refs [#282](https://github.com/highaltidude/FermentOS/issues/282)
* **sessions:** Brew Log, Dashboard and Ingredients refresh after a batch is started, edited or deleted ([da8f8f8](https://github.com/highaltidude/FermentOS/commit/da8f8f8300d19423d84614c7c2b629026eb696b7)), refs [#281](https://github.com/highaltidude/FermentOS/issues/281)
* **sessions:** clearing OG, FG, ABV or notes in the edit form now saves ([463f5bd](https://github.com/highaltidude/FermentOS/commit/463f5bd171c7768ec7e197962962aef7cc6540a3)), refs [#280](https://github.com/highaltidude/FermentOS/issues/280)
* **sessions:** status bar changes say when they fail and refresh sensors and dry hops ([2b2cad5](https://github.com/highaltidude/FermentOS/commit/2b2cad5d85d8e17941d555b232970998261772f2)), refs [#281](https://github.com/highaltidude/FermentOS/issues/281)
* **settings:** switching between imperial and metric takes effect on every page straight away ([4a8e768](https://github.com/highaltidude/FermentOS/commit/4a8e768eb13d9ecd4e59f9cadf196e1b87c1315e)), refs [#281](https://github.com/highaltidude/FermentOS/issues/281)
* **update:** an update that fails while installing or migrating puts the previous version back ([41ac9a5](https://github.com/highaltidude/FermentOS/commit/41ac9a551deb8a4ffc0b9e03d1f1629b63f37731)), refs [#284](https://github.com/highaltidude/FermentOS/issues/284)
* **update:** update and rollback keep sudo's error output in a private temp file ([0a60e3a](https://github.com/highaltidude/FermentOS/commit/0a60e3aa5edf7cbd8685f894b065df96d3ebff91)), refs [#284](https://github.com/highaltidude/FermentOS/issues/284)

## [1.22.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.21.0...fermentos-v1.22.0) (2026-12-19)


### Features

* **admin:** error log under Settings → Updates, with a diagnostics export for troubleshooting ([83ad360](https://github.com/highaltidude/FermentOS/commit/83ad360a74850ceb679073a8efbc746dc918f562))
* **auth:** optional sign-in for the web UI, with user accounts ([413e3ba](https://github.com/highaltidude/FermentOS/commit/413e3ba6fee825f5f571186d8e9cc1a20274e06e))
* **recipes:** scale a recipe or brew to a new batch size ([e011a45](https://github.com/highaltidude/FermentOS/commit/e011a45ae9471dc6a128a444d77015f1d38490f2)), refs [#5](https://github.com/highaltidude/FermentOS/issues/5)
* **sensors:** prune unassigned sensor readings after 30 days by default ([53f6172](https://github.com/highaltidude/FermentOS/commit/53f6172723732da6b61e00b6b46a550bc3039b4a))
* **taps:** bubbling glasses and an English Pub theme for Kegerator Mode ([53faef8](https://github.com/highaltidude/FermentOS/commit/53faef89c303e5404d5a2bd4c4b5ffb1c6f554d4))
* **taps:** Kegerator Mode, a tap-list kiosk for a tablet ([0ed6b90](https://github.com/highaltidude/FermentOS/commit/0ed6b90d6fcf2c70f635f2315cd83105862da5ae))
* **taps:** Modern theme, and an optional Brewing now panel with each brew's graph in Kegerator Mode ([af4c20e](https://github.com/highaltidude/FermentOS/commit/af4c20e9f44540bb59ecf1b71240ea35022ea53f))
* **taps:** option to turn the bubbles in Kegerator Mode's glasses on or off ([4841bc1](https://github.com/highaltidude/FermentOS/commit/4841bc16e35d66f5bfc5b3ab8fe5a3593b2dfd88))


### Bug Fixes

* **api:** log a dropped database connection instead of exiting ([0139f19](https://github.com/highaltidude/FermentOS/commit/0139f1932e10134edcb756c7da3dc0c6a6912878))
* **deps:** raise cross-spawn to 7.1.2 for its security advisories ([919be0b](https://github.com/highaltidude/FermentOS/commit/919be0b2943206688c723d290921f2af2c87b631))
* **flows:** ask before leaving the editor unsaved, stop a schedule run when a branch fails, correct Flow.kind wording ([be5d252](https://github.com/highaltidude/FermentOS/commit/be5d252b157c7277df06b0985eaf3081b7fe6dac)), refs [#224](https://github.com/highaltidude/FermentOS/issues/224)
* **import:** read a MoreBeer batch size only from batch-size wording ([184f49e](https://github.com/highaltidude/FermentOS/commit/184f49e5b78d78ad7facc2682cda78abf91e072d)), refs [#227](https://github.com/highaltidude/FermentOS/issues/227)
* **inventory:** give stock back or retake it when a batch's recipe, version or brew-day size changes, or it is deleted ([01bbe15](https://github.com/highaltidude/FermentOS/commit/01bbe15b1181c40a50228c4dc69ee65c44a37775)), refs [#227](https://github.com/highaltidude/FermentOS/issues/227)

## [1.21.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.20.0...fermentos-v1.21.0) (2026-12-03)


### Features

* **equipment:** add brewhouse equipment profiles ([0543ab8](https://github.com/highaltidude/FermentOS/commit/0543ab8efe7093c5257f1bff0372022cdba685c5))

## [1.20.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.19.0...fermentos-v1.20.0) (2026-11-24)


### Features

* **calculators:** add carbonation calculator for priming sugar and keg pressure ([5106555](https://github.com/highaltidude/FermentOS/commit/5106555e4d4e077ff95ae6c125723485e8203b66))

## [1.19.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.18.1...fermentos-v1.19.0) (2026-11-20)


### Features

* **recipes:** add BeerXML hop and addition steps to imported recipes ([037226d](https://github.com/highaltidude/FermentOS/commit/037226dd40e5cc17788a32804c3512c7816f0674))

## [1.18.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.18.0...fermentos-v1.18.1) (2026-11-20)


### Bug Fixes

* **system:** chart CPU as the average over each sample interval ([b4a25c6](https://github.com/highaltidude/FermentOS/commit/b4a25c6c8136876ebb61fdc75b3e5cae1f471e2b))

## [1.18.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.17.0...fermentos-v1.18.0) (2026-11-19)


### Features

* **recipes:** import recipes from BeerXML files ([4bca474](https://github.com/highaltidude/FermentOS/commit/4bca4743607f2f38f193c759636470af9755356a))


### Bug Fixes

* **sensors:** index sensor readings and share Home Assistant status polls ([8da41ae](https://github.com/highaltidude/FermentOS/commit/8da41aedff4055f25e4f548a47b21659482e47f6))

## [1.17.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.16.0...fermentos-v1.17.0) (2026-11-18)


### Features

* **recipes:** save a water profile on a recipe ([7193b61](https://github.com/highaltidude/FermentOS/commit/7193b61734b5625d897b6c3d5ddaf937929c9883)), closes [#232](https://github.com/highaltidude/FermentOS/issues/232)
* **sensors:** choose which sensor a brew takes its temperature from ([4160919](https://github.com/highaltidude/FermentOS/commit/4160919ad02325152207b93e879c894c5cdb6da2))
* **settings:** set the order of the brew page's cards and hide the ones you don't use ([0ec397c](https://github.com/highaltidude/FermentOS/commit/0ec397ce23e0a17d407d6c043588517fd1325853))


### Bug Fixes

* **system:** stop updates on Node.js older than 22 and report a PDF reader that won't load as a server fault ([8576997](https://github.com/highaltidude/FermentOS/commit/8576997fb592b4c919ff48cdf45adb386ae2b107))

## [1.16.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.15.0...fermentos-v1.16.0) (2026-11-16)


### Features

* **recipes:** import Northern Brewer kit sheet PDFs ([ffca554](https://github.com/highaltidude/FermentOS/commit/ffca554b3bcdeab7d78b6ad4e31d9361ad1684e7))


### Bug Fixes

* **deps:** upgrade zod to 4 for its security advisory ([1207d8b](https://github.com/highaltidude/FermentOS/commit/1207d8b7b2ce2dc3a88b051b8024c55fec645f90))

## [1.15.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.14.0...fermentos-v1.15.0) (2026-11-13)


### Features

* **automation:** track heat/cool relay run time per brew with an hourly/daily chart ([166c7b7](https://github.com/highaltidude/FermentOS/commit/166c7b7539c91a77c15b2828abce9eca66b164af))


### Bug Fixes

* **deps:** raise body-parser, fast-uri and postcss-selector-parser for their security advisories ([9462881](https://github.com/highaltidude/FermentOS/commit/9462881773e09e339fd21be99e5dbb026b880716))
* **deps:** raise qs to 6.16.1 for its security advisory ([4f38434](https://github.com/highaltidude/FermentOS/commit/4f38434f0d3e022f5c27f67539b3a0f0d400fe95))
* **deps:** raise undici to 7.30.1 for its security advisories ([377d670](https://github.com/highaltidude/FermentOS/commit/377d6702286cdd4cdb082c2456faf859dfefdf46))

## [1.14.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.13.0...fermentos-v1.14.0) (2026-11-13)


### Features

* **sensors:** reference probes with their own brew chart, kept out of fermentation data and alerts ([0e6520c](https://github.com/highaltidude/FermentOS/commit/0e6520c9a367525830b1b6324e97bbbbcd08e353))

## [1.13.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.12.0...fermentos-v1.13.0) (2026-11-12)


### Features

* **flows:** temperature alert template with re-arm margin and reminders ([3f288a2](https://github.com/highaltidude/FermentOS/commit/3f288a2904df9c7e2eccb328465795c89162d3c6))

## [1.12.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.11.0...fermentos-v1.12.0) (2026-11-12)


### Features

* **devices:** log every Shelly probe as its own sensor and choose which one controls ([4bb27b7](https://github.com/highaltidude/FermentOS/commit/4bb27b71f70c4b4173bdb272c69ec442f5ce73ef))


### Bug Fixes

* **backup:** catch up a missed backup against the last scheduled slot and never run two at once ([7096ddd](https://github.com/highaltidude/FermentOS/commit/7096ddd98bdc05eed3778de9cfbab92eeaa5a53c))
* **devices:** only talk to Shelly devices on port 80 and refuse loopback and link-local hosts ([b883514](https://github.com/highaltidude/FermentOS/commit/b8835144a375bc46c699c34ccd8cfb9dcb40ac39))

## [1.11.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.10.0...fermentos-v1.11.0) (2026-11-09)


### Features

* **devices:** read The Pill's probe and control brew temperature from the brew page ([f413248](https://github.com/highaltidude/FermentOS/commit/f4132483b1b80ec8482faa98926b6a3970f9d470))

## [1.10.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.9.0...fermentos-v1.10.0) (2026-10-30)


### Features

* **calculators:** water chemistry calculator with salt suggestions ([8ff65ff](https://github.com/highaltidude/FermentOS/commit/8ff65ffeca74bb4212187ea8efd34955ef26eb45))
* **devices:** Shelly SHSW-1 relay devices with probe readings and manual control ([a85f9b1](https://github.com/highaltidude/FermentOS/commit/a85f9b1c3d2a744758c6f374ec4346037eda5ffe))
* **devices:** support The Pill and other Gen2+ Shelly devices ([afa71f6](https://github.com/highaltidude/FermentOS/commit/afa71f669f8e31604843e3292ea239e251e81c1a))
* dry hop schedule with repeating reminders during conditioning ([61c4abf](https://github.com/highaltidude/FermentOS/commit/61c4abf3a15bd30e690cc1018f7ad902bf516079))
* **equipment:** add Refractometer category ([8c67fbc](https://github.com/highaltidude/FermentOS/commit/8c67fbc0a609212cbaa6e8a05ede37e85c22eaac))
* **equipment:** add Refractometer category ([d6b04f8](https://github.com/highaltidude/FermentOS/commit/d6b04f861834826e3ce6b910aa0c294c855bc8a3))
* **flows:** days-in-stage condition and cold crash template ([90609d9](https://github.com/highaltidude/FermentOS/commit/90609d9a761803d988d014000b88d58a62a8fd32))
* **flows:** flow engine with thermostat and schedule automations ([c536523](https://github.com/highaltidude/FermentOS/commit/c536523a083b191dd4ac227e6b34c4be6ee2e583))
* **flows:** link flows to recipes and follow brew temperatures ([382a27e](https://github.com/highaltidude/FermentOS/commit/382a27e8d0dc573b0c3a4b868e3e40536d2233f9))
* **flows:** mark Brew Flows as experimental ([4b76b0b](https://github.com/highaltidude/FermentOS/commit/4b76b0b48be549780a3171951d36e149b060ab25))
* **flows:** visual flow editor ([7b0c4cf](https://github.com/highaltidude/FermentOS/commit/7b0c4cf6b9ac1e7d2d2533ad5b2797ae8529a539))
* **inventory:** track multiple suppliers and prices per ingredient ([9983862](https://github.com/highaltidude/FermentOS/commit/998386204482fa0a29beda110b4e0a0b0aa3229b))
* **recipes:** fork recipes and track changes brew-to-brew ([5cc075c](https://github.com/highaltidude/FermentOS/commit/5cc075c0475b105bd18c25ce3440aa91f0832d80))
* **recipes:** import MoreBeer kit sheets as one recipe with LME, DME and all-grain versions ([dd7f733](https://github.com/highaltidude/FermentOS/commit/dd7f733ab56d00dcdfdce846113d15767da1a49e))


### Bug Fixes

* **backup:** run a missed scheduled backup after startup ([316c36b](https://github.com/highaltidude/FermentOS/commit/316c36b9aed1c41b7735cfe18e8dd3aea7d2b9d4))
* **deps:** bump proxy-addr, source-map-js and vite for security advisories ([3db5a53](https://github.com/highaltidude/FermentOS/commit/3db5a53c1ad0665d254640b398299e9143ff685b))
* **dev:** give the Docker dev stack separate ports, an /api proxy and its packages ([4838cbf](https://github.com/highaltidude/FermentOS/commit/4838cbf35e53c304c04879420917a22e6552f49b))
* **devices:** clearer label for running a relay on a timer ([8bf1c69](https://github.com/highaltidude/FermentOS/commit/8bf1c69460a7ebd7cfcf3c7f8708b40bdbe1cb7b))
* **devices:** don't leave a relay on or a probe assigned when a device is removed or disabled ([3be8fae](https://github.com/highaltidude/FermentOS/commit/3be8faec1c235decacecc7d393b2473a5259712e))
* **fermentation:** auto-advance to conditioning without the page open ([08ef350](https://github.com/highaltidude/FermentOS/commit/08ef35045541f0af784317c7698fa02c040ed9e3))
* **fermentation:** keep a batch moved back from conditioning and stop alerts flapping with two sensors ([6d3ef00](https://github.com/highaltidude/FermentOS/commit/6d3ef009c2d8b1a96f56e14d5f5df44557776969))
* **fermentation:** require attenuation before auto-advancing and honour a manual move back ([1408c16](https://github.com/highaltidude/FermentOS/commit/1408c16e10212f4709cfa38ae98af8441a9f3447))
* **flows:** keep relays off across reloads and recover from standby, refused commands and bad targets ([e78553a](https://github.com/highaltidude/FermentOS/commit/e78553ab3fee8bf5bf683431504e16ab4aebe3b9))
* **recipes:** compare brews of the same version and tighten kit import, version and supplier link checks ([0197330](https://github.com/highaltidude/FermentOS/commit/01973305dcd47b2e875b203af5a3ac2647b30f90))

## [1.9.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.8.1...fermentos-v1.9.0) (2026-10-04)


### Features

* **recipes:** edit recipe ingredients in place ([20a1296](https://github.com/highaltidude/FermentOS/commit/20a1296d5dec2da324fd07dce60cfdd2d3386c11))


### Bug Fixes

* **boil:** stop treating untimed additions as start-of-boil ([335c4d7](https://github.com/highaltidude/FermentOS/commit/335c4d79c7d4a4522f99e134025e1768d9334f55))
* **docker:** keep uploads and the current branch when updating ([52e9dc2](https://github.com/highaltidude/FermentOS/commit/52e9dc23d0ae271a4531359ef69d88adda96efcd))

## [1.8.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.8.0...fermentos-v1.8.1) (2026-10-03)


### Bug Fixes

* **ha:** include temperature and stall alerts in /api/ha/status ([e639f46](https://github.com/highaltidude/FermentOS/commit/e639f4629211a8ea60f9b1da1e1bb7f03c5e707a))
* **settings:** make copy buttons work over plain HTTP ([4a19c87](https://github.com/highaltidude/FermentOS/commit/4a19c8723cf1da81dc08a0325838ca713a08a639))

## [1.8.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.7.0...fermentos-v1.8.0) (2026-10-03)


### Features

* **https:** turn HTTPS on from Settings ([bb48a1f](https://github.com/highaltidude/FermentOS/commit/bb48a1f88e4a4de70e1a0e65e6ee8b48618ebe91))

## [1.7.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.6.0...fermentos-v1.7.0) (2026-10-03)


### Features

* **boil:** boil timer with hop-addition alerts and a Start Boil launch shortcut ([ea03b95](https://github.com/highaltidude/FermentOS/commit/ea03b95e43b82236794e58a15964e3f2cacde952))
* **https:** optional Caddy overlay with a local CA for HTTPS ([9a8c22c](https://github.com/highaltidude/FermentOS/commit/9a8c22c6686355ba9e52a06166052b549572e200))
* **recipes:** optional conditioning temperature range for alerts ([2a71ca0](https://github.com/highaltidude/FermentOS/commit/2a71ca0c8ca0c5f5932c93da62a87cbfc24a5ca6))


### Bug Fixes

* **alerts:** only flag a stall after 24 hours of flat readings ([e620d87](https://github.com/highaltidude/FermentOS/commit/e620d8786733672554754892049aba0883ae1896))
* **alerts:** send the stall alert once per batch, only while fermenting ([2d247ea](https://github.com/highaltidude/FermentOS/commit/2d247ea3eebd21e2d07c52007ef7ddd0442fb614))
* **auth:** exempt HA, iSpindel and recovery endpoints under API lockdown ([4c8f087](https://github.com/highaltidude/FermentOS/commit/4c8f087de47bf24392da0e94b31fc32aac09300f))
* **backup:** make restore work again, atomically, and keep the database password out of errors ([c9d6cbc](https://github.com/highaltidude/FermentOS/commit/c9d6cbcd40079dbe3d51afeb2afbd3e825a8481e))
* **ci:** re-anchor beta after its own version ships on main ([5b97a0f](https://github.com/highaltidude/FermentOS/commit/5b97a0f011d212193509b9eb64bc49852c132778))
* **deps:** update dependencies to clear security alerts ([6b3154a](https://github.com/highaltidude/FermentOS/commit/6b3154a52d3bb89388cf719488e79715e2c46e1b))
* **https:** let the Docker COMPOSE_FILE setting work on Windows ([9fa827e](https://github.com/highaltidude/FermentOS/commit/9fa827e7dc2a689e669874cb1addbc1d5b1ba508))
* move the Docker image and installer to Node 24, as Node 20 is end-of-life ([1606bd2](https://github.com/highaltidude/FermentOS/commit/1606bd2cb07491cfb7b02023bb0a3df804a41290))
* **notifications:** keep alert types off when all are unchecked ([f86d3bf](https://github.com/highaltidude/FermentOS/commit/f86d3bfc1ee08d621f18d3809ab02030dc81f85f))
* **recipes:** let boil and whirlpool additions have a time ([efa7e49](https://github.com/highaltidude/FermentOS/commit/efa7e4979c8999a1be02bb4c825156bc074415f1))

## [1.6.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.5.1...fermentos-v1.6.0) (2026-09-21)


### Features

* **brew-log:** record whether a batch was kegged or bottled ([6176975](https://github.com/highaltidude/FermentOS/commit/61769754dc736a5ef7818369313d985c6fafe008))


### Bug Fixes

* **settings:** cap the local backups list at five rows ([0410c5b](https://github.com/highaltidude/FermentOS/commit/0410c5b852528857422930b620dfaa1511220943))

## [1.5.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.5.0...fermentos-v1.5.1) (2026-09-13)


### Bug Fixes

* **backup:** write local backups to a path that exists in Docker ([e0310b1](https://github.com/highaltidude/FermentOS/commit/e0310b16b2665d78b9e1fb26d5f427ebb06ccf98)), closes [#155](https://github.com/highaltidude/FermentOS/issues/155)
* **ci:** publish the beta anchor as a release so changelogs stay scoped ([d95e8f2](https://github.com/highaltidude/FermentOS/commit/d95e8f221fe8192e93f8f361f2db977b495c1cbd))
* **settings:** report the installed version instead of the newest release ([cba3d50](https://github.com/highaltidude/FermentOS/commit/cba3d5012799014dcedcb99ad6ad91091f689abc))

## [1.5.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.4.0...fermentos-v1.5.0) (2026-09-13)


### Features

* **alerts:** notify on brew alerts over ntfy or webhook ([0023661](https://github.com/highaltidude/FermentOS/commit/002366118230d183a8532281e559c65acf24eeae)), closes [#149](https://github.com/highaltidude/FermentOS/issues/149)
* **alerts:** separate re-notify interval for temperature alerts ([ffa64e3](https://github.com/highaltidude/FermentOS/commit/ffa64e391cf7e48db463d909a7ee8e3462c4c90c))
* **pwa:** make FermentOS installable to the home screen ([c777c0e](https://github.com/highaltidude/FermentOS/commit/c777c0ed1bce3325149663df29d4e163de67a75d))


### Bug Fixes

* **api-server:** 404 missing static assets instead of serving the app shell ([8ddb86a](https://github.com/highaltidude/FermentOS/commit/8ddb86a623f481561ccfad4a7b5f8b5bed2c9ae9)), closes [#147](https://github.com/highaltidude/FermentOS/issues/147)
* **api-server:** keep the audit classifier importable without a database ([2fd0a9d](https://github.com/highaltidude/FermentOS/commit/2fd0a9db620923b046d885f80509c8eef3d17a54))
* **backup:** enforce the audit coverage gate on the server ([a86cc20](https://github.com/highaltidude/FermentOS/commit/a86cc20c5a9e30138d7c8bc33d6a6021f5379d57))
* **db:** drop the legacy brew_sessions.rating column ([3182aea](https://github.com/highaltidude/FermentOS/commit/3182aea604d3410000d7c480babb175907ea9e25)), closes [#148](https://github.com/highaltidude/FermentOS/issues/148)
* **docker:** install the postgres client major that matches the server ([41c5bf0](https://github.com/highaltidude/FermentOS/commit/41c5bf03701ccab612d022db89cf86ee5b28bf13)), closes [#153](https://github.com/highaltidude/FermentOS/issues/153)

## [1.4.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.3.0...fermentos-v1.4.0) (2026-08-26)


### Features

* **brew-sessions:** add tasting scorecard with 1-10 overall rating ([83b9808](https://github.com/highaltidude/FermentOS/commit/83b980876c82465ca0788e334956d171b45fcf1e))
* **brew-sessions:** replace inline rating form with guided walkthrough ([e0fd77e](https://github.com/highaltidude/FermentOS/commit/e0fd77e370e71f79b7630ebba4380131c92a5177))

## [1.3.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.2.2...fermentos-v1.3.0) (2026-08-25)


### Features

* **settings:** show release version instead of commit as primary label ([d49c858](https://github.com/highaltidude/FermentOS/commit/d49c858827568817de0ea5aa2b9b69eaa2cc03e8))

## [1.2.2](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.2.1...fermentos-v1.2.2) (2026-08-20)


### Bug Fixes

* **system-health:** split disk and temperature into separate trend charts ([64d261c](https://github.com/highaltidude/FermentOS/commit/64d261c247daf8706585ab432f6d20438395c859))

## [1.2.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.2.0...fermentos-v1.2.1) (2026-08-13)


### Bug Fixes

* **ci:** use a PAT for beta sync so pushes cascade to release-beta ([d385882](https://github.com/highaltidude/FermentOS/commit/d38588282746c777b058b26f3d59c558b7cc1167))

## [1.2.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.1.2...fermentos-v1.2.0) (2026-08-13)


### Features

* **system-health:** plain-language status, history trends, and global alert indicator ([73846e0](https://github.com/highaltidude/FermentOS/commit/73846e0373ffe4d040b17aaba6657f836faea020))


### Bug Fixes

* **ci:** anchor beta prerelease version to main after each sync ([ffd4614](https://github.com/highaltidude/FermentOS/commit/ffd4614743ee7d4dcf7cf1cec6fe63c03dea4a9e))

## [1.1.2](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.1.1...fermentos-v1.1.2) (2026-08-12)


### Bug Fixes

* **settings:** declutter the app updates panel ([f6a6182](https://github.com/highaltidude/FermentOS/commit/f6a618257a7fbecb507f4bf491b1d259e723c68d))

## [1.1.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.1.0...fermentos-v1.1.1) (2026-08-06)


### Bug Fixes

* **admin:** correct release-notes newer-than-current flag and hide cross-channel prereleases ([7157560](https://github.com/highaltidude/FermentOS/commit/7157560598199dff5b528db56c03f702a617d7d6))

## [1.1.0](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.0.1...fermentos-v1.1.0) (2026-08-06)


### Features

* **inventory:** add cost per unit to ingredients ([8cdb841](https://github.com/highaltidude/FermentOS/commit/8cdb8415af09bd060c7088a2cc66293da24ee57b))


### Bug Fixes

* **settings:** correct stale Home Assistant integration docs ([40845e8](https://github.com/highaltidude/FermentOS/commit/40845e851f963a9207d9a76bf83b9baac9dea335))

## [1.0.1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.0.0...fermentos-v1.0.1) (2026-07-25)


### Bug Fixes

* stop beta and main release-please from colliding on shared files ([#113](https://github.com/highaltidude/FermentOS/issues/113)) ([3a8a025](https://github.com/highaltidude/FermentOS/commit/3a8a025d769939d94bab873a6a4c8f7fd05012df))

## 1.0.0 (2026-07-25)


### Features

* add /api/ha/status endpoint with full telemetry and fermentation insights ([#55](https://github.com/highaltidude/FermentOS/issues/55)) ([ffa986b](https://github.com/highaltidude/FermentOS/commit/ffa986b56902758b784485281bfb3707f93fbd25))
* add background update checker with 24h toast notification ([#58](https://github.com/highaltidude/FermentOS/issues/58)) ([43fdeb9](https://github.com/highaltidude/FermentOS/commit/43fdeb96c1e11a1e83fc123d44d361952b48a63c))
* add Calculators page with coming soon placeholder ([#68](https://github.com/highaltidude/FermentOS/issues/68)) ([7054c69](https://github.com/highaltidude/FermentOS/commit/7054c69bd92f3d319116b531b04f687222d1f4ca))
* add configurable reading retention with nightly cleanup ([#45](https://github.com/highaltidude/FermentOS/issues/45)) ([ea35ec5](https://github.com/highaltidude/FermentOS/commit/ea35ec5ddf60e56426b4fa9a4a571c2612cd0e05))
* add copy to clipboard button for commit hash in App Updates ([#63](https://github.com/highaltidude/FermentOS/issues/63)) ([ef77b59](https://github.com/highaltidude/FermentOS/commit/ef77b5907c9bb49af4f190c7d61d47b5c85550fe))
* add days in current stage and live sensor panel to dashboard ([#78](https://github.com/highaltidude/FermentOS/issues/78)) ([b878469](https://github.com/highaltidude/FermentOS/commit/b878469a6d5b60f2d5f9c7d5b97d1cd272f829cc))
* add Docker Compose support for NAS, mini PC, and VM installs ([#51](https://github.com/highaltidude/FermentOS/issues/51)) ([f114c15](https://github.com/highaltidude/FermentOS/commit/f114c15e094b969c61eb9d3b3d9cc32ac2b15283))
* add docker-install.sh with interactive port prompt ([5fd8c9f](https://github.com/highaltidude/FermentOS/commit/5fd8c9fe165651f021806f252bdb151e5f6f8f4c))
* add estimated ABV to dashboard active brew cards and iSpindel tile ([#73](https://github.com/highaltidude/FermentOS/issues/73)) ([375b3a1](https://github.com/highaltidude/FermentOS/commit/375b3a1a795fc2de4ae50ecd769c2e3a0bf7f1eb))
* add global Express error handler middleware ([#38](https://github.com/highaltidude/FermentOS/issues/38)) ([c9538e2](https://github.com/highaltidude/FermentOS/commit/c9538e262608348f6b01d8a3034f436a9a28bd9c))
* add inline OG capture prompt on brew day ([#82](https://github.com/highaltidude/FermentOS/issues/82)) ([ac4d7d2](https://github.com/highaltidude/FermentOS/commit/ac4d7d2119147a4f4b6b05809e9be7f5d02d7468))
* add read/write scope to API tokens ([#43](https://github.com/highaltidude/FermentOS/issues/43)) ([184b580](https://github.com/highaltidude/FermentOS/commit/184b580e23117151d1a89007c15e512f932bfe20))
* add rename device option to iSpindel device cards ([#56](https://github.com/highaltidude/FermentOS/issues/56)) ([61f3855](https://github.com/highaltidude/FermentOS/commit/61f3855629643a9c7cf4609f797fdc077f59ea96))
* add scope selector and badge to API token UI ([#44](https://github.com/highaltidude/FermentOS/issues/44)) ([8bc4c45](https://github.com/highaltidude/FermentOS/commit/8bc4c45fe342d123dff792f94f789b3c771f1690))
* add SFTP-to-local fallback for scheduled backups ([#90](https://github.com/highaltidude/FermentOS/issues/90)) ([099f5f3](https://github.com/highaltidude/FermentOS/commit/099f5f3cd1bbcc1b4326824d9004b9b60af08a25))
* Add source indicator and filter to Fermentation Readings ([#35](https://github.com/highaltidude/FermentOS/issues/35)) ([07a03c5](https://github.com/highaltidude/FermentOS/commit/07a03c51e31cf5368fe58a8cbc11f1d25aa7193a))
* add unassigned iSpindel banner on active brew session ([#83](https://github.com/highaltidude/FermentOS/issues/83)) ([d34b2d3](https://github.com/highaltidude/FermentOS/commit/d34b2d384b5559452ab1f797611a6f7c96a9036c))
* auto-calculate ABV when session is marked as packaged ([#76](https://github.com/highaltidude/FermentOS/issues/76)) ([d8ce908](https://github.com/highaltidude/FermentOS/commit/d8ce908b96557356c1a0b8d931a038ee5aee232e))
* auto-unassign sensor devices when brew session is marked packaged ([#96](https://github.com/highaltidude/FermentOS/issues/96)) ([6a992a8](https://github.com/highaltidude/FermentOS/commit/6a992a82a6e71e3bb825999ccb14758051964ef9))
* collapse fermentation readings by default with configurable count in settings ([#57](https://github.com/highaltidude/FermentOS/issues/57)) ([db7dd11](https://github.com/highaltidude/FermentOS/commit/db7dd11aa181a3e7057577d8fc2bbbda1e56dfa2))
* dark theme as default + warm charcoal palette polish ([#25](https://github.com/highaltidude/FermentOS/issues/25)) ([4c60d58](https://github.com/highaltidude/FermentOS/commit/4c60d58bc9c1cdb1b60dd11d22fc597f7d4d9d61))
* detect Docker and adapt system management UI ([3843d41](https://github.com/highaltidude/FermentOS/commit/3843d414a58671a2100e21c30fe04c507a7e43d7))
* fermentation temp range alerts and ideal temp deviation tracking ([#95](https://github.com/highaltidude/FermentOS/issues/95)) ([7db41c4](https://github.com/highaltidude/FermentOS/commit/7db41c4eac7d5c208c911408df38cf2cf95db9ec))
* Home Assistant REST sensor endpoint at /api/ha/status ([#23](https://github.com/highaltidude/FermentOS/issues/23)) ([e924e18](https://github.com/highaltidude/FermentOS/commit/e924e187904dac0491795df1f261c98c9e614d1d))
* improve update progress display with step indicators and live log output ([#64](https://github.com/highaltidude/FermentOS/issues/64)) ([11c6290](https://github.com/highaltidude/FermentOS/commit/11c62904d3cf4ba05ab4ac4d066f9b0d26a2f607))
* ingredient autocomplete when adding to recipes ([4e8f176](https://github.com/highaltidude/FermentOS/commit/4e8f1765715d90ede0027641e804e48217188039))
* native iSpindel integration (sensor ingest pipeline) ([3495011](https://github.com/highaltidude/FermentOS/commit/34950119c2f0b0ca56fa112de50f6272ff72aaa8))
* native iSpindel integration (sensor ingest pipeline) ([#26](https://github.com/highaltidude/FermentOS/issues/26)) ([#27](https://github.com/highaltidude/FermentOS/issues/27)) ([23d17f5](https://github.com/highaltidude/FermentOS/commit/23d17f5d9615146ac1a2c616bc837c32dc64f66b))
* per-brew fermentation temperature range alerts ([#94](https://github.com/highaltidude/FermentOS/issues/94)) ([066b8d5](https://github.com/highaltidude/FermentOS/commit/066b8d591cbd666a2f7d445ce87d2e55de8a7176))
* Settings → Backups — Local Backup Browser + Backup Audit ([#22](https://github.com/highaltidude/FermentOS/issues/22)) ([24faf53](https://github.com/highaltidude/FermentOS/commit/24faf531aa947f402bc05c1c616182e0e4e661f1))
* show conditioning nudge when fermentation appears complete ([#80](https://github.com/highaltidude/FermentOS/issues/80)) ([c9f0d59](https://github.com/highaltidude/FermentOS/commit/c9f0d5987e48562eafb588cb176f1a57ea9811a4))
* show hostname in Health card ([#70](https://github.com/highaltidude/FermentOS/issues/70)) ([bf44ea9](https://github.com/highaltidude/FermentOS/commit/bf44ea949f586c9f26cd475b2fb44adf4388ba6c))
* show relative deployed time in App Updates card ([#66](https://github.com/highaltidude/FermentOS/issues/66)) ([052dd5a](https://github.com/highaltidude/FermentOS/commit/052dd5a91fc6b19a38bb313c68674868185882cf))
* unit system preference + inventory unit dropdown ([0865325](https://github.com/highaltidude/FermentOS/commit/0865325a4b6749b6de47909481a6093acab6464d))


### Bug Fixes

* abort verifying phase poll loop when update completes ([#69](https://github.com/highaltidude/FermentOS/issues/69)) ([de82cde](https://github.com/highaltidude/FermentOS/commit/de82cdef3e0f9f23b259a449661a008990568481))
* add `and` to drizzle-orm import in recipes route ([#40](https://github.com/highaltidude/FermentOS/issues/40)) ([88c47b6](https://github.com/highaltidude/FermentOS/commit/88c47b6f75f39c560ff01e136adc7b8bf0dd8496))
* add sensor tables to backup registry ([#28](https://github.com/highaltidude/FermentOS/issues/28)) ([22162fb](https://github.com/highaltidude/FermentOS/commit/22162fba8986e8cc8240e6a46150c1591b10f699))
* add verifying phase to update progress bar before showing Reload button ([#59](https://github.com/highaltidude/FermentOS/issues/59)) ([c3861a9](https://github.com/highaltidude/FermentOS/commit/c3861a9cfe5b499358db8be48b2f9257560aa4b1))
* auto-rollback to previous commit if build fails during update ([#46](https://github.com/highaltidude/FermentOS/issues/46)) ([56e1698](https://github.com/highaltidude/FermentOS/commit/56e1698d4786db1c6f4dc6672acba2cbaa51a2f7))
* auto-sync git repo before docker build in install script ([#86](https://github.com/highaltidude/FermentOS/issues/86)) ([eacfa2d](https://github.com/highaltidude/FermentOS/commit/eacfa2db124c07e18098da1eef0b911c33012c47))
* backup and restore .env during install to prevent data loss ([#53](https://github.com/highaltidude/FermentOS/issues/53)) ([39d5c36](https://github.com/highaltidude/FermentOS/commit/39d5c36c37c6fc8d08e3d4ec03cd11be330e2d74))
* defer Reload now button until server confirms ready after update ([#67](https://github.com/highaltidude/FermentOS/issues/67)) ([92eb2c6](https://github.com/highaltidude/FermentOS/commit/92eb2c6fa095221378f17200eb96d05483de2c70))
* docker enhancements ([40ba35c](https://github.com/highaltidude/FermentOS/commit/40ba35ce8858d63fe7685ad65b2ad3725460cfee))
* hide live sensor card when device is unassigned from brew session ([#97](https://github.com/highaltidude/FermentOS/issues/97)) ([6d77d2e](https://github.com/highaltidude/FermentOS/commit/6d77d2e84b239e00a7fc3217a3dfead683f75e65))
* install postgresql-client in Docker runner stage for pg_dump and psql ([#91](https://github.com/highaltidude/FermentOS/issues/91)) ([9f3108e](https://github.com/highaltidude/FermentOS/commit/9f3108e6570a10d73f2e17d892b4ffab9b1d54c4))
* iSpindel brew telemetry uses assignment time windows, not brewSessionId ([#33](https://github.com/highaltidude/FermentOS/issues/33)) ([f69b4a3](https://github.com/highaltidude/FermentOS/commit/f69b4a315a492f06b1f7c821fadaad5a2d96d3cc))
* prevent file permission changes from blocking GUI updates ([#49](https://github.com/highaltidude/FermentOS/issues/49)) ([d04d2df](https://github.com/highaltidude/FermentOS/commit/d04d2df556619020ef80ae794cd5a68041666638))
* prevent file permission changes from blocking GUI updates ([#50](https://github.com/highaltidude/FermentOS/issues/50)) ([04cb935](https://github.com/highaltidude/FermentOS/commit/04cb935743ae871b57e9723dc8172455cbf0d39a))
* prevent premature auto-advance to conditioning when iSpindel gravity rises during normalization ([#100](https://github.com/highaltidude/FermentOS/issues/100)) ([21d3506](https://github.com/highaltidude/FermentOS/commit/21d350644c3a9200a911acf915cc5734a0f1a322))
* push brew session filtering to DB layer with proper ordering ([#36](https://github.com/highaltidude/FermentOS/issues/36)) ([0fc17c5](https://github.com/highaltidude/FermentOS/commit/0fc17c5ba4eb1cd7fa3751fd7b3822e8358324cb))
* raise backup retention clamp from 30 to 60 days ([#89](https://github.com/highaltidude/FermentOS/issues/89)) ([c5a8ba0](https://github.com/highaltidude/FermentOS/commit/c5a8ba088c6af68aa52e273775f0222b6625931d))
* refresh audit coverage on demand; prevent stale 79% on App Updates ([#29](https://github.com/highaltidude/FermentOS/issues/29)) ([4140b8a](https://github.com/highaltidude/FermentOS/commit/4140b8a144e9bc15e615f414e74181718981e5c3))
* remove doubled /integrations prefix from iSpindel route handlers ([#30](https://github.com/highaltidude/FermentOS/issues/30)) ([6079809](https://github.com/highaltidude/FermentOS/commit/6079809e1d8cf2d0a3ffa1348040bc7bd8dc8af1))
* remove duplicate git reset in update.sh ([#54](https://github.com/highaltidude/FermentOS/issues/54)) ([0b05983](https://github.com/highaltidude/FermentOS/commit/0b059833be25a94a9a0cf34e871213b981ffa4b2))
* remove git clean -fd from update script ([#52](https://github.com/highaltidude/FermentOS/issues/52)) ([0068083](https://github.com/highaltidude/FermentOS/commit/00680831dfeecbdd1c8474503a2fb6e0f2390a67))
* remove redundant git pull from UI update instructions ([#87](https://github.com/highaltidude/FermentOS/issues/87)) ([5ab139b](https://github.com/highaltidude/FermentOS/commit/5ab139bff39cb7134ecd835d6022e872ed7c39f5))
* run drizzle migrations between schema wipe and data replay on restore ([#92](https://github.com/highaltidude/FermentOS/issues/92)) ([950d0e4](https://github.com/highaltidude/FermentOS/commit/950d0e4444377b2b46f9b3a16b380176995bea56))
* show update progress UI immediately with placeholder text during verifying phase ([#71](https://github.com/highaltidude/FermentOS/issues/71)) ([456d2de](https://github.com/highaltidude/FermentOS/commit/456d2dec5985bfce101188b4d2b648b2ae0eda44))
* skip fermentation reading mirror for packaged brew sessions ([#93](https://github.com/highaltidude/FermentOS/issues/93)) ([d795d11](https://github.com/highaltidude/FermentOS/commit/d795d117fa2a275b76947c54cec7741bbc0f5e6e))
* suppress temp out of range toast when sensor device is inactive ([#98](https://github.com/highaltidude/FermentOS/issues/98)) ([858a11b](https://github.com/highaltidude/FermentOS/commit/858a11b7b21ccf125922c0205e127d07eaedfde3))
* unlink sensor reading from brew session when fermentation reading is deleted ([#81](https://github.com/highaltidude/FermentOS/issues/81)) ([2c4e66f](https://github.com/highaltidude/FermentOS/commit/2c4e66f79ae2cfe67feb834a283f674e8130bdce))
* use timestamptz for all event timestamps, fix frontend date parsing ([94ccfbc](https://github.com/highaltidude/FermentOS/commit/94ccfbcf31f78bd96d3ba0761bedeb2cd4229328))
* use timestamptz for all event timestamps, fix frontend date parsing ([00bb8cb](https://github.com/highaltidude/FermentOS/commit/00bb8cbfa42c3310dc0fbee82fbf37411cd7fd91))
* wait for clean API state before reloading after update ([#61](https://github.com/highaltidude/FermentOS/issues/61)) ([add465c](https://github.com/highaltidude/FermentOS/commit/add465ce8c28709b8b51aa6d7ff99f1783eb9f49))
