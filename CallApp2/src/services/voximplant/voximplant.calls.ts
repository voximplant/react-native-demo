import { CallManager, type Call } from '@voximplant/react-native-calls';
import { Core } from '@voximplant/react-native-core';

let callsReady = false;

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