import { Stack, usePathname } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';

import { ReconnectingBanner } from '@/components/ReconnectingBanner';
import { AppTheme } from '@/constants/theme';
import { useSessionState } from '@/hooks/useSessionState';
import { ClientState, voximplantService } from '@/services/voximplant';

SplashScreen.preventAutoHideAsync();

const RootLayout = () => {
  const [sessionReady, setSessionReady] = useState(false);
  const sessionState = useSessionState();
  const currentPath = usePathname();
  const isReconnecting = sessionState === ClientState.Reconnecting;
  const keepCurrentScreen = isReconnecting || sessionState === ClientState.Disconnecting;
  const showMain =
    sessionState === ClientState.LoggedIn || (keepCurrentScreen && currentPath === '/main');

  useEffect(() => {
    voximplantService
      .restoreSavedAuthentication()
      .catch(() => console.warn('Could not refresh the saved Voximplant credentials'))
      .finally(() => setSessionReady(true));
  }, []);

  useEffect(() => {
    if (sessionReady) SplashScreen.hide();
  }, [sessionReady]);

  if (!sessionReady) return null;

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