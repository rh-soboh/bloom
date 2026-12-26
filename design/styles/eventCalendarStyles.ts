import { StyleSheet } from 'react-native';

import { colors } from '../theme';

export const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderCurve: 'continuous',
    borderRadius: 27,
    borderWidth: 1,
    marginBottom: 28,
    padding: 16,
  },
  toolbar: { alignItems: 'center', flexDirection: 'row', gap: 7, justifyContent: 'space-between', marginBottom: 17 },
  monthButton: { alignItems: 'center', backgroundColor: colors.background, borderCurve: 'continuous', borderRadius: 12, height: 36, justifyContent: 'center', width: 36 },
  monthButtonDisabled: { opacity: 0.45 },
  monthTitle: { color: colors.text, flex: 1, fontSize: 16, fontWeight: '800', textAlign: 'center' },
  todayButton: { backgroundColor: colors.lavender, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 },
  todayButtonText: { color: colors.primary, fontSize: 11, fontWeight: '800' },
  weekdayRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  weekday: { color: colors.muted, fontSize: 10, fontWeight: '700', textAlign: 'center', width: '13.3%' },
  daysGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 5 },
  emptyDay: { height: 38, width: '13.3%' },
  dayButton: { alignItems: 'center', backgroundColor: colors.background, borderCurve: 'continuous', borderRadius: 13, height: 38, justifyContent: 'center', width: '13.3%' },
  daySelected: { backgroundColor: colors.primary },
  dayToday: { backgroundColor: colors.greenSoft },
  dayNumber: { color: colors.muted, fontSize: 11, fontVariant: ['tabular-nums'], fontWeight: '600' },
  dayNumberSelected: { color: colors.white, fontWeight: '800' },
  dayNumberToday: { color: colors.green, fontWeight: '800' },
  eventDots: { alignItems: 'center', flexDirection: 'row', gap: 2, height: 4, marginTop: 1 },
  eventDot: { borderRadius: 2, height: 3, width: 3 },
  selectedDayPanel: { borderTopColor: colors.border, borderTopWidth: 1, marginTop: 16, paddingTop: 12 },
  selectedDayHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  selectedDayCopy: { flex: 1, gap: 3 },
  selectedDayTitle: { color: colors.text, fontSize: 14, fontWeight: '800' },
  selectedDaySubtitle: { color: colors.muted, fontSize: 11 },
  completionCount: { alignItems: 'center', backgroundColor: colors.greenSoft, borderRadius: 12, height: 35, justifyContent: 'center', minWidth: 35, paddingHorizontal: 8 },
  completionCountText: { color: colors.green, fontSize: 12, fontVariant: ['tabular-nums'], fontWeight: '800' },
});

