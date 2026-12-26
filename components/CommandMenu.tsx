import { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors } from '../design/theme';

type Command = { label: string; hint: string; onPress: () => void };
type Props = { visible: boolean; onClose: () => void; onNavigate: (tab: 'today' | 'routines' | 'progress') => void; onCreateRoutine: () => void };

export function CommandMenu({ visible, onClose, onNavigate, onCreateRoutine }: Props) {
  const [query, setQuery] = useState('');
  const commands: Command[] = [
    { label: 'Go to Today', hint: '⌘ / Ctrl 1', onPress: () => onNavigate('today') },
    { label: 'Go to Routines', hint: '⌘ / Ctrl 2', onPress: () => onNavigate('routines') },
    { label: 'Go to Progress', hint: '⌘ / Ctrl 3', onPress: () => onNavigate('progress') },
    { label: 'Create a routine', hint: '⌘ / Ctrl 4', onPress: onCreateRoutine },
  ];
  const filteredCommands = useMemo(
    () => commands.filter((command) => command.label.toLowerCase().includes(query.trim().toLowerCase())),
    [commands, query],
  );

  return (
    <Modal animationType="fade" onRequestClose={onClose} transparent visible={visible}>
      <Pressable accessibilityLabel="Close command menu" onPress={onClose} style={styles.backdrop}>
        <Pressable onPress={(event) => event.stopPropagation()} style={styles.panel}>
          <Text style={styles.eyebrow}>QUICK ACTIONS</Text>
          <TextInput
            accessibilityLabel="Search commands"
            autoFocus
            onChangeText={setQuery}
            placeholder="What would you like to do?"
            placeholderTextColor={colors.placeholder}
            returnKeyType="search"
            style={styles.input}
            value={query}
          />
          <View style={styles.commands}>
            {filteredCommands.map((command) => (
              <Pressable
                accessibilityRole="button"
                key={command.label}
                onPress={() => { onClose(); command.onPress(); }}
                style={styles.command}
              >
                <Text style={styles.commandText}>{command.label}</Text>
                <Text style={styles.hint}>{command.hint}</Text>
              </Pressable>
            ))}
            {filteredCommands.length === 0 && <Text style={styles.empty}>No matching actions</Text>}
          </View>
          <Text style={styles.footer}>Search or use a command shortcut</Text>
        </Pressable>
      </Pressable>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { alignItems: 'center', backgroundColor: 'rgba(24,32,53,0.28)', flex: 1, justifyContent: 'flex-start', paddingHorizontal: 20, paddingTop: '12%' },
  panel: { backgroundColor: colors.white, borderColor: colors.border, borderCurve: 'continuous', borderRadius: 24, borderWidth: 1, maxWidth: 520, padding: 18, width: '100%' },
  eyebrow: { color: colors.green, fontSize: 11, fontWeight: '800', letterSpacing: 1.7, marginBottom: 10 },
  input: { backgroundColor: colors.background, borderCurve: 'continuous', borderRadius: 15, color: colors.text, fontSize: 16, minHeight: 50, paddingHorizontal: 15 },
  commands: { gap: 5, marginTop: 13 },
  command: { alignItems: 'center', borderCurve: 'continuous', borderRadius: 13, flexDirection: 'row', justifyContent: 'space-between', minHeight: 48, paddingHorizontal: 12 },
  commandText: { color: colors.text, fontSize: 15, fontWeight: '600' },
  hint: { backgroundColor: colors.background, borderRadius: 8, color: colors.muted, fontSize: 12, fontWeight: '700', overflow: 'hidden', paddingHorizontal: 9, paddingVertical: 5 },
  empty: { color: colors.muted, padding: 14, textAlign: 'center' },
  footer: { color: colors.muted, fontSize: 12, marginTop: 12, textAlign: 'center' },
});
