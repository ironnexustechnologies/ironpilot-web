# Building the IronPilot Android APK

Complete walkthrough from a fresh checkout to Google Play submission.

## Prerequisites

- **Node 20+** with `npm`
- **Android Studio** (Hedgehog or newer)
- **JDK 17** (bundled with Android Studio)
- **Google Play Developer account** ($25 one-time, at https://play.google.com/console)
- The `ironpilot/` Next.js backend deployed to https://ironpilot.pro (for marketing site + API routes)

## 1. Install dependencies

```bash
cd ironpilot-mobile
npm install
```

## 2. Build the SPA

```bash
cp .env.example .env.local
# Paste your Supabase URL + anon key

npm run build
```

This produces `dist/` — pure HTML/JS/CSS, ready to be bundled.

## 3. Generate the native Android project

First time only:

```bash
npx cap add android
```

Creates `android/` — a real Android Studio project with `dist/` already copied in. **Commit this folder to git** (it's part of your codebase).

## 4. Configure Android permissions

Edit `android/app/src/main/AndroidManifest.xml` and add these inside `<manifest>` (before `<application>`):

```xml
<uses-permission android:name="android.permission.INTERNET" />
<uses-permission android:name="android.permission.ACCESS_NETWORK_STATE" />
<uses-permission android:name="android.permission.CAMERA" />
<uses-feature android:name="android.hardware.camera" android:required="false" />
<uses-permission android:name="android.permission.RECORD_AUDIO" />
<uses-permission android:name="android.permission.ACCESS_FINE_LOCATION" />
<uses-permission android:name="android.permission.ACCESS_COARSE_LOCATION" />
<uses-permission
  android:name="android.permission.READ_EXTERNAL_STORAGE"
  android:maxSdkVersion="32" />
<uses-permission android:name="android.permission.READ_MEDIA_IMAGES" />
<uses-permission android:name="android.permission.READ_MEDIA_VIDEO" />
```

Inside `<application>` add the file provider so flight logs and photos can be shared via the native Share sheet:

```xml
<provider
  android:name="androidx.core.content.FileProvider"
  android:authorities="${applicationId}.fileprovider"
  android:exported="false"
  android:grantUriPermissions="true">
  <meta-data
    android:name="android.support.FILE_PROVIDER_PATHS"
    android:resource="@xml/file_paths" />
</provider>
```

Create `android/app/src/main/res/xml/file_paths.xml`:

```xml
<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res-auto">
  <external-path name="my_images" path="Pictures/" />
  <external-path name="my_downloads" path="Download/" />
  <external-path name="my_dji_logs" path="DJI/" />
  <cache-path name="my_cache" path="." />
  <files-path name="my_files" path="." />
</paths>
```

## 5. Brand the app icon and splash screen

In Android Studio:

**App icon:**
- Right-click `app/res` → New → Image Asset → Launcher Icons
- Foreground: 1024×1024 PNG of the IronPilot wing mark, transparent background
- Background: solid `#0A0E14`

**Splash screen:**
- Save a 2732×2732 PNG (centered logo on `#0A0E14`) as `app/src/main/res/drawable/splash.png`

**App name:**
- `app/src/main/res/values/strings.xml` → `<string name="app_name">IronPilot</string>`

## 6. Test on a real device

Connect an Android phone with USB debugging enabled, then:

```bash
npx cap run android
```

Or in Android Studio: pick your device → ▶ Run.

The app installs, the IronPilot splash appears, then the login screen. Sign up → create a job → log a flight → view the report. Everything works offline (UI-wise); data syncs to Supabase the moment you're online.

## 7. Build a signed release `.aab`

Google Play requires a signed Android App Bundle.

**Generate a keystore** (one-time, KEEP THIS FILE SAFE):

```bash
keytool -genkey -v -keystore ironpilot-release.keystore -alias ironpilot -keyalg RSA -keysize 2048 -validity 10000
```

Move it to `android/app/ironpilot-release.keystore` (already in `.gitignore`).

**Create `android/key.properties`** (also in `.gitignore`):

```properties
storePassword=your_keystore_password
keyPassword=your_key_password
keyAlias=ironpilot
storeFile=ironpilot-release.keystore
```

**Wire it into `android/app/build.gradle`** — inside the `android { }` block:

```gradle
def keystorePropertiesFile = rootProject.file("key.properties")
def keystoreProperties = new Properties()
if (keystorePropertiesFile.exists()) {
    keystoreProperties.load(new FileInputStream(keystorePropertiesFile))
}

signingConfigs {
    release {
        keyAlias keystoreProperties['keyAlias']
        keyPassword keystoreProperties['keyPassword']
        storeFile file(keystoreProperties['storeFile'])
        storePassword keystoreProperties['storePassword']
    }
}

buildTypes {
    release {
        signingConfig signingConfigs.release
        minifyEnabled false
    }
}
```

**Generate the bundle:**

Android Studio → Build → Generate Signed Bundle / APK → Android App Bundle → Release → Finish.

Output: `android/app/release/app-release.aab`

## 8. Submit to Google Play

1. https://play.google.com/console → Create app
2. **App name:** IronPilot
3. **Default language:** English (US)
4. **App or game:** App · **Free or paid:** Free

**Required assets:**
- App icon (512×512 PNG)
- Feature graphic (1024×500 PNG)
- At least 2 phone screenshots (1080×1920 or similar)
- Short description (80 chars): "FAA-compliant flight logs for Part 107 commercial drone pilots."
- Full description (4000 chars): adapt from the marketing site
- Privacy policy URL: `https://ironpilot.pro/privacy`
- Content rating questionnaire (Productivity app, no inappropriate content)

**Data Safety form:**

| Data type | Collected? | Shared? | Purpose | Optional? |
| --------- | ---------- | ------- | ------- | --------- |
| Email | Yes | No | Account management | No |
| Name | Yes | No | Account management | Yes |
| Photos | Yes | No | App functionality | Yes |
| Audio (microphone) | Live only, not stored | — | Voice-to-text | Yes |
| Precise location | Yes | No | Flight log GPS | Yes |
| Files & docs | Yes | No | Flight log upload | No |

All collected data is **encrypted in transit and at rest**, **users can delete** from the Profile screen, and **none of the data is shared with third parties**.

## 9. Release to Internal Testing first

- Release → Testing → Internal testing → Create new release
- Upload `app-release.aab`
- Add testers by email (yourself + 2-3 trusted pilots)
- Approved in minutes

Once stable, promote to Production. First-time-developer review: **3-7 days** typically, up to 14 days worst case.

## 10. Shipping updates

**Update the UI only** (most common):

```bash
# Make code changes in src/
npm run build
npm run android:sync   # Copies new dist/ into android/
```

Then bump `versionCode` and `versionName` in `android/app/build.gradle`, regenerate the bundle, upload to Play Console. Same review cycle (minutes after the first approval).

**Update native config / plugins:**

Same flow. If you change anything in `capacitor.config.ts` or add new Capacitor plugins, also re-run `npx cap sync android`.

## Troubleshooting

| Symptom | Fix |
| ------- | --- |
| `SDK not found` | Android Studio → Settings → Appearance → Android SDK → install latest |
| `Gradle sync failed` | File → Invalidate Caches → Invalidate and Restart |
| `Could not find Capacitor` | `npx cap sync android` again |
| White screen at launch | Check Supabase env vars in `.env.local` matched at build time |
| Camera doesn't open | Verify `<uses-permission android:name="android.permission.CAMERA" />` in manifest |
| File picker shows no files | Verify `READ_EXTERNAL_STORAGE` (Android ≤ 12) and `READ_MEDIA_*` (Android 13+) |
| Microphone blocked | Settings → Apps → IronPilot → Permissions → enable Microphone |
| Location returns null | Settings → Apps → IronPilot → Permissions → enable Location |

## What gets bundled vs. what's remote

- **In the APK:** All screens, all React components, native plugin shims, brand assets, app icon, splash
- **Fetched at runtime:** Your data (jobs, flights, photos) from Supabase; emails via `ironpilot.pro/api/*`
- **Never in the APK:** Supabase service role key, Resend API key, any user data

That's the whole architecture: a real Android app with a backend, not a website wrapped in a WebView.
