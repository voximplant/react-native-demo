import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from 'react-native';

import { AppTheme } from '@/constants/theme';
import type { VoxNode } from '@/services/voximplant';

type NodePickerProps = {
  nodes: VoxNode[];
  value: string;
  onChange: (id: string) => void;
  disabled: boolean;
  style: ViewStyle;
};

export const NodePicker = ({
  nodes,
  value,
  onChange,
  disabled,
  style,
}: NodePickerProps) => {
  const [visible, setVisible] = useState(false);
  const selected = nodes.find((node) => node.id === value);

  const open = () => {
    Keyboard.dismiss();
    setVisible(true);
  };

  const close = () => {
    setVisible(false);
  };

  return (
    <>
      <Pressable
        style={style}
        accessibilityRole="combobox"
        accessibilityLabel="Voximplant node"
        accessibilityValue={{ text: selected?.label }}
        disabled={disabled}
        onPress={open}>
        <SymbolView
          name={{ ios: 'server.rack', android: 'dns', web: 'dns' }}
          tintColor={AppTheme.text}
          size={22}
        />
        <Text style={styles.label}>{selected?.label ?? 'Select node'}</Text>
        <SymbolView
          name={{ ios: 'chevron.down', android: 'expand_more', web: 'expand_more' }}
          tintColor={AppTheme.hint}
          size={20}
        />
      </Pressable>

      <Modal visible={visible && !disabled} transparent animationType="fade" onRequestClose={close}>
        <View style={styles.backdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={close} accessible={false} />
          <View style={styles.dialog} onAccessibilityEscape={close}>
            <Text style={styles.title} accessibilityRole="header">Select node</Text>
            <ScrollView>
              {nodes.map((node) => (
                <Pressable
                  key={node.id}
                  accessibilityRole="radio"
                  accessibilityState={{ checked: node.id === value }}
                  style={({ pressed }) => [styles.option, pressed && styles.pressed]}
                  onPress={() => {
                    onChange(node.id);
                    close();
                  }}>
                  <Text style={styles.label}>{node.label}</Text>
                  {node.id === value && (
                    <SymbolView
                      name={{ ios: 'checkmark', android: 'check', web: 'check' }}
                      tintColor={AppTheme.text}
                      size={20}
                    />
                  )}
                </Pressable>
              ))}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </>
  );
};

const styles = StyleSheet.create({
  label: {
    flex: 1,
    color: AppTheme.text,
    fontSize: 14,
  },
  backdrop: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: 'rgba(0, 0, 0, 0.45)',
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    maxHeight: '70%',
    borderRadius: 24,
    paddingVertical: 12,
    backgroundColor: AppTheme.banner,
  },
  title: {
    color: AppTheme.text,
    fontSize: 18,
    fontWeight: '600',
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 48,
    paddingHorizontal: 20,
  },
  pressed: {
    backgroundColor: AppTheme.surface,
  },
});
