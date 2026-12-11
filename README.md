# E4RTH R4DIO

Intercept live radio from anywhere on Earth. Spin a green terminal globe, tap a signal and listen.

![E4RTH R4DIO](og-globe.jpg)

- Web: https://e4rth.net
- iOS: https://apps.apple.com/us/app/e4rth-r4dio/id6831391291
- Lab: https://e4rth.net/lab/ (audio-reactive signal visualizer with a hardstyle pad sequencer)

Station data comes from the community [Radio Browser](https://api.radio-browser.info) database.

## Deploying

Static site for GitHub Pages at e4rth.net.

- `/` is the globe itself (the browser version of the app)
- `/support/`, `/privacy/`, `/terms/` are the App Store URLs (also linked from the globe's settings menu)

Before publishing, search `support/`, `privacy/` and `terms/` for `class="ph"` (yellow placeholders) and fill in name, email, address, state/country.
Upload the CONTENTS of this folder to the repo root (keep `CNAME`).
`APPSTORE_URL` near the end of `index.html` holds the App Store link used by the menu's "Get the iOS app" button.
