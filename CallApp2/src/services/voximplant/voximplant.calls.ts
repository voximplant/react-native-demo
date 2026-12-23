import {
  CallManager,
  CallManagerEvent,
  CallState,
  RejectMode,
  type Call,
  type CallManagerIncomingCall,
} from '@voximplant/react-native-calls';
import { Core } from '@voximplant/react-native-core';

let callsReady = false;

const endedStates = new Set<CallState>([
  CallState.Disconnecting,
  CallState.Disconnected,
  CallState.Failed,
]);

const isActiveCall = (call: Call): boolean => !endedStates.has(call.state.value);

export const initCalls = (): void => {
  if (callsReady) return;
  Core.getInstance().initialize();
  CallManager.getInstance();
  callsReady = true;
};

export const createCall = (destination: string): Call | null => {
  initCalls();
  const call = CallManager.getInstance().createCall(destination.trim(), {});

  if (!call) return null;
  call.start();

  return call;
};

export const getCall = (callId: string): Call | null =>
  CallManager.getInstance().calls.get(callId) ?? null;

export const hangupCall = (callId: string): void => {
  getCall(callId)?.hangup();
};

export const resolveCallDisplayName = (call: Call, fallback = 'Call'): string =>
  call.remoteDisplayName.value?.trim() ||
  call.remoteUsername.value?.trim() ||
  fallback;

export type IncomingCallHandler = (call: Call) => void;

export const subscribeIncomingCalls = (
  onIncomingCall: IncomingCallHandler,
): (() => void) => {
  initCalls();
  const callManager = CallManager.getInstance();

  const handler = ({ payload }: CallManagerIncomingCall) => {
    const call = getCall(payload.callId);
    if (!call || call.state.value !== CallState.Created) {
      return;
    }

    const hasAnotherActiveCall = [...callManager.calls.values()].some(
      (other) => other.id !== call.id && isActiveCall(other),
    );
    if (hasAnotherActiveCall) {
      call.reject(RejectMode.Busy);
      return;
    }

    onIncomingCall(call);
  };

  callManager.addEventListener(CallManagerEvent.IncomingCall, handler);

  return () => {
    callManager.removeEventListener(CallManagerEvent.IncomingCall, handler);
  };
};