import type {
  ClientState as ClientStateType,
  ConnectionNode,
} from '@voximplant/react-native-core';

import {
  Client,
  ClientState,
  ConnectionNode as ConnectionNodeValues,
} from './voximplant.bridge';

import { toReadableError } from './voximplant.errors';
import type { LoginParams, LoginResult, VoxNode } from './voximplant.types';

const buildNodes = (): VoxNode[] =>
  Object.entries(ConnectionNodeValues).map(([key, value]) => ({
    id: value,
    label: key,
  }));

const resolveNode = (nodeId: string): ConnectionNode => {
  const match = Object.values(ConnectionNodeValues).find(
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

const getSessionState = (): ClientStateType => {
  const state = client.state.value;

  // SDK 2.0.0 can resolve login() without publishing LoggedIn.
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

export const voximplantService = {
  get displayName() {
    return currentUser?.displayName ?? null;
  },
  nodes: buildNodes(),
  getSessionState,

  subscribeSessionState: (onChange: (state: ClientStateType) => void) => {
    sessionListeners.add(onChange);
    return () => {
      sessionListeners.delete(onChange);
    };
  },

  login: async ({
    username,
    password,
    nodeId,
  }: LoginParams): Promise<LoginResult> => {
    const node = resolveNode(nodeId);

    try {
      if (client.state.value === ClientState.Disconnected) {
        await client.connect({ node });
      }

      const { displayName } = await client.login(username, password);
      const user = { displayName };
      if (client.state.value !== ClientState.Disconnected) {
        currentUser = user;
        notifySessionChange();
      }
      return user;
    } catch (err) {
      try {
        await client.disconnect();
      } catch {
        // ignore cleanup errors
      }
      throw toReadableError(err);
    }
  },

  logout: async (): Promise<void> => {
    await client.disconnect();
  },
};