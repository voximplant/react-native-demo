This is a bare React Native mobile application. Prioritize mobile-first patterns, performance, and cross-platform compatibility.

## Commands

```bash
yarn start              # start the Metro dev server
yarn android            # build and run on Android
yarn ios                # build and run on iOS
yarn typecheck          # tsc --noEmit
yarn bootstrap          # bundle install (Ruby gems for CocoaPods)
yarn gen                # regenerate codegen artifacts + pods
```

Run typecheck before declaring a task done.

## Project layout

- `ios/` and `android/` are checked in and hand-maintained (bare workflow). Edit native config directly there.
- Navigation uses `@react-navigation/native-stack`; screens live in `src/screens/`, the navigator in `src/navigation/`.
- All Voximplant SDK access goes through `src/services/voximplant/`. Screens and storage talk to that layer only.
- Credentials: username and node ID in AsyncStorage, refresh token in the native Keychain (`react-native-keychain`).

## Rules

- After adding or updating a library with native code, rebuild the native app (`yarn ios` / `yarn android`).
- Dependency versions are pinned exactly in `package.json`; keep it that way.
