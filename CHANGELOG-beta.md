# Changelog

## [1.22.0-beta2](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.22.0-beta1...fermentos-v1.22.0-beta2) (2026-12-20)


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

## [1.6.0-beta1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.5.1-beta1...fermentos-v1.6.0-beta1) (2026-09-21)


### Features

* **brew-log:** record whether a batch was kegged or bottled ([6176975](https://github.com/highaltidude/FermentOS/commit/61769754dc736a5ef7818369313d985c6fafe008))


### Bug Fixes

* **settings:** cap the local backups list at five rows ([0410c5b](https://github.com/highaltidude/FermentOS/commit/0410c5b852528857422930b620dfaa1511220943))

## [1.5.0-beta2](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.5.0-beta1...fermentos-v1.5.0-beta2) (2026-09-13)


### Bug Fixes

* **backup:** write local backups to a path that exists in Docker ([e0310b1](https://github.com/highaltidude/FermentOS/commit/e0310b16b2665d78b9e1fb26d5f427ebb06ccf98)), closes [#155](https://github.com/highaltidude/FermentOS/issues/155)
* **ci:** publish the beta anchor as a release so changelogs stay scoped ([d95e8f2](https://github.com/highaltidude/FermentOS/commit/d95e8f221fe8192e93f8f361f2db977b495c1cbd))
* **settings:** report the installed version instead of the newest release ([cba3d50](https://github.com/highaltidude/FermentOS/commit/cba3d5012799014dcedcb99ad6ad91091f689abc))

## [1.4.0-beta3](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.4.0-beta2...fermentos-v1.4.0-beta3) (2026-09-13)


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

## [1.4.0-beta2](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.4.0-beta1...fermentos-v1.4.0-beta2) (2026-08-26)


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
* **brew-sessions:** add tasting scorecard with 1-10 overall rating ([83b9808](https://github.com/highaltidude/FermentOS/commit/83b980876c82465ca0788e334956d171b45fcf1e))
* **brew-sessions:** replace inline rating form with guided walkthrough ([e0fd77e](https://github.com/highaltidude/FermentOS/commit/e0fd77e370e71f79b7630ebba4380131c92a5177))
* collapse fermentation readings by default with configurable count in settings ([#57](https://github.com/highaltidude/FermentOS/issues/57)) ([db7dd11](https://github.com/highaltidude/FermentOS/commit/db7dd11aa181a3e7057577d8fc2bbbda1e56dfa2))
* dark theme as default + warm charcoal palette polish ([#25](https://github.com/highaltidude/FermentOS/issues/25)) ([4c60d58](https://github.com/highaltidude/FermentOS/commit/4c60d58bc9c1cdb1b60dd11d22fc597f7d4d9d61))
* detect Docker and adapt system management UI ([3843d41](https://github.com/highaltidude/FermentOS/commit/3843d414a58671a2100e21c30fe04c507a7e43d7))
* fermentation temp range alerts and ideal temp deviation tracking ([#95](https://github.com/highaltidude/FermentOS/issues/95)) ([7db41c4](https://github.com/highaltidude/FermentOS/commit/7db41c4eac7d5c208c911408df38cf2cf95db9ec))
* Home Assistant REST sensor endpoint at /api/ha/status ([#23](https://github.com/highaltidude/FermentOS/issues/23)) ([e924e18](https://github.com/highaltidude/FermentOS/commit/e924e187904dac0491795df1f261c98c9e614d1d))
* improve update progress display with step indicators and live log output ([#64](https://github.com/highaltidude/FermentOS/issues/64)) ([11c6290](https://github.com/highaltidude/FermentOS/commit/11c62904d3cf4ba05ab4ac4d066f9b0d26a2f607))
* ingredient autocomplete when adding to recipes ([4e8f176](https://github.com/highaltidude/FermentOS/commit/4e8f1765715d90ede0027641e804e48217188039))
* **inventory:** add cost per unit to ingredients ([8cdb841](https://github.com/highaltidude/FermentOS/commit/8cdb8415af09bd060c7088a2cc66293da24ee57b))
* **inventory:** add cost per unit to ingredients ([57aa901](https://github.com/highaltidude/FermentOS/commit/57aa90118518bf3a826934e61df9fc2df30662c3))
* native iSpindel integration (sensor ingest pipeline) ([3495011](https://github.com/highaltidude/FermentOS/commit/34950119c2f0b0ca56fa112de50f6272ff72aaa8))
* native iSpindel integration (sensor ingest pipeline) ([#26](https://github.com/highaltidude/FermentOS/issues/26)) ([#27](https://github.com/highaltidude/FermentOS/issues/27)) ([23d17f5](https://github.com/highaltidude/FermentOS/commit/23d17f5d9615146ac1a2c616bc837c32dc64f66b))
* per-brew fermentation temperature range alerts ([#94](https://github.com/highaltidude/FermentOS/issues/94)) ([066b8d5](https://github.com/highaltidude/FermentOS/commit/066b8d591cbd666a2f7d445ce87d2e55de8a7176))
* Settings → Backups — Local Backup Browser + Backup Audit ([#22](https://github.com/highaltidude/FermentOS/issues/22)) ([24faf53](https://github.com/highaltidude/FermentOS/commit/24faf531aa947f402bc05c1c616182e0e4e661f1))
* **settings:** show release version instead of commit as primary label ([d49c858](https://github.com/highaltidude/FermentOS/commit/d49c858827568817de0ea5aa2b9b69eaa2cc03e8))
* show conditioning nudge when fermentation appears complete ([#80](https://github.com/highaltidude/FermentOS/issues/80)) ([c9f0d59](https://github.com/highaltidude/FermentOS/commit/c9f0d5987e48562eafb588cb176f1a57ea9811a4))
* show hostname in Health card ([#70](https://github.com/highaltidude/FermentOS/issues/70)) ([bf44ea9](https://github.com/highaltidude/FermentOS/commit/bf44ea949f586c9f26cd475b2fb44adf4388ba6c))
* show relative deployed time in App Updates card ([#66](https://github.com/highaltidude/FermentOS/issues/66)) ([052dd5a](https://github.com/highaltidude/FermentOS/commit/052dd5a91fc6b19a38bb313c68674868185882cf))
* **system-health:** plain-language status, history trends, and global alert indicator ([73846e0](https://github.com/highaltidude/FermentOS/commit/73846e0373ffe4d040b17aaba6657f836faea020))
* unit system preference + inventory unit dropdown ([0865325](https://github.com/highaltidude/FermentOS/commit/0865325a4b6749b6de47909481a6093acab6464d))


### Bug Fixes

* abort verifying phase poll loop when update completes ([#69](https://github.com/highaltidude/FermentOS/issues/69)) ([de82cde](https://github.com/highaltidude/FermentOS/commit/de82cdef3e0f9f23b259a449661a008990568481))
* add `and` to drizzle-orm import in recipes route ([#40](https://github.com/highaltidude/FermentOS/issues/40)) ([88c47b6](https://github.com/highaltidude/FermentOS/commit/88c47b6f75f39c560ff01e136adc7b8bf0dd8496))
* add sensor tables to backup registry ([#28](https://github.com/highaltidude/FermentOS/issues/28)) ([22162fb](https://github.com/highaltidude/FermentOS/commit/22162fba8986e8cc8240e6a46150c1591b10f699))
* add verifying phase to update progress bar before showing Reload button ([#59](https://github.com/highaltidude/FermentOS/issues/59)) ([c3861a9](https://github.com/highaltidude/FermentOS/commit/c3861a9cfe5b499358db8be48b2f9257560aa4b1))
* **admin:** correct release-notes newer-than-current flag and hide cross-channel prereleases ([7157560](https://github.com/highaltidude/FermentOS/commit/7157560598199dff5b528db56c03f702a617d7d6))
* auto-rollback to previous commit if build fails during update ([#46](https://github.com/highaltidude/FermentOS/issues/46)) ([56e1698](https://github.com/highaltidude/FermentOS/commit/56e1698d4786db1c6f4dc6672acba2cbaa51a2f7))
* auto-sync git repo before docker build in install script ([#86](https://github.com/highaltidude/FermentOS/issues/86)) ([eacfa2d](https://github.com/highaltidude/FermentOS/commit/eacfa2db124c07e18098da1eef0b911c33012c47))
* backup and restore .env during install to prevent data loss ([#53](https://github.com/highaltidude/FermentOS/issues/53)) ([39d5c36](https://github.com/highaltidude/FermentOS/commit/39d5c36c37c6fc8d08e3d4ec03cd11be330e2d74))
* **ci:** anchor beta prerelease version to main after each sync ([ffd4614](https://github.com/highaltidude/FermentOS/commit/ffd4614743ee7d4dcf7cf1cec6fe63c03dea4a9e))
* **ci:** use a PAT for beta sync so pushes cascade to release-beta ([d385882](https://github.com/highaltidude/FermentOS/commit/d38588282746c777b058b26f3d59c558b7cc1167))
* default PORT/BASE_PATH in mockup-sandbox vite config instead of throwing ([#103](https://github.com/highaltidude/FermentOS/issues/103)) ([36f9b14](https://github.com/highaltidude/FermentOS/commit/36f9b14a3b3f151f1f6170529e0867be289df3ef))
* defer Reload now button until server confirms ready after update ([#67](https://github.com/highaltidude/FermentOS/issues/67)) ([92eb2c6](https://github.com/highaltidude/FermentOS/commit/92eb2c6fa095221378f17200eb96d05483de2c70))
* docker enhancements ([40ba35c](https://github.com/highaltidude/FermentOS/commit/40ba35ce8858d63fe7685ad65b2ad3725460cfee))
* hide live sensor card when device is unassigned from brew session ([#97](https://github.com/highaltidude/FermentOS/issues/97)) ([6d77d2e](https://github.com/highaltidude/FermentOS/commit/6d77d2e84b239e00a7fc3217a3dfead683f75e65))
* install postgresql-client in Docker runner stage for pg_dump and psql ([#91](https://github.com/highaltidude/FermentOS/issues/91)) ([9f3108e](https://github.com/highaltidude/FermentOS/commit/9f3108e6570a10d73f2e17d892b4ffab9b1d54c4))
* iSpindel brew telemetry uses assignment time windows, not brewSessionId ([#33](https://github.com/highaltidude/FermentOS/issues/33)) ([f69b4a3](https://github.com/highaltidude/FermentOS/commit/f69b4a315a492f06b1f7c821fadaad5a2d96d3cc))
* nest prerelease config under packages, add main-&gt;beta sync workflow ([#107](https://github.com/highaltidude/FermentOS/issues/107)) ([3a367b0](https://github.com/highaltidude/FermentOS/commit/3a367b05fa79feff3c6bfed7f47ba8307e331c99))
* pin beta's first release to 1.0.0-beta1 via initial-version ([#111](https://github.com/highaltidude/FermentOS/issues/111)) ([fdc7d56](https://github.com/highaltidude/FermentOS/commit/fdc7d56b9011c031386428a1278cfc5223403955))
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
* select prerelease versioning strategy for beta so tags don't collide with main ([#109](https://github.com/highaltidude/FermentOS/issues/109)) ([d10c56d](https://github.com/highaltidude/FermentOS/commit/d10c56dd796c0a373e3191980f59d96409e8b616))
* **settings:** correct stale Home Assistant integration docs ([40845e8](https://github.com/highaltidude/FermentOS/commit/40845e851f963a9207d9a76bf83b9baac9dea335))
* **settings:** correct stale Home Assistant integration docs ([693a188](https://github.com/highaltidude/FermentOS/commit/693a1881fe86cd11da3be25e258aed3636032ca0))
* **settings:** declutter the app updates panel ([f6a6182](https://github.com/highaltidude/FermentOS/commit/f6a618257a7fbecb507f4bf491b1d259e723c68d))
* show update progress UI immediately with placeholder text during verifying phase ([#71](https://github.com/highaltidude/FermentOS/issues/71)) ([456d2de](https://github.com/highaltidude/FermentOS/commit/456d2dec5985bfce101188b4d2b648b2ae0eda44))
* skip fermentation reading mirror for packaged brew sessions ([#93](https://github.com/highaltidude/FermentOS/issues/93)) ([d795d11](https://github.com/highaltidude/FermentOS/commit/d795d117fa2a275b76947c54cec7741bbc0f5e6e))
* stop beta and main release-please from colliding on shared files ([#113](https://github.com/highaltidude/FermentOS/issues/113)) ([3a8a025](https://github.com/highaltidude/FermentOS/commit/3a8a025d769939d94bab873a6a4c8f7fd05012df))
* suppress temp out of range toast when sensor device is inactive ([#98](https://github.com/highaltidude/FermentOS/issues/98)) ([858a11b](https://github.com/highaltidude/FermentOS/commit/858a11b7b21ccf125922c0205e127d07eaedfde3))
* sync generated API client with OpenAPI spec, fix stale reload handler ([#102](https://github.com/highaltidude/FermentOS/issues/102)) ([505ab0b](https://github.com/highaltidude/FermentOS/commit/505ab0b285890826d859d503eff76425b8885c8c))
* **system-health:** split disk and temperature into separate trend charts ([64d261c](https://github.com/highaltidude/FermentOS/commit/64d261c247daf8706585ab432f6d20438395c859))
* unlink sensor reading from brew session when fermentation reading is deleted ([#81](https://github.com/highaltidude/FermentOS/issues/81)) ([2c4e66f](https://github.com/highaltidude/FermentOS/commit/2c4e66f79ae2cfe67feb834a283f674e8130bdce))
* use timestamptz for all event timestamps, fix frontend date parsing ([94ccfbc](https://github.com/highaltidude/FermentOS/commit/94ccfbcf31f78bd96d3ba0761bedeb2cd4229328))
* use timestamptz for all event timestamps, fix frontend date parsing ([00bb8cb](https://github.com/highaltidude/FermentOS/commit/00bb8cbfa42c3310dc0fbee82fbf37411cd7fd91))
* wait for clean API state before reloading after update ([#61](https://github.com/highaltidude/FermentOS/issues/61)) ([add465c](https://github.com/highaltidude/FermentOS/commit/add465ce8c28709b8b51aa6d7ff99f1783eb9f49))

## [1.3.0-beta3](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.3.0-beta2...fermentos-v1.3.0-beta3) (2026-08-26)


### Features

* **brew-sessions:** add tasting scorecard with 1-10 overall rating ([83b9808](https://github.com/highaltidude/FermentOS/commit/83b980876c82465ca0788e334956d171b45fcf1e))
* **brew-sessions:** replace inline rating form with guided walkthrough ([e0fd77e](https://github.com/highaltidude/FermentOS/commit/e0fd77e370e71f79b7630ebba4380131c92a5177))
* **settings:** show release version instead of commit as primary label ([d49c858](https://github.com/highaltidude/FermentOS/commit/d49c858827568817de0ea5aa2b9b69eaa2cc03e8))

## [1.3.0-beta2](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.3.0-beta1...fermentos-v1.3.0-beta2) (2026-08-20)


### Bug Fixes

* **system-health:** split disk and temperature into separate trend charts ([64d261c](https://github.com/highaltidude/FermentOS/commit/64d261c247daf8706585ab432f6d20438395c859))

## [1.3.0-beta1](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.2.1-beta1...fermentos-v1.3.0-beta1) (2026-08-13)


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
* **inventory:** add cost per unit to ingredients ([8cdb841](https://github.com/highaltidude/FermentOS/commit/8cdb8415af09bd060c7088a2cc66293da24ee57b))
* **inventory:** add cost per unit to ingredients ([57aa901](https://github.com/highaltidude/FermentOS/commit/57aa90118518bf3a826934e61df9fc2df30662c3))
* native iSpindel integration (sensor ingest pipeline) ([3495011](https://github.com/highaltidude/FermentOS/commit/34950119c2f0b0ca56fa112de50f6272ff72aaa8))
* native iSpindel integration (sensor ingest pipeline) ([#26](https://github.com/highaltidude/FermentOS/issues/26)) ([#27](https://github.com/highaltidude/FermentOS/issues/27)) ([23d17f5](https://github.com/highaltidude/FermentOS/commit/23d17f5d9615146ac1a2c616bc837c32dc64f66b))
* per-brew fermentation temperature range alerts ([#94](https://github.com/highaltidude/FermentOS/issues/94)) ([066b8d5](https://github.com/highaltidude/FermentOS/commit/066b8d591cbd666a2f7d445ce87d2e55de8a7176))
* Settings → Backups — Local Backup Browser + Backup Audit ([#22](https://github.com/highaltidude/FermentOS/issues/22)) ([24faf53](https://github.com/highaltidude/FermentOS/commit/24faf531aa947f402bc05c1c616182e0e4e661f1))
* show conditioning nudge when fermentation appears complete ([#80](https://github.com/highaltidude/FermentOS/issues/80)) ([c9f0d59](https://github.com/highaltidude/FermentOS/commit/c9f0d5987e48562eafb588cb176f1a57ea9811a4))
* show hostname in Health card ([#70](https://github.com/highaltidude/FermentOS/issues/70)) ([bf44ea9](https://github.com/highaltidude/FermentOS/commit/bf44ea949f586c9f26cd475b2fb44adf4388ba6c))
* show relative deployed time in App Updates card ([#66](https://github.com/highaltidude/FermentOS/issues/66)) ([052dd5a](https://github.com/highaltidude/FermentOS/commit/052dd5a91fc6b19a38bb313c68674868185882cf))
* **system-health:** plain-language status, history trends, and global alert indicator ([73846e0](https://github.com/highaltidude/FermentOS/commit/73846e0373ffe4d040b17aaba6657f836faea020))
* unit system preference + inventory unit dropdown ([0865325](https://github.com/highaltidude/FermentOS/commit/0865325a4b6749b6de47909481a6093acab6464d))


### Bug Fixes

* abort verifying phase poll loop when update completes ([#69](https://github.com/highaltidude/FermentOS/issues/69)) ([de82cde](https://github.com/highaltidude/FermentOS/commit/de82cdef3e0f9f23b259a449661a008990568481))
* add `and` to drizzle-orm import in recipes route ([#40](https://github.com/highaltidude/FermentOS/issues/40)) ([88c47b6](https://github.com/highaltidude/FermentOS/commit/88c47b6f75f39c560ff01e136adc7b8bf0dd8496))
* add sensor tables to backup registry ([#28](https://github.com/highaltidude/FermentOS/issues/28)) ([22162fb](https://github.com/highaltidude/FermentOS/commit/22162fba8986e8cc8240e6a46150c1591b10f699))
* add verifying phase to update progress bar before showing Reload button ([#59](https://github.com/highaltidude/FermentOS/issues/59)) ([c3861a9](https://github.com/highaltidude/FermentOS/commit/c3861a9cfe5b499358db8be48b2f9257560aa4b1))
* **admin:** correct release-notes newer-than-current flag and hide cross-channel prereleases ([7157560](https://github.com/highaltidude/FermentOS/commit/7157560598199dff5b528db56c03f702a617d7d6))
* auto-rollback to previous commit if build fails during update ([#46](https://github.com/highaltidude/FermentOS/issues/46)) ([56e1698](https://github.com/highaltidude/FermentOS/commit/56e1698d4786db1c6f4dc6672acba2cbaa51a2f7))
* auto-sync git repo before docker build in install script ([#86](https://github.com/highaltidude/FermentOS/issues/86)) ([eacfa2d](https://github.com/highaltidude/FermentOS/commit/eacfa2db124c07e18098da1eef0b911c33012c47))
* backup and restore .env during install to prevent data loss ([#53](https://github.com/highaltidude/FermentOS/issues/53)) ([39d5c36](https://github.com/highaltidude/FermentOS/commit/39d5c36c37c6fc8d08e3d4ec03cd11be330e2d74))
* **ci:** anchor beta prerelease version to main after each sync ([ffd4614](https://github.com/highaltidude/FermentOS/commit/ffd4614743ee7d4dcf7cf1cec6fe63c03dea4a9e))
* **ci:** use a PAT for beta sync so pushes cascade to release-beta ([d385882](https://github.com/highaltidude/FermentOS/commit/d38588282746c777b058b26f3d59c558b7cc1167))
* default PORT/BASE_PATH in mockup-sandbox vite config instead of throwing ([#103](https://github.com/highaltidude/FermentOS/issues/103)) ([36f9b14](https://github.com/highaltidude/FermentOS/commit/36f9b14a3b3f151f1f6170529e0867be289df3ef))
* defer Reload now button until server confirms ready after update ([#67](https://github.com/highaltidude/FermentOS/issues/67)) ([92eb2c6](https://github.com/highaltidude/FermentOS/commit/92eb2c6fa095221378f17200eb96d05483de2c70))
* docker enhancements ([40ba35c](https://github.com/highaltidude/FermentOS/commit/40ba35ce8858d63fe7685ad65b2ad3725460cfee))
* hide live sensor card when device is unassigned from brew session ([#97](https://github.com/highaltidude/FermentOS/issues/97)) ([6d77d2e](https://github.com/highaltidude/FermentOS/commit/6d77d2e84b239e00a7fc3217a3dfead683f75e65))
* install postgresql-client in Docker runner stage for pg_dump and psql ([#91](https://github.com/highaltidude/FermentOS/issues/91)) ([9f3108e](https://github.com/highaltidude/FermentOS/commit/9f3108e6570a10d73f2e17d892b4ffab9b1d54c4))
* iSpindel brew telemetry uses assignment time windows, not brewSessionId ([#33](https://github.com/highaltidude/FermentOS/issues/33)) ([f69b4a3](https://github.com/highaltidude/FermentOS/commit/f69b4a315a492f06b1f7c821fadaad5a2d96d3cc))
* nest prerelease config under packages, add main-&gt;beta sync workflow ([#107](https://github.com/highaltidude/FermentOS/issues/107)) ([3a367b0](https://github.com/highaltidude/FermentOS/commit/3a367b05fa79feff3c6bfed7f47ba8307e331c99))
* pin beta's first release to 1.0.0-beta1 via initial-version ([#111](https://github.com/highaltidude/FermentOS/issues/111)) ([fdc7d56](https://github.com/highaltidude/FermentOS/commit/fdc7d56b9011c031386428a1278cfc5223403955))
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
* select prerelease versioning strategy for beta so tags don't collide with main ([#109](https://github.com/highaltidude/FermentOS/issues/109)) ([d10c56d](https://github.com/highaltidude/FermentOS/commit/d10c56dd796c0a373e3191980f59d96409e8b616))
* **settings:** correct stale Home Assistant integration docs ([40845e8](https://github.com/highaltidude/FermentOS/commit/40845e851f963a9207d9a76bf83b9baac9dea335))
* **settings:** correct stale Home Assistant integration docs ([693a188](https://github.com/highaltidude/FermentOS/commit/693a1881fe86cd11da3be25e258aed3636032ca0))
* **settings:** declutter the app updates panel ([f6a6182](https://github.com/highaltidude/FermentOS/commit/f6a618257a7fbecb507f4bf491b1d259e723c68d))
* show update progress UI immediately with placeholder text during verifying phase ([#71](https://github.com/highaltidude/FermentOS/issues/71)) ([456d2de](https://github.com/highaltidude/FermentOS/commit/456d2dec5985bfce101188b4d2b648b2ae0eda44))
* skip fermentation reading mirror for packaged brew sessions ([#93](https://github.com/highaltidude/FermentOS/issues/93)) ([d795d11](https://github.com/highaltidude/FermentOS/commit/d795d117fa2a275b76947c54cec7741bbc0f5e6e))
* stop beta and main release-please from colliding on shared files ([#113](https://github.com/highaltidude/FermentOS/issues/113)) ([3a8a025](https://github.com/highaltidude/FermentOS/commit/3a8a025d769939d94bab873a6a4c8f7fd05012df))
* suppress temp out of range toast when sensor device is inactive ([#98](https://github.com/highaltidude/FermentOS/issues/98)) ([858a11b](https://github.com/highaltidude/FermentOS/commit/858a11b7b21ccf125922c0205e127d07eaedfde3))
* sync generated API client with OpenAPI spec, fix stale reload handler ([#102](https://github.com/highaltidude/FermentOS/issues/102)) ([505ab0b](https://github.com/highaltidude/FermentOS/commit/505ab0b285890826d859d503eff76425b8885c8c))
* unlink sensor reading from brew session when fermentation reading is deleted ([#81](https://github.com/highaltidude/FermentOS/issues/81)) ([2c4e66f](https://github.com/highaltidude/FermentOS/commit/2c4e66f79ae2cfe67feb834a283f674e8130bdce))
* use timestamptz for all event timestamps, fix frontend date parsing ([94ccfbc](https://github.com/highaltidude/FermentOS/commit/94ccfbcf31f78bd96d3ba0761bedeb2cd4229328))
* use timestamptz for all event timestamps, fix frontend date parsing ([00bb8cb](https://github.com/highaltidude/FermentOS/commit/00bb8cbfa42c3310dc0fbee82fbf37411cd7fd91))
* wait for clean API state before reloading after update ([#61](https://github.com/highaltidude/FermentOS/issues/61)) ([add465c](https://github.com/highaltidude/FermentOS/commit/add465ce8c28709b8b51aa6d7ff99f1783eb9f49))

## [1.0.0-beta5](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.0.0-beta4...fermentos-v1.0.0-beta5) (2026-08-12)


### Bug Fixes

* **settings:** declutter the app updates panel ([f6a6182](https://github.com/highaltidude/FermentOS/commit/f6a618257a7fbecb507f4bf491b1d259e723c68d))

## [1.0.0-beta4](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.0.0-beta3...fermentos-v1.0.0-beta4) (2026-08-06)


### Features

* **inventory:** add cost per unit to ingredients ([8cdb841](https://github.com/highaltidude/FermentOS/commit/8cdb8415af09bd060c7088a2cc66293da24ee57b))


### Bug Fixes

* **admin:** correct release-notes newer-than-current flag and hide cross-channel prereleases ([7157560](https://github.com/highaltidude/FermentOS/commit/7157560598199dff5b528db56c03f702a617d7d6))
* **settings:** correct stale Home Assistant integration docs ([40845e8](https://github.com/highaltidude/FermentOS/commit/40845e851f963a9207d9a76bf83b9baac9dea335))

## [1.0.0-beta3](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.0.0-beta2...fermentos-v1.0.0-beta3) (2026-08-06)


### Features

* **inventory:** add cost per unit to ingredients ([57aa901](https://github.com/highaltidude/FermentOS/commit/57aa90118518bf3a826934e61df9fc2df30662c3))


### Bug Fixes

* **settings:** correct stale Home Assistant integration docs ([693a188](https://github.com/highaltidude/FermentOS/commit/693a1881fe86cd11da3be25e258aed3636032ca0))

## [1.0.0-beta2](https://github.com/highaltidude/FermentOS/compare/fermentos-v1.0.0-beta1...fermentos-v1.0.0-beta2) (2026-07-25)


### Bug Fixes

* stop beta and main release-please from colliding on shared files ([#113](https://github.com/highaltidude/FermentOS/issues/113)) ([3a8a025](https://github.com/highaltidude/FermentOS/commit/3a8a025d769939d94bab873a6a4c8f7fd05012df))

## 1.0.0-beta1 (2026-07-25)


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
* default PORT/BASE_PATH in mockup-sandbox vite config instead of throwing ([#103](https://github.com/highaltidude/FermentOS/issues/103)) ([36f9b14](https://github.com/highaltidude/FermentOS/commit/36f9b14a3b3f151f1f6170529e0867be289df3ef))
* defer Reload now button until server confirms ready after update ([#67](https://github.com/highaltidude/FermentOS/issues/67)) ([92eb2c6](https://github.com/highaltidude/FermentOS/commit/92eb2c6fa095221378f17200eb96d05483de2c70))
* docker enhancements ([40ba35c](https://github.com/highaltidude/FermentOS/commit/40ba35ce8858d63fe7685ad65b2ad3725460cfee))
* hide live sensor card when device is unassigned from brew session ([#97](https://github.com/highaltidude/FermentOS/issues/97)) ([6d77d2e](https://github.com/highaltidude/FermentOS/commit/6d77d2e84b239e00a7fc3217a3dfead683f75e65))
* install postgresql-client in Docker runner stage for pg_dump and psql ([#91](https://github.com/highaltidude/FermentOS/issues/91)) ([9f3108e](https://github.com/highaltidude/FermentOS/commit/9f3108e6570a10d73f2e17d892b4ffab9b1d54c4))
* iSpindel brew telemetry uses assignment time windows, not brewSessionId ([#33](https://github.com/highaltidude/FermentOS/issues/33)) ([f69b4a3](https://github.com/highaltidude/FermentOS/commit/f69b4a315a492f06b1f7c821fadaad5a2d96d3cc))
* nest prerelease config under packages, add main-&gt;beta sync workflow ([#107](https://github.com/highaltidude/FermentOS/issues/107)) ([3a367b0](https://github.com/highaltidude/FermentOS/commit/3a367b05fa79feff3c6bfed7f47ba8307e331c99))
* pin beta's first release to 1.0.0-beta1 via initial-version ([#111](https://github.com/highaltidude/FermentOS/issues/111)) ([fdc7d56](https://github.com/highaltidude/FermentOS/commit/fdc7d56b9011c031386428a1278cfc5223403955))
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
* select prerelease versioning strategy for beta so tags don't collide with main ([#109](https://github.com/highaltidude/FermentOS/issues/109)) ([d10c56d](https://github.com/highaltidude/FermentOS/commit/d10c56dd796c0a373e3191980f59d96409e8b616))
* show update progress UI immediately with placeholder text during verifying phase ([#71](https://github.com/highaltidude/FermentOS/issues/71)) ([456d2de](https://github.com/highaltidude/FermentOS/commit/456d2dec5985bfce101188b4d2b648b2ae0eda44))
* skip fermentation reading mirror for packaged brew sessions ([#93](https://github.com/highaltidude/FermentOS/issues/93)) ([d795d11](https://github.com/highaltidude/FermentOS/commit/d795d117fa2a275b76947c54cec7741bbc0f5e6e))
* suppress temp out of range toast when sensor device is inactive ([#98](https://github.com/highaltidude/FermentOS/issues/98)) ([858a11b](https://github.com/highaltidude/FermentOS/commit/858a11b7b21ccf125922c0205e127d07eaedfde3))
* sync generated API client with OpenAPI spec, fix stale reload handler ([#102](https://github.com/highaltidude/FermentOS/issues/102)) ([505ab0b](https://github.com/highaltidude/FermentOS/commit/505ab0b285890826d859d503eff76425b8885c8c))
* unlink sensor reading from brew session when fermentation reading is deleted ([#81](https://github.com/highaltidude/FermentOS/issues/81)) ([2c4e66f](https://github.com/highaltidude/FermentOS/commit/2c4e66f79ae2cfe67feb834a283f674e8130bdce))
* use timestamptz for all event timestamps, fix frontend date parsing ([94ccfbc](https://github.com/highaltidude/FermentOS/commit/94ccfbcf31f78bd96d3ba0761bedeb2cd4229328))
* use timestamptz for all event timestamps, fix frontend date parsing ([00bb8cb](https://github.com/highaltidude/FermentOS/commit/00bb8cbfa42c3310dc0fbee82fbf37411cd7fd91))
* wait for clean API state before reloading after update ([#61](https://github.com/highaltidude/FermentOS/issues/61)) ([add465c](https://github.com/highaltidude/FermentOS/commit/add465ce8c28709b8b51aa6d7ff99f1783eb9f49))
