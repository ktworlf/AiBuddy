# NEWS BUDDY AI — Android APK Build Package

This folder contains everything needed to compile a **real, installable Android `.apk`** (`news-buddy-ai.apk`) with your custom NEWS BUDDY AI logo and hosted web app.

> **Important:** Java (JDK 17) and the Android SDK are not installed inside the web preview environment, so a compiled binary `.apk` cannot be generated directly here. No dummy or fake `.apk` file has been placed in this folder.

## Files Included
- `capacitor.config.json` — Capacitor Android wrapper configuration (`com.newsbuddy.ai`).
- `twa-manifest.json` — Trusted Web Activity (Bubblewrap) manifest for a lightweight Play-Store-ready APK.
- `build-apk.sh` — One-command local APK builder (outputs `apk/news-buddy-ai.apk`).
- `build-apk.yml` — Ready-to-use GitHub Actions workflow to build and download the APK in the cloud.

## Option 1: Easiest (GitHub Actions — no local Android Studio needed)
1. Push this project to GitHub.
2. Copy `apk/build-apk.yml` to `.github/workflows/build-apk.yml`.
3. Open the **Actions** tab in GitHub and run **Build NEWS BUDDY AI Android APK**.
4. Download the compiled `news-buddy-ai-apk` artifact and install it on your Android phone.

## Option 2: Local Build (Computer with Node 20+, Java 17 & Android Studio)
```bash
chmod +x apk/build-apk.sh
./apk/build-apk.sh
```
The compiled file will be saved directly to:
```
apk/news-buddy-ai.apk
```

## Option 3: Instant Install Without Building APK
Open the app URL in **Chrome on Android**, tap the menu (`⋮`), and select **Install app / Add to Home Screen** to install NEWS BUDDY AI immediately with full offline reading support.
