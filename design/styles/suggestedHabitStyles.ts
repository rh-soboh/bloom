import { StyleSheet } from 'react-native';

import { colors, spacing } from '../theme';

export const styles = StyleSheet.create({
  suggestions: { gap: spacing.lg },
  section: { gap: spacing.sm },
  title: { color: colors.text, fontSize: 18, fontWeight: '800' },
  note: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  card: {
    alignItems: 'center',
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    flexDirection: 'row',
    gap: spacing.sm,
    padding: 12,
  },
  details: { flex: 1, gap: spacing.xs },
  habitTitle: { color: colors.text, fontSize: 14, fontWeight: '700' },
  description: { color: colors.muted, fontSize: 12, lineHeight: 17 },
  target: { color: colors.primary, fontSize: 12, fontWeight: '600' },
  addButton: {
    alignItems: 'center',
    backgroundColor: colors.lavender,
    borderRadius: 10,
    height: 38,
    justifyContent: 'center',
    width: 38,
  },
});
