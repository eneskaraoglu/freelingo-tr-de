# End-to-end tests (Maestro)

Flows in this folder drive the real app on an Android emulator with
[Maestro](https://maestro.mobile.dev). They are not part of `npm run check`.

Setup (once):

1. Java 17+ and the Android SDK (platform-tools, emulator).
2. Install the Maestro CLI: download `maestro.zip` from
   https://github.com/mobile-dev-inc/maestro/releases, unzip it and add its
   `bin` folder to `PATH` (or set `MAESTRO_BIN` to the `maestro` file).
   Set `ANDROID_HOME` to the Android SDK folder.
3. Create an emulator in Android Studio and install Expo Go on it
   (`npx expo start`, then press `a`).

Run:

1. Start the emulator and `npx expo start --port 8081`.
2. `npm run e2e`

`npm run e2e` picks the first running emulator (never a real phone) and
wipes Expo Go's data on it before the flows start. The emulator reaches
Metro on the host at `10.0.2.2:8081`; pass `-e APP_URL=...` to change it.
