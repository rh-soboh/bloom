import { useEffect, useState } from 'react';
import { Check, LogOut, Plus, Sprout } from 'lucide-react-native';
import {
  Alert,
  AppState,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from 'react-native';

import { styles } from '../design/styles/homeStyles';
import { colors } from '../design/theme';
import { StepHabitTracker } from '../components/StepHabitTracker';
import { ScreenSkeleton } from '../components/ScreenSkeleton';
import { UndoToast } from '../components/UndoToast';
import { SoftBackdrop } from '../components/SoftBackdrop';
import { getLocalDate, isRoutineScheduled } from '../lib/dates';
import { getHabitIcon } from '../lib/habitIcons';
import { isRoutineIconColumnMissing } from '../lib/routineIconSchema';
import { supabase } from '../lib/supabase';
import { Habit, Routine } from '../types';

type Props = {
  fullName?: string;
  onCreateRoutine: () => void;
  userId: string;
};

function getCompletionForDate(habit: Habit, date: string) {
  return habit.habit_completions.find((completion) => completion.completed_on === date);
}

export function HomeScreen({ fullName, onCreateRoutine, userId }: Props) {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [pendingHabitIds, setPendingHabitIds] = useState<Set<string>>(() => new Set());
  const [undoAction, setUndoAction] = useState<{ habitId: string; title: string; restoreComplete: boolean } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const today = getLocalDate(currentDate);

  async function loadRoutines() {
    setCurrentDate(new Date());
    let { data, error } = await supabase!
      .from('routines')
      .select(`
        id, name, icon, schedule_type, selected_days, scheduled_time, is_archived,
        habits(*, habit_completions(id, completed_on))
      `)
      .eq('user_id', userId)
      .eq('is_archived', false)
      .order('created_at', { ascending: true });

    if (error && isRoutineIconColumnMissing(error)) {
      const fallback = await supabase!
        .from('routines')
        .select(`
          id, name, schedule_type, selected_days, scheduled_time, is_archived,
          habits(*, habit_completions(id, completed_on))
        `)
        .eq('user_id', userId)
        .eq('is_archived', false)
        .order('created_at', { ascending: true });
      data = fallback.data as unknown as typeof data;
      error = fallback.error;
    }

    if (error) Alert.alert('Could not load routines', error.message);
    else setRoutines((data ?? []) as Routine[]);
    setIsLoading(false);
  }

  useEffect(() => {
    loadRoutines();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') loadRoutines();
    });
    return () => subscription.remove();
  }, [userId]);

  function setHabitCompletion(habitId: string, isComplete: boolean) {
    setRoutines((current) => current.map((routine) => ({
      ...routine,
      habits: routine.habits.map((habit) => {
        if (habit.id !== habitId) return habit;
        const completions = habit.habit_completions.filter((completion) => completion.completed_on !== today);
        return {
          ...habit,
          habit_completions: isComplete
            ? [...completions, { id: `optimistic-${habitId}-${today}`, completed_on: today }]
            : completions,
        };
      }),
    })));
  }

  async function saveHabitCompletion(habitId: string, isComplete: boolean) {
    if (isComplete) {
      return supabase!.from('habit_completions').upsert({
        completed_on: today, habit_id: habitId, user_id: userId,
      }, { onConflict: 'habit_id,user_id,completed_on', ignoreDuplicates: true });
    }
    return supabase!.from('habit_completions').delete()
      .eq('habit_id', habitId).eq('user_id', userId).eq('completed_on', today);
  }

  async function updateHabit(habit: Habit, isComplete: boolean, showUndo: boolean) {
    const previousComplete = Boolean(getCompletionForDate(habit, today));
    if (previousComplete === isComplete || pendingHabitIds.has(habit.id)) return;
    setPendingHabitIds((current) => new Set(current).add(habit.id));
    setHabitCompletion(habit.id, isComplete);
    let saved = false;

    try {
      const { error } = await saveHabitCompletion(habit.id, isComplete);
      if (error) {
        setHabitCompletion(habit.id, previousComplete);
        Alert.alert('Could not update habit', error.message);
      } else saved = true;
    } catch (error) {
      setHabitCompletion(habit.id, previousComplete);
      Alert.alert('Could not update habit', error instanceof Error ? error.message : 'Please try again.');
    } finally {
      setPendingHabitIds((current) => {
        const next = new Set(current);
        next.delete(habit.id);
        return next;
      });
    }
    if (saved && showUndo) {
      setUndoAction({ habitId: habit.id, title: habit.title, restoreComplete: previousComplete });
    }
  }

  function toggleHabit(habit: Habit) {
    updateHabit(habit, !getCompletionForDate(habit, today), true);
  }

  function undoHabitCompletion() {
    if (!undoAction) return;
    const { habitId, restoreComplete } = undoAction;
    setUndoAction(null);
    setHabitCompletion(habitId, restoreComplete);
    setPendingHabitIds((current) => new Set(current).add(habitId));
    void (async () => {
      try {
        const { error } = await saveHabitCompletion(habitId, restoreComplete);
        if (error) {
          setHabitCompletion(habitId, !restoreComplete);
          Alert.alert('Could not undo habit update', error.message);
        }
      } catch (error: unknown) {
        setHabitCompletion(habitId, !restoreComplete);
        Alert.alert('Could not undo habit update', error instanceof Error ? error.message : 'Please try again.');
      } finally {
        setPendingHabitIds((current) => {
          const next = new Set(current);
          next.delete(habitId);
          return next;
        });
      }
    })();
  }

  if (isLoading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ScrollView contentContainerStyle={styles.page}>
          <ScreenSkeleton variant="today" />
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Only routines due today contribute habits or progress to this screen.
  const scheduledRoutines = routines.filter((routine) => isRoutineScheduled(routine, currentDate));
  const habits = scheduledRoutines.flatMap((routine) => routine.habits);

  const completedCount = habits.filter((habit) =>
    Boolean(getCompletionForDate(habit, today)),
  ).length;
  const progressPercent = habits.length ? Math.round((completedCount / habits.length) * 100) : 0;

  const firstName = fullName?.trim().split(' ')[0] || 'there';

  return (
    <SafeAreaView style={styles.safeArea}>
      <SoftBackdrop />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>TODAY, AT YOUR PACE</Text>
            <Text style={styles.title}>Welcome, {firstName}!</Text>
            <Text style={styles.date}>
              {currentDate.toLocaleDateString('en-IE', {
                day: 'numeric',
                month: 'long',
                weekday: 'long',
              })}
            </Text>
          </View>
          <View style={styles.headerActions}>
            <Pressable accessibilityLabel="Create routine" hitSlop={8} onPress={onCreateRoutine} style={styles.addIcon}>
              <Plus color={colors.white} size={22} />
            </Pressable>
            <Pressable
              accessibilityLabel="Log out"
              onPress={() => supabase!.auth.signOut()}
              style={styles.logoutIcon}
            >
              <LogOut color={colors.muted} size={20} />
            </Pressable>
          </View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View style={styles.summaryIcon}><Sprout color={colors.green} size={21} /></View>
            <View style={styles.summaryText}>
              <Text style={styles.summaryTitle}>Today’s rhythm</Text>
              <Text style={styles.summaryDescription}>
                {habits.length === 0
                  ? routines.length === 0
                    ? 'A few small habits can make a lovely start.'
                    : 'A little room to reset today.'
                  : completedCount === habits.length
                    ? 'You showed up for every little thing.'
                    : 'Every small thing you finish counts.'}
              </Text>
            </View>
          </View>
          <View style={styles.summaryProgressRow}>
            <View style={styles.summaryProgressTrack}>
              <View style={[styles.summaryProgressFill, { width: `${progressPercent}%` }]} />
            </View>
            <Text style={styles.summaryPercent}>{progressPercent}%</Text>
          </View>
          <View style={styles.summaryFooter}>
            <Text style={styles.summaryCount}>{completedCount} of {habits.length} habits</Text>
            <Text style={styles.summaryFootnote}>at your own pace</Text>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Today's routines</Text>
          <Text style={styles.sectionCount}>{completedCount} of {habits.length}</Text>
        </View>

        {habits.length === 0 ? (
          <View style={styles.emptyCard}>
            <View style={styles.emptyIcon}>
              <Sprout color={colors.primary} size={28} />
            </View>
            <Text style={styles.emptyTitle}>
              {routines.length === 0 ? 'Your fresh start begins here' : 'No habits scheduled today'}
            </Text>
            <Text style={styles.emptyText}>
              {routines.length === 0
                ? 'Create a routine and add the small habits you want to complete each day.'
                : 'Your routines will appear here on their scheduled days.'}
            </Text>
          </View>
        ) : (
          scheduledRoutines.filter((routine) => routine.habits.length > 0).map((routine) => (
            <View key={routine.id} style={styles.routineGroup} testID={`routine-${routine.id}`}>
              <View style={styles.routineHeader}>
                <View style={styles.routineIcon}>
                  {(() => {
                    const RoutineIcon = getHabitIcon(routine.icon).Icon;
                    return <RoutineIcon color={colors.primary} size={19} />;
                  })()}
                </View>
                <View style={styles.routineHeaderText}>
                  <Text style={styles.routineLabel}>ROUTINE</Text>
                  <Text accessibilityRole="header" style={styles.routineHeading}>{routine.name}</Text>
                </View>
                <Text style={styles.routineProgress}>
                  {routine.habits.filter((habit) => getCompletionForDate(habit, today)).length} / {routine.habits.length} done
                </Text>
              </View>
              <View style={styles.routineHabits}>
                {routine.habits.map((habit) => {
                  const isComplete = Boolean(getCompletionForDate(habit, today));
                  const HabitIcon = getHabitIcon(habit.icon).Icon;

                  if (habit.tracking_method === 'steps' && habit.tracking_target) {
                    return (
                      <View key={habit.id} style={styles.habitCard}>
                        <View style={styles.habitIcon}>
                          <HabitIcon color={colors.primary} size={22} />
                        </View>
                        <View style={styles.habitText}>
                          <Text style={styles.habitTitle}>{habit.title}</Text>
                          <StepHabitTracker
                            completed={isComplete}
                            habitId={habit.id}
                            onCompleted={loadRoutines}
                            target={habit.tracking_target}
                            today={today}
                            userId={userId}
                          />
                        </View>
                        {isComplete && (
                          <View style={[styles.checkbox, styles.checkboxComplete]}>
                            <Check color={colors.white} size={18} strokeWidth={3} />
                          </View>
                        )}
                      </View>
                    );
                  }

                  return (
                    <Pressable
                      key={habit.id}
                      accessibilityLabel={habit.title}
                      accessibilityRole="checkbox"
                      accessibilityState={{ checked: isComplete }}
                      disabled={pendingHabitIds.has(habit.id)}
                      hitSlop={8}
                      onPress={() => toggleHabit(habit)}
                      style={styles.habitCard}
                    >
                      <View style={styles.habitIcon}>
                        <HabitIcon color={colors.primary} size={22} />
                      </View>
                      <View style={styles.habitText}>
                        <Text style={[styles.habitTitle, isComplete && styles.completedTitle]}>
                          {habit.title}
                        </Text>
                      </View>
                      <View style={[styles.checkbox, isComplete && styles.checkboxComplete]}>
                        {isComplete && <Check color={colors.white} size={18} strokeWidth={3} />}
                      </View>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          ))
        )}

        <Pressable onPress={onCreateRoutine} style={styles.createButton}>
          <Plus color={colors.primary} size={20} />
          <Text style={styles.createButtonText}>Add Routine</Text>
        </Pressable>
      </ScrollView>
      {undoAction && (
        <UndoToast
          message={`${undoAction.title} ${undoAction.restoreComplete ? 'marked incomplete' : 'completed'}`}
          onDismiss={() => setUndoAction(null)}
          onUndo={undoHabitCompletion}
        />
      )}
    </SafeAreaView>
  );
}

