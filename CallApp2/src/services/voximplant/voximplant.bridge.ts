/**
 * Deep requires from @voximplant/react-native-core.
 * The package root re-exports audio, which loads the RNVIAudio TurboModule at import time.
 * Login only needs RNVICore (Client).
 */

/* eslint-disable @typescript-eslint/no-require-imports */

export const { Client } =
  require('@voximplant/react-native-core/lib/module/features/client/public.js') as typeof import('@voximplant/react-native-core');

export const { Core } =
  require('@voximplant/react-native-core/lib/module/features/core/public.js') as typeof import('@voximplant/react-native-core');

export const { ClientState } =
  require('@voximplant/react-native-core/lib/module/features/client/client.types.js') as typeof import('@voximplant/react-native-core');

export const { ConnectionNode } =
  require('@voximplant/react-native-core/lib/module/features/connection/connection.types.js') as typeof import('@voximplant/react-native-core');

export const {
  ConnectionError,
  ConnectionNetworkIssuesError,
  ConnectionTimeoutError,
} =
  require('@voximplant/react-native-core/lib/module/features/connection/connection.errors.js') as typeof import('@voximplant/react-native-core');

export const {
  LoginAccountFrozenError,
  LoginError,
  LoginInvalidPasswordError,
  LoginInvalidUsernameError,
  LoginMauAccessDeniedError,
  LoginNetworkIssuesError,
  LoginTimeoutError,
  LoginTokenExpiredError,
} =
  require('@voximplant/react-native-core/lib/module/features/login/login.errors.js') as typeof import('@voximplant/react-native-core');