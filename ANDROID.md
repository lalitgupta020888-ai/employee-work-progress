# Android App

The WorkPulse Android app is the same React frontend, packaged with
[Capacitor](https://capacitorjs.com). The website and the app share one codebase;
native-only behaviour lives in `src/utils/native.js` and is a no-op in browsers.

```
  Android app (bundled dist/) ──► https://your-server/api/*   (hosted Express API)
  Browser ────────────────────► https://your-server           (same server)
```

## What the app adds over the website

- Branded adaptive launcher icon (indigo → violet gradient, themed-icon support)
- Branded splash screen that stays up until the session check finishes
- Edge-to-edge layout with status-bar and gesture-bar safe areas
- Dialogs open as bottom sheets on phones
- Haptic feedback on primary buttons, press-to-scale buttons
- Hardware back button closes dialogs/menus first, then navigates, then minimises

## One-time setup

1. Install **Android Studio** (it ships the Android SDK and JDK 21).
2. Deploy the server somewhere reachable over **HTTPS** (see `DEPLOYMENT.md`).
3. In `.env`, set the server address the app should talk to:

   ```bash
   VITE_API_URL=https://workpulse.example.com
   ```

## Build

```bash
npm run build:android   # vite build + copy into android/
npm run android         # open the project in Android Studio
```

In Android Studio press **Run** for a device/emulator, or
**Build → Generate Signed App Bundle / APK** for a release build
(an `.aab` for the Play Store, an `.apk` for direct install).

Re-run `npm run build:android` after every frontend change.

## Notes

- API requests go through Capacitor's native HTTP layer, so the server needs no
  CORS setup and the httpOnly session cookie keeps working inside the app.
- App id: `com.workpulse.app` (in `capacitor.config.json`). Change it before the
  first Play Store upload — it cannot be changed afterwards.
- Icon and splash resources are in `android/app/src/main/res/` (vector drawables).
  The legacy PNG icons in `mipmap-*dpi/` are only used on Android 7.1 and older.
