import { SymbolView } from "expo-symbols";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Keyboard,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { AppTheme } from "@/constants/theme";
import { useSessionState } from "@/hooks/useSessionState";
import {
  ClientState,
  createCall,
  voximplantService,
} from "@/services/voximplant";
import {
  loadCallDestination,
  saveCallDestination,
} from "@/storage/call-destination.storage";
import { ensureMicrophonePermission } from "@/utils/microphone-permission";

const MainScreen = () => {
  const router = useRouter();
  const sessionState = useSessionState();
  const isReconnecting = sessionState === ClientState.Reconnecting;
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [destination, setDestination] = useState("");
  const [isCalling, setIsCalling] = useState(false);
  const displayName = voximplantService.displayName?.trim() || "User";
  const canCall =
    !isReconnecting &&
    !isLoggingOut &&
    !isCalling &&
    destination.trim().length > 0;

  useEffect(() => {
    loadCallDestination()
      .then(setDestination)
      .catch(() => {});
    ensureMicrophonePermission().catch(() => {});
  }, []);

  const onDestinationChange = (value: string) => {
    setDestination(value);
    saveCallDestination(value).catch(() => {});
  };

  const onCall = async () => {
    Keyboard.dismiss();
    const trimmed = destination.trim();
    if (!trimmed || isCalling) return;

    setIsCalling(true);
    try {
      const micGranted = await ensureMicrophonePermission();
      if (!micGranted) {
        Alert.alert(
          "Microphone access",
          "Voice calls require microphone permission. You can enable it in system settings."
        );
        return;
      }

      const call = createCall(trimmed);
      if (!call) {
        Alert.alert("Call failed", "Could not start the call.");
        return;
      }
      router.push({
        pathname: "/call",
        params: { destination: trimmed, callId: call.id },
      });
    } catch (err) {
      Alert.alert(
        "Call failed",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsCalling(false);
    }
  };

  const onLogout = async () => {
    setIsLoggingOut(true);
    try {
      await voximplantService.logout();
    } catch (err) {
      Alert.alert(
        "Logout failed",
        err instanceof Error ? err.message : undefined
      );
    } finally {
      setIsLoggingOut(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safe, isReconnecting && styles.bannerSpace]}>
      <View style={styles.header}>
        <View style={styles.avatar}>
          <SymbolView
            name={{ ios: "person.fill", android: "person", web: "person" }}
            tintColor={AppTheme.text}
            size={24}
          />
        </View>
        <View style={styles.profile}>
          <Text
            style={styles.name}
            numberOfLines={1}
            accessibilityRole="header"
          >
            {displayName}
          </Text>
          <Text style={styles.status}>
            {isLoggingOut ? "Logging out…" : "Logged in"}
          </Text>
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
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <ActivityIndicator color={AppTheme.text} />
          ) : (
            <SymbolView
              name={{
                ios: "rectangle.portrait.and.arrow.right",
                android: "logout",
                web: "logout",
              }}
              tintColor={AppTheme.text}
              size={22}
            />
          )}
          <Text style={styles.logoutLabel}>Log out</Text>
        </Pressable>
      </View>

      <View style={styles.body}>
        <View style={[styles.field, isReconnecting && styles.disabled]}>
          <SymbolView
            name={{ ios: "number.square", android: "numbers", web: "numbers" }}
            tintColor={AppTheme.text}
            size={22}
          />
          <TextInput
            style={styles.input}
            accessibilityLabel="Call destination"
            placeholder="Call destination"
            placeholderTextColor={AppTheme.hint}
            autoCapitalize="none"
            autoCorrect={false}
            value={destination}
            onChangeText={onDestinationChange}
            editable={!isReconnecting && !isCalling}
          />
        </View>

        <Pressable
          style={({ pressed }) => [
            styles.callAction,
            !canCall && styles.disabled,
            pressed && styles.pressed,
          ]}
          onPress={onCall}
          accessibilityRole="button"
          accessibilityLabel="Call"
          accessibilityState={{ disabled: !canCall, busy: isCalling }}
          disabled={!canCall}
        >
          <View style={styles.callButton}>
            {isCalling ? (
              <ActivityIndicator color={AppTheme.onAction2} />
            ) : (
              <SymbolView
                name={{ ios: "phone.fill", android: "call", web: "call" }}
                tintColor={AppTheme.onAction2}
                size={32}
              />
            )}
          </View>
          <Text style={styles.callLabel}>Call</Text>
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
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: AppTheme.avatar,
    alignItems: "center",
    justifyContent: "center",
  },
  profile: {
    flex: 1,
    gap: 2,
  },
  name: {
    color: AppTheme.text,
    fontSize: 18,
    fontWeight: "600",
  },
  status: {
    color: AppTheme.hint,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  logoutButton: {
    flexDirection: "row",
    alignItems: "center",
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
    fontWeight: "500",
  },
  body: {
    flex: 1,
    justifyContent: "center",
    gap: 24,
    paddingHorizontal: 24,
    maxWidth: 400,
    width: "100%",
    alignSelf: "center",
  },
  field: {
    flexDirection: "row",
    alignItems: "center",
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
  callAction: {
    alignItems: "center",
    gap: 8,
  },
  callButton: {
    width: 64,
    height: 64,
    borderRadius: 32,
    backgroundColor: AppTheme.action2,
    alignItems: "center",
    justifyContent: "center",
  },
  callLabel: {
    color: AppTheme.text,
    fontSize: 12,
    letterSpacing: 0.4,
  },
  pressed: {
    opacity: 0.9,
  },
  disabled: {
    opacity: 0.65,
  },
});
