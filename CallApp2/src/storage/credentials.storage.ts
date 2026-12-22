import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Keychain from 'react-native-keychain';

const USERNAME_KEY = 'voximplant.username';
const NODE_ID_KEY = 'voximplant.nodeId';
const REFRESH_TOKEN_SERVICE = 'voximplant.refreshToken';
const REFRESH_TOKEN_USERNAME = 'refresh';

export type StoredCredentials = {
  username: string;
  refreshToken?: string;
  nodeId: string;
};

const loadRefreshToken = async (): Promise<string | undefined> => {
  const credentials = await Keychain.getGenericPassword({
    service: REFRESH_TOKEN_SERVICE,
  });
  if (!credentials || !credentials.password) {
    return undefined;
  }
  return credentials.password;
};

const saveRefreshToken = async (refreshToken: string): Promise<void> => {
  await Keychain.setGenericPassword(REFRESH_TOKEN_USERNAME, refreshToken, {
    service: REFRESH_TOKEN_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
};

export const clearStoredRefreshToken = async (): Promise<void> => {
  await Keychain.resetGenericPassword({ service: REFRESH_TOKEN_SERVICE });
};

export const clearCredentials = async (): Promise<void> => {
  await Promise.all([
    AsyncStorage.removeMany([USERNAME_KEY, NODE_ID_KEY]),
    clearStoredRefreshToken(),
  ]);
};

export const loadCredentials = async (): Promise<StoredCredentials | null> => {
  const stored = await AsyncStorage.getMany([USERNAME_KEY, NODE_ID_KEY]);
  const username = stored[USERNAME_KEY];
  const nodeId = stored[NODE_ID_KEY];

  if (!username || !nodeId) return null;

  const refreshToken = await loadRefreshToken();
  return { username, nodeId, ...(refreshToken ? { refreshToken } : {}) };
};

export const saveCredentials = async ({
  username,
  refreshToken,
  nodeId,
}: StoredCredentials): Promise<void> => {
  try {
    await AsyncStorage.setMany({
      [USERNAME_KEY]: username,
      [NODE_ID_KEY]: nodeId,
    });

    if (refreshToken) await saveRefreshToken(refreshToken);

  } catch {
    console.warn('Could not save the Voximplant session');
  }
};