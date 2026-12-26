import { Modal, Platform, Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';

import { colors } from '../design/theme';
import { habitIcons } from '../lib/habitIcons';

type Props = {
  selected: string;
  visible: boolean;
  heading?: string;
  onClose: () => void;
  onSelect: (id: string) => void;
};

export function HabitIconPicker({ selected, visible, heading = 'Choose an icon', onClose, onSelect }: Props) {
  return (
    <Modal
      allowSwipeDismissal={Platform.OS === 'ios'}
      animationType="slide"
      onRequestClose={onClose}
      presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : 'fullScreen'}
      visible={visible}
    >
      <SafeAreaView style={styles.page}>
        <View style={styles.header}>
          <View style={styles.heading}>
            <Text accessibilityRole="header" style={styles.title}>{heading}</Text>
            <Text style={styles.subtitle}>Pick a symbol for your habit.</Text>
          </View>
          <Pressable accessibilityRole="button" hitSlop={8} onPress={onClose} style={styles.close}>
            <Text style={styles.closeText}>Done</Text>
          </Pressable>
        </View>
        <ScrollView contentContainerStyle={styles.grid}>
          {habitIcons.map(({ id, label, Icon }) => (
            <Pressable
              key={id}
              accessibilityLabel={label}
              accessibilityRole="radio"
              accessibilityState={{ checked: selected === id }}
              onPress={() => onSelect(id)}
              style={[styles.option, selected === id && styles.selected]}
            >
              <Icon color={colors.primary} size={24} />
              <Text numberOfLines={2} style={styles.optionText}>{label}</Text>
            </Pressable>
          ))}
        </ScrollView>
      </SafeAreaView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  page: { backgroundColor: colors.background, flex: 1 },
  header: { alignItems: 'center', flexDirection: 'row', padding: 20 },
  heading: { flex: 1 },
  title: { color: colors.text, fontSize: 22, fontWeight: '800' },
  subtitle: { color: colors.muted, fontSize: 13, marginTop: 4 },
  close: { padding: 12 },
  closeText: { color: colors.primary, fontSize: 15, fontWeight: '700' },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, padding: 16, paddingBottom: 36 },
  option: { alignItems: 'center', backgroundColor: colors.white, borderColor: colors.border, borderRadius: 12, borderWidth: 1, justifyContent: 'center', minHeight: 76, padding: 6, width: '23%' },
  selected: { backgroundColor: colors.lavender, borderColor: colors.primary, borderWidth: 2 },
  optionText: { color: colors.text, fontSize: 10, marginTop: 6, textAlign: 'center' },
});
