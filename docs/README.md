[FermentOS](../README.md) › Documentation

# FermentOS documentation

Everything FermentOS does is listed in [Features](features.md). The guides below
take you from install to a tracked batch and beyond.

## Getting started

Install FermentOS, brew something, get alerts on your phone, and put the app on
your home screen. Each guide stands on its own, so skip anything that does not
apply to you.

- [Install FermentOS](install.md): quick install on a Raspberry Pi or any Debian host, Docker, manual installation and environment variables
- [Your first brew](first-brew.md): a recipe (typed, from a kit sheet or BeerXML), ingredients, a brew day, fermentation and packaging
- [Get alerts on your phone](alerts.md): ntfy or a webhook, for temperature drift, stalled fermentation and quiet sensors
- [Install it on your phone](phone-app.md): add FermentOS to your home screen
- [Show what's on tap](taps.md): Kegerator Mode, a full-screen tap list for a tablet
- [Serve FermentOS over HTTPS](https.md) *(optional)*: a local certificate authority, turned on from Settings
- [Connect an iSpindel](ispindel.md): automatic gravity and temperature readings
- [Connect a Shelly relay](shelly.md): switch a heat wrap, fridge or pump, make it fail safe, and control a brew's temperature
- [Automate with Brew Flows](brew-flows.md): hold a fermenter at temperature, cold crash, timers and alerts, and what keeps it safe
- [Everyday use](everyday-use.md): tasting, recipe history and scaling, the calculators (water chemistry, carbonation, hop bitterness, batch cost) and a recipe's water

## Advanced

Everything from here on is optional. The guides above cover normal use; these
are for integrating FermentOS with other systems, running it in anger, or
building against its API.

- [Updating & rollback](updating.md): in-app updates, rollback, the error log and useful commands
- [Backups & restore](backups.md): local and SFTP backups, restore, and the coverage audit
- [Home Assistant](home-assistant.md): REST sensors for your brews and taps
- [Webhooks & alert payloads](webhooks.md): alert payloads and brew event webhooks
- [Security & API tokens](security.md): sign-in, accounts and API tokens
- [API reference](api-reference.md): every endpoint
- [Tech stack and development](development.md): how it's built and how to work on it
