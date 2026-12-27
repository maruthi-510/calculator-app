# Calculator

A clean, dark glass-style calculator available as both an Android app and a web app—free, offline, and with no ads or tracking.

## Download & Install (Android)

1. Go to the [Latest Release](https://github.com/maruthi-510/calculator-app/releases/latest) page.
2. Download `calculator.apk` under **Assets**.
3. Open the downloaded file on your Android phone.
4. If prompted, allow **Install unknown apps** for your browser or file manager, then tap **Install**.

**Requirements:**
- Android 6.0 (API 23) or higher
- Works completely offline (no internet permission or account needed)

## Features

- Arithmetic operations with BODMAS/PEMDAS precedence
- Decimal, percent, sign, clear, and backspace controls
- Persistent calculation history
- Copyable expression and result text
- Long-number horizontal scrolling
- Haptic button feedback on Android
- Edge-to-edge fullscreen and display-cutout support
- Adaptive dark-and-amber Android launcher icon

## Run the web app

Open `web/index.html` directly in a browser, or serve the folder locally:

```bash
cd web
python3 -m http.server 4173
```

Then open `http://localhost:4173`.

## Build the Android APK from source

**Requirements:**
- Android Studio or Android command-line tools
- JDK 17
- Android SDK Platform 35 and Build Tools 35

From the repository root:

```bash
cd android
./gradlew assembleDebug
```

The APK will be generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Project structure

```text
web/                                        Web implementation
android/                                    Android WebView wrapper project
android/app/src/main/assets/                Web assets bundled into the APK
android/app/src/main/java/                  Android MainActivity
android/app/src/main/res/drawable/          Adaptive launcher drawables
android/app/src/main/res/mipmap-anydpi-v26/ Adaptive launcher manifests
```

## License

Licensed under the MIT License.
