# CallApp2

Minimal audio-call demo using [`@voximplant/react-native-core`](https://www.npmjs.com/package/@voximplant/react-native-core) v2.

Voximplant SDK usage lives in [`src/services/voximplant/`](src/services/voximplant/). Screens and storage talk to that layer only.

## Requirements

`@voximplant/react-native-core` includes native code. This app does **not** run in Expo Go. Use a [development build](https://docs.expo.dev/develop/development-builds/introduction/):

```bash
yarn ios
# or
yarn android
```

Do not use Expo Go. After adding or updating `@voximplant/react-native-core`, rebuild the native app (`yarn ios` / `yarn android`), not only `expo start`.

On iOS, `plugins/with-voximplant-ios.js` adds the `VoximplantCore` CocoaPods dependency during prebuild.

## Get started

```bash
yarn install
npx expo start
```

After a successful login, the app saves the username, password, and node ID together as one JSON value in Expo SecureStore.