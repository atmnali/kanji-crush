# Kanji Crush

Infinite React puzzle game themed around Japanese temple art.

## Run

```bash
npm install
npm run dev
```

## Mobile App (Android + iOS)

This project is set up with Capacitor and now includes native projects:

- `android/` for Android Studio
- `ios/` for Xcode

### Build and sync web code into native apps

```bash
npm run build
npx cap sync
```

### Android

```bash
npx cap open android
```

Then build/run from Android Studio.

### iOS

```bash
npx cap open ios
```

Then build/run from Xcode (requires macOS + Xcode + CocoaPods).

## Rules

- Start score is `5`.
- Click one kanji, then click the same kanji to make a pair.
- If the second click is a different kanji, you instantly lose.
- Easy kanji give fewer points per pair, hard kanji give more.
- The game uses exactly `40` kanji characters.
- No levels: endless play.
