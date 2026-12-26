import { StyleSheet } from 'react-native';

import { colors } from '../theme';

export const styles = StyleSheet.create({
  safeArea: { backgroundColor: 'transparent' },
  tabs: {
    alignSelf: 'center', backgroundColor: colors.white, borderColor: colors.border,
    borderCurve: 'continuous', borderRadius: 100, borderWidth: 1, flexDirection: 'row',
    marginBottom: 4, marginHorizontal: 14, maxWidth: 560, paddingHorizontal: 8, width: '94%',
    shadowColor: '#252050', shadowOffset: { width: 0, height: 5 }, shadowOpacity: 0.09, shadowRadius: 16,
  },
  tab: { alignItems: 'center', flex: 1, gap: 3, justifyContent: 'center', minHeight: 62 },
  icon: { alignItems: 'center', borderRadius: 100, height: 30, justifyContent: 'center', width: 50 },
  selectedIcon: { backgroundColor: colors.lavender },
  label: { color: colors.muted, fontSize: 11, fontWeight: '500' },
  selectedLabel: { color: colors.primary, fontWeight: '600' },
});
