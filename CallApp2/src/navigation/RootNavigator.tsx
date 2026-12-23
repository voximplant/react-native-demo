import {
  NavigationContainer,
  useNavigationContainerRef,
} from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { ReconnectingBanner } from '@/components/ReconnectingBanner';
import { AppTheme } from '@/constants/theme';
import { useSessionState } from '@/hooks/useSessionState';
import {
  resolveCallDisplayName,
  subscribeIncomingCalls,
  voximplantService,
} from '@/services/voximplant';
import { RejectMode } from '@voximplant/react-native-calls';
import { ClientState } from '@voximplant/react-native-core';
import CallScreen from '@/screens/CallScreen';
import LoginScreen from '@/screens/LoginScreen';
import MainScreen from '@/screens/MainScreen';

import type { RootStackParamList } from './types';

const Stack = createNativeStackNavigator<RootStackParamList>();

export const RootNavigator = () => {
  const [sessionReady, setSessionReady] = useState(false);
  const sessionState = useSessionState();
  const navigationRef = useNavigationContainerRef<RootStackParamList>();
  const [currentRoute, setCurrentRoute] =
    useState<keyof RootStackParamList>('Login');

  const isReconnecting = sessionState === ClientState.Reconnecting;
  const keepCurrentScreen =
    isReconnecting || sessionState === ClientState.Disconnecting;
  const showMain =
    sessionState === ClientState.LoggedIn ||
    (keepCurrentScreen &&
      (currentRoute === 'Main' || currentRoute === 'Call'));
  const canReceiveCalls = showMain;

  useEffect(() => {
    voximplantService
      .restoreSavedAuthentication()
      .catch(() =>
        console.warn('Could not refresh the saved Voximplant credentials'),
      )
      .finally(() => setSessionReady(true));
  }, []);

  useEffect(() => {
    if (!sessionReady || !navigationRef.isReady()) {
      return;
    }

    if (showMain && currentRoute === 'Login') {
      navigationRef.reset({ index: 0, routes: [{ name: 'Main' }] });
    } else if (!showMain && !keepCurrentScreen && currentRoute !== 'Login') {
      navigationRef.reset({ index: 0, routes: [{ name: 'Login' }] });
    }
  }, [
    sessionReady,
    showMain,
    keepCurrentScreen,
    currentRoute,
    navigationRef,
  ]);

  useEffect(() => {
    if (!sessionReady || !navigationRef.isReady() || !canReceiveCalls) {
      return;
    }

    return subscribeIncomingCalls((call) => {
      const route = navigationRef.getCurrentRoute()?.name;
      if (route === 'Call') {
        call.reject(RejectMode.Busy);
        return;
      }

      navigationRef.navigate('Call', {
        callId: call.id,
        destination: resolveCallDisplayName(call, 'Incoming call'),
      });
    });
  }, [sessionReady, canReceiveCalls, navigationRef]);

  const syncRoute = () => {
    const route = navigationRef.getCurrentRoute()?.name;
    if (route === 'Login' || route === 'Main' || route === 'Call') {
      setCurrentRoute(route);
    }
  };

  if (!sessionReady) {
    return null;
  }

  return (
    <SafeAreaProvider>
      <StatusBar barStyle="light-content" />
      <NavigationContainer
        ref={navigationRef}
        onReady={syncRoute}
        onStateChange={syncRoute}>
        <Stack.Navigator
          initialRouteName="Login"
          screenOptions={{
            headerShown: false,
            contentStyle: { backgroundColor: AppTheme.background },
          }}>
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="Main" component={MainScreen} />
          <Stack.Screen name="Call" component={CallScreen} />
        </Stack.Navigator>
      </NavigationContainer>
      {isReconnecting && <ReconnectingBanner />}
    </SafeAreaProvider>
  );
};