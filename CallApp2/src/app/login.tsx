import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { NodePicker } from '@/components/NodePicker';
import { AppTheme } from '@/constants/theme';
import { useSessionState } from '@/hooks/useSessionState';
import {
  ClientState,
  type ClientStateType,
  voximplantService,
} from '@/services/voximplant';
import {
  loadCredentials,
  saveCredentials,
} from '@/storage/credentials.storage';

const progressMessages: Partial<Record<ClientStateType, string>> = {
  [ClientState.Connecting]: 'Connecting…',
  [ClientState.Connected]: 'Connected',
  [ClientState.LoggingIn]: 'Logging in…',
  [ClientState.Disconnecting]: 'Disconnecting…',
};

const LoginScreen = () => {
  const sessionState = useSessionState();
  const defaultNodeId = voximplantService.nodes[0]?.id ?? 'NODE_1';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [nodeId, setNodeId] = useState(defaultNodeId);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [credentialsLoaded, setCredentialsLoaded] = useState(false);

  useEffect(() => {
    loadCredentials().then((saved) => {
      if (saved) {
        setUsername(saved.username);
        setPassword(saved.password);
        setNodeId(saved.nodeId);
      }
      setCredentialsLoaded(true);
    });
  }, []);

  const progress =
    progressMessages[sessionState] ?? (isSubmitting ? 'Signing in…' : null);
  const canEdit =
    credentialsLoaded && !isSubmitting && sessionState === ClientState.Disconnected;
  const canSubmit = canEdit && username.trim().length > 0 && password.length > 0;

  const onLogin = async () => {
    Keyboard.dismiss();
    const credentials = { username: username.trim(), password, nodeId };
    setIsSubmitting(true);
    try {
      await voximplantService.login(credentials);

    } catch (err) {
      Alert.alert('Login failed', err instanceof Error ? err.message : undefined);
      return;
    } finally {
      setIsSubmitting(false);
    }

    try {
      await saveCredentials(credentials);
    } catch {
      Alert.alert('Could not save login details');
    }
  }

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Image
              source={require('@/assets/images/vox.svg')}
              style={styles.logo}
              contentFit="contain"
            />
          </View>
          <Text style={styles.title}>Voximplant</Text>
          <Text style={styles.title}>Call Demo v2</Text>
          <View style={styles.status}>
            {progress && <ActivityIndicator color={AppTheme.text} />}
            <Text accessibilityLiveRegion="polite" style={styles.statusText}>
              {progress ?? 'Sign in to continue'}
            </Text>
          </View>
        </View>

        <View style={[styles.form, !canEdit && styles.disabled]}>
          <View style={styles.field}>
            <SymbolView
              name={{ ios: 'at', android: 'alternate_email', web: 'alternate_email' }}
              tintColor={AppTheme.text}
              size={22}
            />
            <TextInput
              style={styles.input}
              accessibilityLabel="Username"
              placeholder="user@app.account.voximplant.com"
              placeholderTextColor={AppTheme.hint}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              value={username}
              onChangeText={setUsername}
              editable={canEdit}
            />
          </View>
          <View style={styles.field}>
            <SymbolView
              name={{ ios: 'lock.fill', android: 'lock', web: 'lock' }}
              tintColor={AppTheme.text}
              size={22}
            />
            <TextInput
              style={styles.input}
              accessibilityLabel="Password"
              placeholder="Password"
              placeholderTextColor={AppTheme.hint}
              secureTextEntry
              value={password}
              onChangeText={setPassword}
              editable={canEdit}
            />
          </View>
          <NodePicker
            style={styles.field}
            nodes={voximplantService.nodes}
            value={nodeId}
            onChange={setNodeId}
            disabled={!canEdit}
          />
        </View>

        <View style={styles.footer}>
          <Pressable
            style={({ pressed }) => [
              styles.action,
              !canSubmit && styles.disabled,
              pressed && styles.pressed,
            ]}
            onPress={onLogin}
            accessibilityRole="button"
            accessibilityLabel="Log in"
            accessibilityState={{ disabled: !canSubmit, busy: !!progress }}
            disabled={!canSubmit}>

            <View style={styles.loginButton}>
              <SymbolView
                name={{ ios: 'arrow.right.to.line', android: 'login', web: 'login' }}
                tintColor={AppTheme.onAction2}
                size={32}
              />
            </View>
            <Text style={styles.loginButtonText}>Log in</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: AppTheme.background,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 32,
    paddingBottom: 12,
  },
  header: {
    flexGrow: 2,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  logo: {
    width: 48,
    height: 48,
  },
  title: {
    color: AppTheme.text,
    fontSize: 20,
    fontWeight: '600',
    lineHeight: 24,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    minHeight: 20,
    marginTop: 2,
  },
  statusText: {
    color: AppTheme.hint,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  form: {
    gap: 12,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 52,
    backgroundColor: AppTheme.surface,
    borderRadius: 26,
    paddingHorizontal: 18,
  },
  input: {
    flex: 1,
    minHeight: 52,
    paddingHorizontal: 0,
    color: AppTheme.text,
    fontSize: 14,
  },
  footer: {
    flexGrow: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingTop: 32,
  },
  action: {
    alignItems: 'center',
    gap: 8,
  },
  loginButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: AppTheme.action2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  disabled: {
    opacity: 0.65,
  },
  pressed: {
    opacity: 0.9,
  },
  loginButtonText: {
    color: AppTheme.text,
    fontSize: 12,
    letterSpacing: 0.4,
  },
});