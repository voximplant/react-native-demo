import * as SecureStore from 'expo-secure-store';

const CREDENTIALS_KEY = 'voximplant.credentials';

export type StoredCredentials = {
  username: string;
  password: string;
  nodeId: string;
};

export const loadCredentials = async (): Promise<StoredCredentials | null> => {
  try {
    const value = await SecureStore.getItemAsync(CREDENTIALS_KEY);
    if (!value) return null;

    const { username, password, nodeId }: Partial<StoredCredentials> = JSON.parse(value);
    if (
      typeof username !== 'string' ||
      typeof password !== 'string' ||
      typeof nodeId !== 'string'
    ) {
      return null;
    }

    return { username, password, nodeId };
  } catch {
    // Unreadable or malformed saved credentials should not block manual login.
    return null;
  }
};

export const saveCredentials = (
  credentials: StoredCredentials
): Promise<void> => {
  return SecureStore.setItemAsync(CREDENTIALS_KEY, JSON.stringify(credentials));
};