# LightCOOK

A recipe notebook for Android. Send a screenshot or a photo of a recipe and it becomes a clean page: ingredients, servings, calories, protein, and a rating from Poor to Excellent, over a backdrop that matches the dish.

Free, no account. Images are read on the phone, and recipes stay on the phone. In English and French.

**Install:** get `LightCOOK.apk` from the [download page](../../tree/download), or [directly](https://github.com/Kaiokrr/LightCOOK/raw/download/LightCOOK.apk). Android 8 or later.

## What it does

- Reads recipes in English or French, from a screenshot, a photo, or anything sent with Android's Share button
- Works out nutrition per serving, per 100 g or for the whole dish, and the weight of each serving
- Sorts recipes by category (savoury, sweet, high protein, light, or your own)
- Exports and imports a backup file, photos included
- Checks GitHub for a new version and offers it. Nothing is installed without a yes.

## Publish an update

1. Change the number in `app/version.js` and write what is new in `RELEASE_NOTES.md` (English first, then `### Français`).
2. Run `./publish.sh` with the signing key (`CLE` = the .p12 file, `CLE_MDP` = its password). It builds and signs the APK, then puts it with `versions.json` on the `download` branch.
3. The app reads `versions.json` when it opens and offers the new version.

The signing key is never in this repository. Android refuses an update signed with another key.

## Folders

- `app/`: the app (HTML, CSS, JavaScript, no build step). Some internal names in the code are in French.
- `android/`: the Android shell
- `build.sh`: builds the APK
- `publish.sh`: builds it and publishes the update
- `test/`: automatic test on a virtual Android phone

## Sources

Nutrition: Ciqual 2025 table, Anses (Open Licence). Rating: Nutri-Score 2024. Text reading: PP-OCRv6 by PaddleOCR (Apache 2.0) with ONNX Runtime (MIT). Photos: CC0, Wikimedia Commons and Unsplash. Fonts: Gloock and Hanken Grotesk (OFL).

Nutrition values are estimates, not medical advice.
