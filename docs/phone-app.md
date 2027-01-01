[FermentOS](../README.md) › [Documentation](README.md)

# Install it on your phone

FermentOS can live on your home screen and open full-screen, without a browser
bar, like a normal app.

**On iPhone or iPad:** open FermentOS in Safari, tap **Share**, then
**Add to Home Screen**. That is it — it launches standalone, with the right icon.

**On Android:** open FermentOS in Chrome, tap the **⋮** menu, then
**Add to Home screen**. You get an icon and it opens quickly, though Chrome
reserves its proper "Install app" prompt for sites served over HTTPS.

**Jump straight to the boil timer:** open `http://<host-ip>:<port>/boil` and
add *that* page to your home screen as well, named something like "Boil". It
opens the timer for the batch on Brew Day, or lets you pick if there is more than
one. If FermentOS is served over HTTPS and installed as an app, you also get a
**Start Boil** shortcut by long-pressing the app icon (Android) or right-clicking
it (desktop Chrome and Edge). iPhone does not support app-icon shortcuts, so use
the separate Boil icon there.

**What you do not get yet:** offline access and web push notifications
([#145](https://github.com/highaltidude/FermentOS/issues/145),
[#146](https://github.com/highaltidude/FermentOS/issues/146)). Both will need
HTTPS, which is why phone alerts go through ntfy or a webhook — those work over
plain HTTP today. The Chrome install prompt, the Start Boil shortcut, and keeping
the screen awake during the boil already work once FermentOS is on HTTPS; see
[Serve FermentOS over HTTPS](https.md).

Repeat visits are quick either way: the app's assets are cached by your browser,
so day-to-day use is not waiting on the Pi.
