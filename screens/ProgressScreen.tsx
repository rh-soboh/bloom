import { useEffect, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Sparkles } from 'lucide-react-native';
import { AppState, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';

import { styles } from '../design/styles/progressStyles';
import { colors } from '../design/theme';
import { ScreenSkeleton } from '../components/ScreenSkeleton';
import { SoftBackdrop } from '../components/SoftBackdrop';
import { getLocalDate } from '../lib/dates';
import { getHabitIcon } from '../lib/habitIcons';
import { isRoutineIconColumnMissing } from '../lib/routineIconSchema';
import { supabase } from '../lib/supabase';

type CompletionEntry = {
  id: string;
  completed_on: string;
  habits: { title: string; routines: { id?: string; name: string; icon?: string | null } };
};

type Props = { userId: string };

function getMonthRange(date: Date) {
  const firstDay = getLocalDate(new Date(date.getFullYear(), date.getMonth(), 1));
  const firstDayNextMonth = getLocalDate(new Date(date.getFullYear(), date.getMonth() + 1, 1));
  return { firstDay, firstDayNextMonth };
}

function formatCompletionDate(date: string) {
  return new Date(`${date}T12:00:00`).toLocaleDateString('en-IE', {
    day: 'numeric',
    month: 'long',
    weekday: 'long',
  });
}

export function ProgressScreen({ userId }: Props) {
  const [entries, setEntries] = useState<CompletionEntry[]>([]);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const monthLabel = currentDate.toLocaleDateString('en-IE', { month: 'long', year: 'numeric' });

  async function loadCompletions() {
    const { firstDay, firstDayNextMonth } = getMonthRange(currentDate);
    let { data, error } = await supabase!
      .from('habit_completions')
      .select('id, completed_on, habits!inner(title, routines!inner(id, name, icon))')
      .eq('user_id', userId)
      .gte('completed_on', firstDay)
      .lt('completed_on', firstDayNextMonth)
      .order('completed_on', { ascending: false });

    if (error && isRoutineIconColumnMissing(error)) {
      const fallback = await supabase!
        .from('habit_completions')
        .select('id, completed_on, habits!inner(title, routines!inner(id, name))')
        .eq('user_id', userId)
        .gte('completed_on', firstDay)
        .lt('completed_on', firstDayNextMonth)
        .order('completed_on', { ascending: false });
      data = fallback.data as unknown as typeof data;
      error = fallback.error;
    }

    setErrorMessage(error ? error.message : '');
    if (!error) setEntries((data ?? []) as unknown as CompletionEntry[]);
    setIsLoading(false);
  }

  useEffect(() => {
    loadCompletions();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') loadCompletions();
    });
    return () => subscription.remove();
  }, [userId, currentDate.getFullYear(), currentDate.getMonth()]);

  function changeMonth(offset: number) {
    setSelectedDate(null);
    setCurrentDate((date) => new Date(date.getFullYear(), date.getMonth() + offset, 1));
  }

  const groupedEntries = entries.reduce<Record<string, CompletionEntry[]>>((groups, entry) => {
    groups[entry.completed_on] = [...(groups[entry.completed_on] ?? []), entry];
    return groups;
  }, {});
  const dates = Object.keys(groupedEntries).sort((first, second) => second.localeCompare(first));
  const visibleDates = selectedDate ? (groupedEntries[selectedDate] ? [selectedDate] : []) : dates;
  const groupedByRoutine = (date: string) => Object.values(groupedEntries[date].reduce<Record<string, {
    id: string;
    name: string;
    entries: CompletionEntry[];
  }>>((groups, entry) => {
    const routine = entry.habits.routines;
    const routineId = routine.id ?? routine.name;
    groups[routineId] ??= { id: routineId, name: routine.name, entries: [] };
    groups[routineId].entries.push(entry);
    return groups;
  }, {}));
  const monthStart = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
  const daysInMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0).getDate();
  const calendarCellCount = Math.ceil((monthStart.getDay() + daysInMonth) / 7) * 7;
  const completedDates = new Set(entries.map((entry) => entry.completed_on));
  const completedDayCount = completedDates.size;
  const isCurrentMonth = currentDate.getFullYear() === new Date().getFullYear()
    && currentDate.getMonth() === new Date().getMonth();

  return (
    <SafeAreaView style={styles.safeArea}>
      <SoftBackdrop />
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.eyebrow}>NOTICE THE GROWTH</Text>
        <Text style={styles.title}>Progress</Text>
        <Text style={styles.subtitle}>Your completed habits this month</Text>

        <View style={styles.summaryCard}>
          <View style={styles.summaryIcon}><Sparkles color={colors.green} size={20} /></View>
          <View style={styles.summaryCopy}>
            <Text style={styles.summaryEyebrow}>YOUR MONTH, IN LITTLE WINS</Text>
            <View style={styles.summaryLine}>
              <Text style={styles.summaryNumber}>{entries.length}</Text>
              <Text style={styles.summaryLabel}>{entries.length === 1 ? 'habit completed' : 'habits completed'}</Text>
            </View>
            <Text style={styles.monthLabel}>{monthLabel}</Text>
          </View>
        </View>

        {!isLoading && !errorMessage && (
          <View style={styles.calendarCard}>
            <View style={styles.calendarHeader}>
              <Pressable
                accessibilityLabel="Previous month"
                accessibilityRole="button"
                hitSlop={8}
                onPress={() => changeMonth(-1)}
                style={styles.monthButton}
              >
                <ChevronLeft color={colors.text} size={19} />
              </Pressable>
              <View style={styles.calendarHeading}>
                <Text style={styles.calendarTitle}>{monthLabel}</Text>
                <Text style={styles.calendarSubtitle}>
                  {completedDayCount === 0
                    ? 'A fresh page to begin'
                    : `${completedDayCount} ${completedDayCount === 1 ? 'day' : 'days'} with a small win`}
                </Text>
              </View>
              <Pressable
                accessibilityLabel="Next month"
                accessibilityRole="button"
                disabled={isCurrentMonth}
                hitSlop={8}
                onPress={() => changeMonth(1)}
                style={[styles.monthButton, isCurrentMonth && styles.monthButtonDisabled]}
              >
                <ChevronRight color={isCurrentMonth ? colors.placeholder : colors.text} size={19} />
              </Pressable>
            </View>
            <View style={styles.calendarGrid}>
              {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((day, index) => (
                <Text key={`${day}-${index}`} style={styles.weekdayLabel}>{day}</Text>
              ))}
            {Array.from({ length: calendarCellCount }, (_, index) => {
                const day = index - monthStart.getDay() + 1;
                if (day < 1 || day > daysInMonth) {
                  return <View key={`empty-${index}`} style={styles.calendarEmptyDay} testID={`calendar-empty-${index}`} />;
                }
                const date = getLocalDate(new Date(currentDate.getFullYear(), currentDate.getMonth(), day));
                const hasCompletion = completedDates.has(date);
                const isSelected = selectedDate === date;
                return (
                  <Pressable
                    accessibilityLabel={`${date}, ${hasCompletion ? 'completed habits' : 'no completions'}`}
                    accessibilityRole="button"
                    accessibilityState={{ selected: isSelected }}
                    key={date}
                    onPress={() => setSelectedDate(isSelected ? null : date)}
                    style={[styles.calendarDay, hasCompletion && styles.calendarDayComplete, isSelected && styles.calendarDaySelected]}
                    testID={`calendar-day-${day}`}
                  >
                    <Text style={[styles.calendarDayText, hasCompletion && styles.calendarDayTextComplete, isSelected && styles.calendarDayTextSelected]}>{day}</Text>
                    {hasCompletion && <View style={styles.calendarDayDot} />}
                  </Pressable>
                );
              })}
            </View>
          </View>
        )}

        {isLoading ? (
          <ScreenSkeleton variant="progress" />
        ) : errorMessage ? (
          <View style={styles.message}>
            <Text style={styles.emptyTitle}>Could not load progress</Text>
            <Text accessibilityRole="alert" style={styles.emptyText}>{errorMessage}</Text>
            <Pressable accessibilityRole="button" onPress={loadCompletions} style={styles.retryButton}>
              <Text style={styles.retryText}>Try again</Text>
            </Pressable>
          </View>
        ) : selectedDate && visibleDates.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>A quiet day</Text>
            <Text style={styles.emptyText}>No completed habits on {formatCompletionDate(selectedDate)}.</Text>
            <Pressable accessibilityRole="button" onPress={() => setSelectedDate(null)} style={styles.clearDateButton}>
              <Text style={styles.retryText}>Show the whole month</Text>
            </Pressable>
          </View>
        ) : dates.length === 0 ? (
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>No completed habits yet</Text>
            <Text style={styles.emptyText}>When you complete a habit, it will appear here by date.</Text>
          </View>
        ) : (
          <>
          {selectedDate && (
            <View style={styles.filterNotice}>
              <Text style={styles.filterNoticeText}>Showing {formatCompletionDate(selectedDate)}</Text>
              <Pressable accessibilityRole="button" onPress={() => setSelectedDate(null)}>
                <Text style={styles.filterClear}>Show all</Text>
              </Pressable>
            </View>
          )}
          {visibleDates.map((date) => (
            <View key={date} style={styles.dayGroup}>
              <View style={styles.dayHeader}>
                <Text style={styles.dayTitle}>{formatCompletionDate(date)}</Text>
                <View style={styles.dayCountPill}>
                  <Text style={styles.dayCount}>{groupedEntries[date].length}</Text>
                  <Text style={styles.dayCountLabel}>done</Text>
                </View>
              </View>
              {groupedByRoutine(date).map(({ id, name, entries: routineEntries }) => (
                <View key={`${date}-${id}`} style={styles.routineCard}>
                  <View style={styles.routineHeader}>
                    <View style={styles.routineIcon}>
                      {(() => {
                        const RoutineIcon = getHabitIcon(routineEntries[0].habits.routines.icon).Icon;
                        return <RoutineIcon color={colors.primary} size={17} />;
                      })()}
                    </View>
                    <Text style={styles.routineTitle}>{name}</Text>
                    <Text style={styles.routineCount}>{routineEntries.length} {routineEntries.length === 1 ? 'habit' : 'habits'}</Text>
                  </View>
                  <View style={styles.habitsList}>
                    {routineEntries.map((entry, index) => (
                      <View key={entry.id} style={[styles.habitRow, index > 0 && styles.habitRowDivider]}>
                        <View style={styles.checkMark}><Check color={colors.green} size={15} strokeWidth={3} /></View>
                        <Text style={styles.habitTitle}>{entry.habits.title}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              ))}
            </View>
          ))}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
