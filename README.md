<p align="center"><img src="docs/cover.jpg" alt="LightCOOK, your recipes from a screenshot" width="100%"></p>

<p align="center"><b><a href="https://kaiokrr.github.io/LightCOOK/installer">Install LightCOOK on Android</a></b><br>Android 8 or later. Free, no account, no ads.</p>

LightCOOK is a recipe notebook. Send it a screenshot or a photo of a recipe and it writes a clean page: ingredients, servings, calories, protein, and a rating from Poor to Excellent, over a backdrop that matches the dish.

Images are read on the phone and recipes stay on the phone. The app speaks English and French.

## From a screenshot to a recipe

<p align="center">
  <img src="docs/screens/1-screenshot.webp" width="32%" alt="Screenshot of a web page with a pancake recipe">
  <img src="docs/screens/2-check.webp" width="32%" alt="The title, servings and ingredients filled in, ready to check">
  <img src="docs/screens/3-page.webp" width="32%" alt="The finished recipe page with calories, protein and rating">
</p>

1. **You send** a screenshot, a photo, or text shared from another app.
2. **LightCOOK fills in** the name, servings and ingredients. Change anything you like.
3. **You keep** a page with the nutrition, the weight per serving and a rating.

<sub>The web page on the left was made up for this example.</sub>

## A backdrop and a rating for every dish

<p align="center">
  <img src="docs/screens/poor.webp" width="24%" alt="Chocolate cake, rated Poor">
  <img src="docs/screens/fair.webp" width="24%" alt="Basil pizza, rated Fair">
  <img src="docs/screens/good.webp" width="24%" alt="Pumpkin soup, rated Good">
  <img src="docs/screens/excellent.webp" width="24%" alt="Salmon and spinach, rated Excellent">
</p>

Poor, Fair, Good, Excellent, from left to right. There is also Okay, in the middle. Ratings follow Nutri-Score 2024, and the page says what counts for or against the dish.

## A few more screens

<p align="center">
  <img src="docs/screens/home.webp" width="24%" alt="Home screen with photo tiles for each category">
  <img src="docs/screens/nutrition.webp" width="24%" alt="Nutrition per slice, per 100 g or for the whole dish">
  <img src="docs/screens/french.webp" width="24%" alt="The home screen in French">
  <img src="docs/screens/settings-dark.webp" width="24%" alt="Settings in the dark theme">
</p>

Categories, nutrition, the app in French, and the dark theme.

## Features

- **Reads recipes** in English and French, from a screenshot, a photo, or Android's Share button
- **Works out nutrition** per serving, per 100 g or for the whole dish, from a table of 3,303 foods
- **Weighs each serving**: how much a slice, a pancake or a bowl weighs
- **Scales quantities** when you change the number of servings
- **Sorts by itself**: savoury, sweet, high protein, top rated, light, go easy
- **Takes your own categories**: create them, name them and give them a photo
- **Stays editable**: name, servings, ingredients, method and backdrop can change at any time
- **Finds the photo by itself**: more than 950 dish photos, chosen from the title, with several for each dish (chocolate cookies and red cookies do not get the same one)
- **Has an image bank** you can search, for when no photo matches. Or use your own photo
- **Backs up when you want**: export and import one file, photos included
- **Fits you**: English or French, light or dark theme, three text sizes, screen kept on while you cook
- **Offers updates** when it opens. Nothing is installed without a yes.

## Install

1. On your Android phone, open [the install page](https://kaiokrr.github.io/LightCOOK/installer). The download starts by itself. On a computer, the page shows a code to scan.
2. If your browser says the file might be harmful, choose Download anyway: it says so for every app outside the Play Store. Open `LightCOOK.apk`. If Android asks, allow your browser to install apps.
3. Tap Install, then open LightCOOK.

You can also take the file from the [latest release](../../releases/latest).

## Updates

LightCOOK looks for a new version when it opens, shows what is new, and installs it when you say yes. It goes over the old one, so your recipes stay. You can also check from Settings. Every version is listed in the [changelog](CHANGELOG.md).

## Privacy

- No account, no ads, no tracking, no online copy of your recipes.
- Text in images is read by a model inside the app. It works without internet.
- The app connects to GitHub only, to check for an update and download it.
- Uninstalling the app erases your recipes, so export them first.

## How it works

| Step | What does it | Where |
|---|---|---|
| Read the image | PP-OCRv6 on ONNX Runtime Web | `app/ocr/` |
| Turn lines into a recipe | Title, servings, ingredients and method, in two languages | `app/recipe-text.js`, `app/ingredient-line.js` |
| Find each food | Everyday foods with English and French names, then the full Ciqual table | `app/foods.js`, `app/food-names.js`, `app/foods-full.js` |
| Work out the numbers | Grams, cooking loss, nutrition, rating | `app/nutrition.js` |
| Pick the photo | The words of the title, then the ingredients, among 950 photos | `app/photo-pick.js`, `app/photos.js` |
| Show it | Plain HTML, CSS and JavaScript in an Android WebView | `app/`, `android/` |

There is no framework and no build step for the app itself. Some internal names in the code are in French.

## What is where

| Folder | Content |
|---|---|
| `app/` | The app |
| `android/` | The Android shell: gallery, camera, sharing, files, updates |
| `docs/` | The install page with its APK, and the images of this README |
| `test/` | The test on a virtual Android phone |
| `download` branch | The current APK and its version file |

## Build it yourself

`build.sh` builds and signs the APK on Linux. The comments at the top say what it needs. `test/` runs the app on a virtual Android phone: it reads a recipe image, saves it, restarts the app and checks that the recipe is still there.

<details>
<summary><b>Publish an update</b> (for the maintainer)</summary>

1. Change the number in `app/version.js` and add a section for it at the top of `CHANGELOG.md` (English first, then `### Français`).
2. Run `./publish.sh` with the signing key (`CLE` = the .p12 file, `CLE_MDP` = its password). It builds and signs the APK, then puts it on the install page and, with `versions.json`, on the `download` branch, where the app looks for updates.
3. Open the link it prints to create the GitHub release, already filled in.

The signing key is never in this repository. Android refuses an update signed with another key.

</details>

## Sources and thanks

- Nutrition: [Ciqual 2025](https://ciqual.anses.fr/) table by Anses (Open Licence). Rating: Nutri-Score 2024.
- Text reading: PP-OCRv6 by [PaddleOCR](https://github.com/PaddlePaddle/PaddleOCR) (Apache 2.0) with [ONNX Runtime](https://github.com/microsoft/onnxruntime) (MIT).
- Photos: [Unsplash](https://unsplash.com/license) (Unsplash licence) and CC0 photos from Wikimedia Commons. Fonts: Gloock and Hanken Grotesk (OFL).

Nutrition values are estimates, not medical advice.
