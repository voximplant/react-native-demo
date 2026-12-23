import {
  Client,
  ClientState,
  type ClientState as ClientStateType,
  ConnectionNode,
  LoginInvalidPasswordError,
  LoginInvalidUsernameError,
  LoginTokenExpiredError,
} from '@voximplant/react-native-core';

import {
  clearStoredRefreshToken,
  loadCredentials,
  saveCredentials,
} from '@/storage/credentials.storage';

import { toReadableError } from './voximplant.errors';
import type { LoginParams, LoginResult, VoxNode } from './voximplant.types';

const buildNodes = (): VoxNode[] =>
  Object.entries(ConnectionNode).map(([label, id]) => ({
    id: String(id),
    label,
  }));

const resolveNode = (nodeId: string): ConnectionNode => {
  const match = Object.values(ConnectionNode).find(
    (value) => value === nodeId
  );
  if (!match) {
    throw new Error('Invalid node');
  }
  return match;
};

const client = Client.getInstance();
const sessionListeners = new Set<(state: ClientStateType) => void>();
let currentUser: LoginResult | null = null;
let loginDefaults: Pick<LoginParams, 'username' | 'nodeId'> | null = null;
let restoring: Promise<void> | undefined;

const getSessionState = (): ClientStateType => {
  const state = client.state.value;

  if (currentUser && (state === ClientState.Connected || state === ClientState.LoggingIn)) {
    return ClientState.LoggedIn;
  }
  return state;
};

const notifySessionChange = () => {
  const state = getSessionState();
  sessionListeners.forEach((listener) => listener(state));
};

client.state.watch((state) => {
  if (state === ClientState.Disconnected) {
    currentUser = null;
  }
  notifySessionChange();
});

const connect = async (nodeId: string) => {
  if (client.state.value === ClientState.Disconnected) {
    await client.connect({ node: resolveNode(nodeId) });
  }
};

const restoreSavedAuthentication = async (): Promise<void> => {
  if (getSessionState() === ClientState.LoggedIn) return;

  const saved = await loadCredentials();
  if (!saved) return;

  const { username, nodeId, refreshToken } = saved;
  loginDefaults = { username, nodeId };
  if (!refreshToken) return;

  if (client.state.value !== ClientState.Disconnected) {
    await client.disconnect();
  }

  try {
    await connect(nodeId);
    try {
      const tokens = await client.refreshTokens(username, refreshToken);
      await saveCredentials({
        username,
        nodeId,
        refreshToken: tokens.refreshToken,
      });

    } catch (err) {
      if (
        err instanceof LoginTokenExpiredError ||
        err instanceof LoginInvalidPasswordError ||
        err instanceof LoginInvalidUsernameError
      ) {
        await saveCredentials({ username, nodeId });
        return;
      }
      throw err;
    }
  } finally {
    notifySessionChange();
  }
};

const authenticate = async ({
  username,
  password,
  nodeId,
}: LoginParams): Promise<LoginResult> => {
  try {
    await connect(nodeId);
    const { displayName, loginTokens } = await client.login(username, password);
    loginDefaults = { username, nodeId };
    await saveCredentials({ username, nodeId, refreshToken: loginTokens?.refreshToken });

    const user = { displayName };
    if (client.state.value !== ClientState.Disconnected) {
      currentUser = user;
      notifySessionChange();
    }
    return user;
  } catch (err) {
    try {
      await client.disconnect();
    } catch { }
    throw toReadableError(err);
  }
};

export const voximplantService = {
  get displayName() {
    return currentUser?.displayName ?? null;
  },
  get loginDefaults() {
    return loginDefaults;
  },
  nodes: buildNodes(),
  getSessionState,

  subscribeSessionState: (onChange: (state: ClientStateType) => void) => {
    sessionListeners.add(onChange);
    return () => {
      sessionListeners.delete(onChange);
    };
  },

  restoreSavedAuthentication: () => {
    restoring ??= restoreSavedAuthentication().finally(() => {
      restoring = undefined;
    });
    return restoring;
  },

  authenticate,

  logout: async (): Promise<void> => {
    await clearStoredRefreshToken();
    const saved = await loadCredentials();
    if (saved) {
      loginDefaults = { username: saved.username, nodeId: saved.nodeId };
    }
    await client.disconnect();
  },
};