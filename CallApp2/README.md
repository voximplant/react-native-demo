# CallApp2

Minimal audio-call demo using [`@voximplant/react-native-core`](https://www.npmjs.com/package/@voximplant/react-native-core) v2.

Voximplant SDK usage lives in [`src/services/voximplant/`](src/services/voximplant/). Screens and storage talk to that layer only.

## Requirements

`@voximplant/react-native-core` includes native code, so the app runs from a native build:

```bash
yarn ios
# or
yarn android
```

After adding or updating `@voximplant/react-native-core`, rebuild the native app (`yarn ios` / `yarn android`), not only `yarn start`.

## Get started

```bash
yarn install
yarn bootstrap   # installs Ruby gems for CocoaPods (iOS)
yarn start
```

After a successful login, the app saves the username and node ID in AsyncStorage and keeps the refresh token in the native Keychain.
