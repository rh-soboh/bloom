import { StyleSheet } from 'react-native';

import { colors } from '../theme';

export const styles = StyleSheet.create({
  safeArea: { backgroundColor: colors.background, flex: 1 },
  page: { flexGrow: 1, padding: 20, paddingBottom: 36 },
  eyebrow: { color: colors.green, fontSize: 10, fontWeight: '800', letterSpacing: 1.2, marginBottom: 6, marginTop: 8 },
  title: { color: colors.text, fontSize: 30, fontWeight: '700', letterSpacing: -0.5 },
  subtitle: { color: colors.muted, fontSize: 13, marginBottom: 20, marginTop: 6 },
  summaryCard: {
    alignItems: 'center', backgroundColor: colors.greenSoft, borderColor: '#D7E3D8', borderCurve: 'continuous', borderRadius: 26,
    borderWidth: 1, flexDirection: 'row', gap: 14, marginBottom: 24, padding: 20,
  },
  summaryNumber: { color: colors.primary, fontSize: 32, fontVariant: ['tabular-nums'], fontWeight: '700' },
  summaryLabel: { color: colors.text, fontSize: 15, fontWeight: '600' },
  monthLabel: { color: colors.muted, fontSize: 12, marginTop: 4 },
  dayGroup: { gap: 12, marginBottom: 22 },
  dayHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between', marginBottom: 2 },
  dayTitle: { color: colors.text, fontSize: 15, fontWeight: '600' },
  dayCountPill: { alignItems: 'center', backgroundColor: colors.lavender, borderCurve: 'continuous', borderRadius: 13, flexDirection: 'row', gap: 5, paddingHorizontal: 10, paddingVertical: 6 },
  dayCount: { color: colors.primary, fontSize: 12, fontVariant: ['tabular-nums'], fontWeight: '700' },
  dayCountLabel: { color: colors.primary, fontSize: 11, fontWeight: '600' },
  routineCard: {
    backgroundColor: colors.white, borderColor: colors.border, borderCurve: 'continuous',
    borderRadius: 23, borderWidth: 1, overflow: 'hidden', paddingHorizontal: 15,
  },
  routineHeader: { alignItems: 'center', flexDirection: 'row', gap: 10, minHeight: 58 },
  routineIcon: { alignItems: 'center', backgroundColor: colors.greenSoft, borderCurve: 'continuous', borderRadius: 12, height: 34, justifyContent: 'center', width: 34 },
  routineTitle: { color: colors.text, flex: 1, fontSize: 14, fontWeight: '700' },
  routineCount: { color: colors.muted, fontSize: 11, fontVariant: ['tabular-nums'], fontWeight: '600' },
  habitsList: { paddingBottom: 5 },
  habitRow: { alignItems: 'center', flexDirection: 'row', gap: 11, minHeight: 51, paddingVertical: 9 },
  habitRowDivider: { borderTopColor: colors.border, borderTopWidth: 1 },
  checkMark: {
    alignItems: 'center', backgroundColor: colors.greenSoft, borderRadius: 10,
    height: 30, justifyContent: 'center', width: 30,
  },
  habitTitle: { color: colors.text, fontSize: 14, fontWeight: '600' },
  emptyCard: { alignItems: 'center', backgroundColor: colors.white, borderColor: colors.border, borderCurve: 'continuous', borderRadius: 26, borderWidth: 1, gap: 8, padding: 26 },
  emptyTitle: { color: colors.text, fontSize: 16, fontWeight: '600', textAlign: 'center' },
  emptyText: { color: colors.muted, fontSize: 13, lineHeight: 19, textAlign: 'center' },
  message: { alignItems: 'center', gap: 12, paddingVertical: 24 },
  retryButton: { backgroundColor: colors.lavender, borderRadius: 12, paddingHorizontal: 18, paddingVertical: 10 },
  retryText: { color: colors.primary, fontSize: 13, fontWeight: '600' },
});
