import { ChartColumnIncreasing, CircleCheck, Command, Layers } from 'lucide-react-native';
import { Platform, Pressable, SafeAreaView, StyleSheet, Text, View } from 'react-native';

import { styles } from '../design/styles/bottomNavigationStyles';
import { colors } from '../design/theme';

export type MainTab = 'today' | 'routines' | 'progress';

type Props = {
  activeTab: MainTab;
  onTabChange: (tab: MainTab) => void;
  onOpenCommands?: () => void;
};

export function BottomNavigation({ activeTab, onTabChange, onOpenCommands }: Props) {
  return (
    <SafeAreaView style={styles.safeArea}>
      {Platform.OS === 'web' && onOpenCommands && (
        <View style={commandStyles.webActions}>
          <Pressable accessibilityLabel="Open command menu, Control or Command K" onPress={onOpenCommands} style={commandStyles.commandButton}>
            <Command color={colors.muted} size={16} />
            <Text style={commandStyles.commandHint}>⌘ / Ctrl K</Text>
          </Pressable>
        </View>
      )}
      <View style={styles.tabs}>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'today' }}
          onPress={() => onTabChange('today')}
          style={styles.tab}
        >
          <View style={[styles.icon, activeTab === 'today' && styles.selectedIcon]}>
            <CircleCheck color={activeTab === 'today' ? colors.primary : colors.muted} size={20} />
          </View>
          <Text style={[styles.label, activeTab === 'today' && styles.selectedLabel]}>Today</Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'routines' }}
          onPress={() => onTabChange('routines')}
          style={styles.tab}
        >
          <View style={[styles.icon, activeTab === 'routines' && styles.selectedIcon]}>
            <Layers color={activeTab === 'routines' ? colors.primary : colors.muted} size={20} />
          </View>
          <Text style={[styles.label, activeTab === 'routines' && styles.selectedLabel]}>Routines</Text>
        </Pressable>
        <Pressable
          accessibilityRole="tab"
          accessibilityState={{ selected: activeTab === 'progress' }}
          onPress={() => onTabChange('progress')}
          style={styles.tab}
        >
          <View style={[styles.icon, activeTab === 'progress' && styles.selectedIcon]}>
            <ChartColumnIncreasing color={activeTab === 'progress' ? colors.primary : colors.muted} size={20} />
          </View>
          <Text style={[styles.label, activeTab === 'progress' && styles.selectedLabel]}>Progress</Text>
        </Pressable>
      </View>
    </SafeAreaView>
  );
}

const commandStyles = StyleSheet.create({
  webActions: { alignItems: 'flex-end', paddingHorizontal: 10 },
  commandButton: { alignItems: 'center', backgroundColor: colors.background, borderCurve: 'continuous', borderRadius: 12, flexDirection: 'row', gap: 7, justifyContent: 'center', marginBottom: 8, minHeight: 40, paddingHorizontal: 13 },
  commandHint: { color: colors.muted, fontSize: 12, fontWeight: '700' },
});
