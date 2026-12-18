import * as SecureStore from 'expo-secure-store';

const CREDENTIALS_KEY = 'voximplant.credentials';

export type StoredCredentials = {
  username: string;
  refreshToken?: string;
  nodeId: string;
};

export const clearCredentials = (): Promise<void> =>
  SecureStore.deleteItemAsync(CREDENTIALS_KEY);

export const loadCredentials = async (): Promise<StoredCredentials | null> => {
  const value = await SecureStore.getItemAsync(CREDENTIALS_KEY);
  if (!value) return null;

  let saved: Partial<StoredCredentials>;
  try {
    saved = JSON.parse(value);
  } catch {
    await clearCredentials();
    return null;
  }

  if (
    typeof saved?.username !== 'string' || !saved.username ||
    typeof saved.nodeId !== 'string' || !saved.nodeId
  ) {
    await clearCredentials();
    return null;
  }

  const { username, nodeId, refreshToken } = saved;
  const credentials: StoredCredentials = { username, nodeId };
  if (typeof refreshToken === 'string' && refreshToken) {
    credentials.refreshToken = refreshToken;
  }
  if (refreshToken !== credentials.refreshToken) {
    await saveCredentials(credentials);
  }
  return credentials;
};

export const saveCredentials = async ({
  username,
  refreshToken,
  nodeId,
}: StoredCredentials): Promise<void> => {
  try {
    await SecureStore.setItemAsync(
      CREDENTIALS_KEY,
      JSON.stringify({ username, refreshToken, nodeId })
    );
  } catch {
    await clearCredentials();
    console.warn('Could not save the Voximplant session');
  }
};