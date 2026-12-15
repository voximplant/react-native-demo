import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';

import { ReconnectingBanner } from '@/components/ReconnectingBanner';
import { AppTheme } from '@/constants/theme';
import { useSessionState } from '@/hooks/useSessionState';
import { ClientState } from '@/services/voximplant';

SplashScreen.preventAutoHideAsync();

const RootLayout = () => {
  const sessionState = useSessionState();
  const currentPath = usePathname();
  const isReconnecting = sessionState === ClientState.Reconnecting;
  const keepCurrentScreen = isReconnecting || sessionState === ClientState.Disconnecting;
  const showMain =
    sessionState === ClientState.LoggedIn || (keepCurrentScreen && currentPath === '/main');

  useEffect(() => {
    SplashScreen.hideAsync();
  }, []);

  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: AppTheme.background },
        }}>
        <Stack.Protected guard={!showMain}>
          <Stack.Screen name="login" />
          <Stack.Screen name="index" />
        </Stack.Protected>
        <Stack.Protected guard={showMain} redirectTo="login">
          <Stack.Screen name="main" />
        </Stack.Protected>
      </Stack>
      {isReconnecting && <ReconnectingBanner />}
    </>
  );
};

export default RootLayout;