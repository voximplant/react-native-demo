import { ActivityIndicator, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { AppTheme } from '@/constants/theme';

export const ReconnectingBanner = () => {
  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      pointerEvents="none"
      style={styles.banner}>
      <ActivityIndicator color={AppTheme.text} />
      <Text accessibilityRole="alert" style={styles.message}>
        Reconnecting…
      </Text>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    paddingVertical: 12,
    backgroundColor: AppTheme.banner,
  },
  message: {
    color: AppTheme.text,
    fontSize: 15,
    fontWeight: '600',
  },
});
