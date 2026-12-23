import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import type { Call } from '@voximplant/react-native-calls';
import {
  CallDirection,
  CallState,
  RejectMode,
} from '@voximplant/react-native-calls';
import {
  Mic,
  MicOff,
  Pause,
  Phone,
  PhoneOff,
  Play,
  User,
} from 'lucide-react-native';
import { useCallback, useEffect, useState, type ReactNode } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTheme } from '@/constants/theme';
import { useReadonlyWatchable } from '@/hooks/useReadonlyWatchable';
import type { RootStackParamList } from '@/navigation/types';
import { getCall, hangupCall } from '@/services/voximplant';
import { ensureMicrophonePermission } from '@/utils/microphone-permission';

const endedStates = new Set<CallState>([
  CallState.Disconnecting,
  CallState.Disconnected,
  CallState.Failed,
]);

const formatCallDuration = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
};

const callDurationAccessibilityLabel = (totalSeconds: number): string => {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) {
    return `${seconds} seconds`;
  }
  if (seconds === 0) {
    return `${minutes} minutes`;
  }
  return `${minutes} minutes ${seconds} seconds`;
};

const getCallStatusLabel = (
  state: CallState,
  onHold: boolean,
  isIncomingRinging: boolean,
): string => {
  if (isIncomingRinging) {
    return 'incoming call…';
  }

  if (onHold) {
    return 'on hold…';
  }

  switch (state) {
    case CallState.Created:
    case CallState.Connecting:
      return 'connection…';
    case CallState.Connected:
      return 'connected';
    case CallState.Reconnecting:
      return 'reconnecting…';
    case CallState.Disconnecting:
      return 'disconnecting…';
    default:
      return 'connection…';
  }
};

type CallControlButtonProps = {
  label: string;
  icon: ReactNode;
  active?: boolean;
  disabled?: boolean;
  busy?: boolean;
  tone?: 'default' | 'danger' | 'accept';
  onPress: () => void;
  accessibilityLabel: string;
};

const CallControlButton = ({
  label,
  icon,
  active = false,
  disabled = false,
  busy = false,
  tone = 'default',
  onPress,
  accessibilityLabel,
}: CallControlButtonProps) => (
  <Pressable
    style={({ pressed }) => [
      styles.controlItem,
      (pressed || disabled) && styles.dimmed,
    ]}
    onPress={onPress}
    disabled={disabled || busy}
    accessibilityRole="button"
    accessibilityLabel={accessibilityLabel}
    accessibilityState={{ disabled: disabled || busy, busy, selected: active }}>
    <View
      style={[
        styles.controlButton,
        tone === 'default' && active && styles.controlButtonActive,
        tone === 'danger' && styles.controlButtonDanger,
        tone === 'accept' && styles.controlButtonAccept,
      ]}>
      {busy ? <ActivityIndicator color={AppTheme.text} /> : icon}
    </View>
    <Text style={styles.controlLabel}>{label}</Text>
  </Pressable>
);

type CallScreenContentProps = {
  call: Call;
  destination: string;
  onLeave: () => void;
};

const CallScreenContent = ({
  call,
  destination,
  onLeave,
}: CallScreenContentProps) => {
  const callState = useReadonlyWatchable(call.state);
  const isMuted = useReadonlyWatchable(call.isMuted);
  const isOnHold = useReadonlyWatchable(call.isOnHold);
  const remoteDisplayName = useReadonlyWatchable(call.remoteDisplayName);
  const remoteUsername = useReadonlyWatchable(call.remoteUsername);
  const [isHangingUp, setIsHangingUp] = useState(false);
  const [holdBusy, setHoldBusy] = useState(false);
  const [isAnswering, setIsAnswering] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);

  const isIncomingRinging =
    call.direction === CallDirection.Incoming &&
    callState === CallState.Created;
  const controlsEnabled =
    callState === CallState.Connected ||
    callState === CallState.Reconnecting ||
    isOnHold;
  const holdEnabled = callState === CallState.Connected || isOnHold;

  useEffect(() => {
    if (callState !== CallState.Connected) {
      return;
    }

    const tick = () => {
      setDurationSeconds(Math.floor(call.duration / 1000));
    };

    tick();
    const intervalId = setInterval(tick, 250);

    return () => clearInterval(intervalId);
  }, [call, callState]);

  useEffect(() => {
    const unwatch = call.state.watch(
      (state) => {
        if (state === CallState.Failed) {
          Alert.alert('Call failed');
        }
        onLeave();
      },
      {
        immediate: true,
        guard: (state) => endedStates.has(state),
      },
    );

    return unwatch;
  }, [call, onLeave]);

  const onMuteToggle = () => {
    if (!controlsEnabled) return;
    call.mute(!isMuted);
  };

  const onHoldToggle = async () => {
    if (!holdEnabled || holdBusy) return;
    setHoldBusy(true);
    try {
      await call.hold(!isOnHold);
    } catch (err) {
      Alert.alert(
        'Hold failed',
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setHoldBusy(false);
    }
  };

  const onHangup = () => {
    if (isHangingUp) return;
    setIsHangingUp(true);
    if (isIncomingRinging) {
      call.reject(RejectMode.Decline);
      return;
    }
    hangupCall(call.id);
  };

  const onAnswer = async () => {
    if (!isIncomingRinging || isAnswering) return;
    setIsAnswering(true);
    try {
      const micGranted = await ensureMicrophonePermission();
      if (!micGranted) {
        Alert.alert(
          'Microphone access',
          'Voice calls require microphone permission. You can enable it in system settings.',
        );
        return;
      }
      call.answer();
    } catch (err) {
      Alert.alert(
        'Answer failed',
        err instanceof Error ? err.message : undefined,
      );
    } finally {
      setIsAnswering(false);
    }
  };

  const displayName =
    destination.trim() ||
    remoteDisplayName?.trim() ||
    remoteUsername?.trim() ||
    'Call';

  const statusText =
    callState === CallState.Connected
      ? formatCallDuration(durationSeconds)
      : getCallStatusLabel(callState, isOnHold, isIncomingRinging);

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.center}>
        <View style={styles.avatar}>
          <User color={AppTheme.text} size={56} />
        </View>
        <Text style={styles.destination} accessibilityRole="header">
          {displayName}
        </Text>
        <Text
          style={styles.status}
          accessibilityLabel={
            callState === CallState.Connected
              ? callDurationAccessibilityLabel(durationSeconds)
              : statusText
          }>
          {statusText}
        </Text>
      </View>

      <View style={styles.controls}>
        {isIncomingRinging ? (
          <View style={styles.incomingActionsRow}>
            <CallControlButton
              label="Decline"
              accessibilityLabel="Decline call"
              tone="danger"
              busy={isHangingUp}
              icon={<PhoneOff color={AppTheme.text} size={26} />}
              onPress={onHangup}
            />
            <CallControlButton
              label="Accept"
              accessibilityLabel="Accept call"
              tone="accept"
              busy={isAnswering}
              icon={<Phone color={AppTheme.text} size={26} />}
              onPress={onAnswer}
            />
          </View>
        ) : (
          <>
            <View style={styles.controlRow}>
              <CallControlButton
                label="Mute"
                accessibilityLabel={isMuted ? 'Unmute' : 'Mute'}
                active={isMuted}
                disabled={!controlsEnabled}
                icon={
                  isMuted ? (
                    <MicOff color={AppTheme.text} size={26} />
                  ) : (
                    <Mic color={AppTheme.text} size={26} />
                  )
                }
                onPress={onMuteToggle}
              />
              <CallControlButton
                label="Hold"
                accessibilityLabel={isOnHold ? 'Resume call' : 'Hold call'}
                active={isOnHold}
                disabled={!holdEnabled}
                busy={holdBusy}
                icon={
                  isOnHold ? (
                    <Play color={AppTheme.text} size={26} />
                  ) : (
                    <Pause color={AppTheme.text} size={26} />
                  )
                }
                onPress={onHoldToggle}
              />
            </View>

            <View style={styles.hangupRow}>
              <CallControlButton
                label="Hang up"
                accessibilityLabel="Hang up"
                tone="danger"
                busy={isHangingUp}
                icon={<PhoneOff color={AppTheme.text} size={26} />}
                onPress={onHangup}
              />
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
};

const CallScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList, 'Call'>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Call'>>();
  const { destination = '', callId = '' } = route.params ?? {};
  const call = callId ? getCall(callId) : null;

  const goMain = useCallback(() => {
    navigation.replace('Main');
  }, [navigation]);

  useEffect(() => {
    if (!callId) {
      goMain();
    }
  }, [callId, goMain]);

  if (!call) {
    return null;
  }

  return (
    <CallScreenContent
      call={call}
      destination={destination}
      onLeave={goMain}
    />
  );
};

export default CallScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    gap: 12,
  },
  avatar: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: AppTheme.avatar,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  destination: {
    color: AppTheme.text,
    fontSize: 24,
    fontWeight: '600',
    textAlign: 'center',
  },
  status: {
    color: AppTheme.textMuted,
    fontSize: 14,
    textAlign: 'center',
  },
  controls: {
    paddingHorizontal: 32,
    paddingBottom: 40,
    gap: 28,
  },
  controlRow: {
    flexDirection: 'row',
    justifyContent: 'space-evenly',
    alignItems: 'flex-start',
  },
  incomingActionsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    paddingHorizontal: 8,
  },
  controlItem: {
    alignItems: 'center',
    gap: 10,
    minWidth: 88,
  },
  controlButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: AppTheme.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  controlButtonActive: {
    backgroundColor: 'rgba(255, 255, 255, 0.18)',
  },
  controlButtonDanger: {
    backgroundColor: AppTheme.hangUp,
  },
  controlButtonAccept: {
    backgroundColor: AppTheme.action2,
  },
  controlLabel: {
    color: AppTheme.text,
    fontSize: 12,
    letterSpacing: 0.3,
  },
  hangupRow: {
    alignItems: 'center',
  },
  dimmed: {
    opacity: 0.55,
  },
});