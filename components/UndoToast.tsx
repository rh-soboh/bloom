import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors } from '../design/theme';

type Props = { message: string; onUndo: () => void; onDismiss: () => void };

export function UndoToast({ message, onUndo, onDismiss }: Props) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, 5000);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <View accessibilityLiveRegion="polite" style={styles.container}>
      <Text style={styles.message}>{message}</Text>
      <Pressable accessibilityRole="button" hitSlop={10} onPress={onUndo} style={styles.button}>
        <Text style={styles.buttonText}>Undo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center', backgroundColor: colors.text, borderCurve: 'continuous', borderRadius: 18,
    bottom: 18, elevation: 8, flexDirection: 'row', justifyContent: 'space-between', left: 16,
    paddingHorizontal: 18, paddingVertical: 13, position: 'absolute', right: 16, shadowColor: '#182035',
    shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.18, shadowRadius: 12,
  },
  message: { color: colors.white, flex: 1, fontSize: 14, fontWeight: '500' },
  button: { minHeight: 40, justifyContent: 'center', paddingLeft: 16 },
  buttonText: { color: '#C8F0D8', fontSize: 14, fontWeight: '700' },
});
