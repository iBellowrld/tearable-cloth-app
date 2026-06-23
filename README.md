# Tearable

A satisfying mobile/web toy: choose a playground, then grab, stretch, shred, cut, and explore physics-driven scenes. The current release is a static web app packaged for Android with Capacitor.

## Inspiration

Sparked by [this tweet by @pushmatrix](https://x.com/pushmatrix/status/2052376582434529412?s=20).

## Project entry points

- **Android/Capacitor app entry:** `www/index.html`
- **HTML template/source used for generated app shell:** `template.html`
- **Legacy/prototype root file:** `index.html`

For release or Android work, use `www/index.html` / `template.html` as the source of truth. Do not treat the root `index.html` as the current app release entry.

## Run it locally

Open `www/index.html` in a modern browser for a quick local check, or use the Capacitor scripts for Android work:

```sh
npm run cap:sync
npm run android:install
```

## Build notes

`build_html.py` rebuilds `www/index.html` from `template.html`. It resolves the project root from the script location to avoid accidentally using another local project copy.

If the external Canvas 2 source is not located beside this project as `../canvas 2`, set:

```sh
TEARABLE_CANVAS2_SOURCE="path/to/canvas 2"
```

before running the build script.

## Controls

- **Drag** — grab the cloth and pull
- **Right-click drag** — shred
- **R** — reset

## Walkthrough

The current app includes a first-run walkthrough and a **Replay tutorial** action in Help & Support. The walkthrough state is stored with `tearable_walkthrough_seen_v2` in local storage.

## Deploy

Deploy the static app from `www/`, or package it through Capacitor for Android.
