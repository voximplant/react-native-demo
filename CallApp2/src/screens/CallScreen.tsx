import { useNavigation, useRoute } from '@react-navigation/native';
import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import type { RouteProp } from '@react-navigation/native';
import { PhoneOff } from 'lucide-react-native';
import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { CallState } from '@voximplant/react-native-calls';

import { AppTheme } from '@/constants/theme';
import type { RootStackParamList } from '@/navigation/types';
import { getCall, hangupCall } from '@/services/voximplant';

const endedStates = new Set<CallState>([
  CallState.Disconnecting,
  CallState.Disconnected,
  CallState.Failed,
]);

const CallScreen = () => {
  const navigation =
    useNavigation<NativeStackNavigationProp<RootStackParamList, 'Call'>>();
  const route = useRoute<RouteProp<RootStackParamList, 'Call'>>();
  const { destination = '', callId = '' } = route.params ?? {};
  const [isHangingUp, setIsHangingUp] = useState(false);

  const goMain = useCallback(() => {
    navigation.replace('Main');
  }, [navigation]);

  useEffect(() => {
    if (!callId) {
      goMain();
      return;
    }

    const call = getCall(callId);
    if (!call) {
      goMain();
      return;
    }

    const unwatch = call.state.watch(
      (state) => {
        if (state === CallState.Failed) {
          Alert.alert('Call failed');
        }
        goMain();
      },
      {
        immediate: true,
        guard: (state) => endedStates.has(state),
      },
    );

    return unwatch;
  }, [callId, goMain]);

  const onHangup = async () => {
    if (!callId || isHangingUp) return;
    setIsHangingUp(true);
    hangupCall(callId);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.content}>
        <Text style={styles.destination} accessibilityRole="header">
          {destination || 'Call'}
        </Text>
      </View>
      <View style={styles.footer}>
        <Pressable
          style={({ pressed }) => [
            styles.action,
            (pressed || isHangingUp) && styles.pressed,
          ]}
          onPress={onHangup}
          accessibilityRole="button"
          accessibilityLabel="Hang up"
          accessibilityState={{ disabled: isHangingUp, busy: isHangingUp }}>
          <View style={styles.hangupButton}>
            {isHangingUp ? (
              <ActivityIndicator color={AppTheme.text} />
            ) : (
              <PhoneOff color={AppTheme.text} size={32} />
            )}
          </View>
          <Text style={styles.hangupLabel}>Hang up</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default CallScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  destination: {
    color: AppTheme.text,
    fontSize: 22,
    fontWeight: '600',
    textAlign: 'center',
  },
  footer: {
    alignItems: 'center',
    paddingBottom: 32,
  },
  action: {
    alignItems: 'center',
    gap: 8,
  },
  hangupButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: AppTheme.hangUp,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: {
    opacity: 0.9,
  },
  hangupLabel: {
    color: AppTheme.text,
    fontSize: 12,
    letterSpacing: 0.4,
  },
});