import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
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
import { useSessionState } from '@/hooks/useSessionState';
import { ClientState, voximplantService } from '@/services/voximplant';

const MainScreen = () => {
  const sessionState = useSessionState();
  const isReconnecting = sessionState === ClientState.Reconnecting;
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const displayName = voximplantService.displayName?.trim() || 'User';

  const onLogout = async () => {
    setIsLoggingOut(true);
    try {
      await voximplantService.logout();
    } catch (err) {
      Alert.alert('Logout failed', err instanceof Error ? err.message : undefined);
    } finally {
      setIsLoggingOut(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safe, isReconnecting && styles.bannerSpace]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <SymbolView
            name={{ ios: 'person.fill', android: 'person', web: 'person' }}
            tintColor={AppTheme.text}
            size={24}
          />
        </View>
        <View style={styles.profile}>
          <Text style={styles.name} numberOfLines={1} accessibilityRole="header">
            {displayName}
          </Text>
          <Text style={styles.status}>{isLoggingOut ? 'Logging out…' : 'Logged in'}</Text>
        </View>
        <Pressable
          style={({ pressed }) => [
            styles.logoutButton,
            (pressed || isLoggingOut) && styles.dimmed,
          ]}
          accessibilityRole="button"
          accessibilityLabel="Log out"
          accessibilityState={{ disabled: isLoggingOut, busy: isLoggingOut }}
          onPress={onLogout}
          disabled={isLoggingOut}>
          {isLoggingOut ? (
            <ActivityIndicator color={AppTheme.text} />
          ) : (
            <SymbolView
              name={{
                ios: 'rectangle.portrait.and.arrow.right',
                android: 'logout',
                web: 'logout',
              }}
              tintColor={AppTheme.text}
              size={22}
            />
          )}
          <Text style={styles.logoutLabel}>Log out</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
};

export default MainScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  bannerSpace: {
    paddingTop: 48,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: AppTheme.avatar,
    alignItems: 'center',
    justifyContent: 'center',
  },
  profile: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: AppTheme.text,
    fontSize: 18,
    fontWeight: '600',
  },
  status: {
    color: AppTheme.hint,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 48,
    paddingHorizontal: 16,
    borderRadius: 24,
    backgroundColor: AppTheme.surface,
  },
  dimmed: {
    opacity: 0.65,
  },
  logoutLabel: {
    color: AppTheme.text,
    fontSize: 14,
    fontWeight: '500',
  },
});
