# Calculator App

A clean, dark glass-style calculator available as an Android app and a web app—free, offline, and with no ads or tracking.

## Download & Install

Download **calculator.apk** from the [latest release](https://github.com/maruthi-510/calculator-app/releases/latest), open it on Android 6.0 or higher, allow installation from your browser or file manager if prompted, and tap **Install**.

## Features

- BODMAS/PEMDAS arithmetic precedence
- Decimal, percent, sign, clear, and backspace controls
- Persistent calculation history
- Copyable expression and result text
- Long-number horizontal scrolling
- Haptic button feedback
- Edge-to-edge fullscreen and display-cutout support
- Adaptive dark-and-amber launcher icon

## Web app

Open `web/index.html` directly or serve the web folder locally.

## Android build

- JDK 17
- Android SDK Platform 35
- Android SDK Build Tools 35

```bash
cd android
./gradlew assembleDebug
```

The APK is generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

## License

Licensed under the MIT License.# calculator-app
