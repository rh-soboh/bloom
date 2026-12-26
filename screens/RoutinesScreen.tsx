import { useEffect, useState } from 'react';
import { Archive, ArchiveRestore, Lightbulb, Pencil, Plus, Sparkles, Trash2 } from 'lucide-react-native';
import { Alert, AppState, Image, Pressable, SafeAreaView, ScrollView, Text, View } from 'react-native';

import { styles } from '../design/styles/routinesStyles';
import { colors } from '../design/theme';
import { ScreenSkeleton } from '../components/ScreenSkeleton';
import { SoftBackdrop } from '../components/SoftBackdrop';
import { getLocalDate, getScheduleLabel, isRoutineScheduled } from '../lib/dates';
import { getHabitIcon } from '../lib/habitIcons';
import { isRoutineIconColumnMissing } from '../lib/routineIconSchema';
import { supabase } from '../lib/supabase';
import type { Routine } from '../types';

type Props = {
  onCreateRoutine: () => void;
  onEditRoutine: (routine: Routine) => void;
  userId: string;
};

export function RoutinesScreen({ onCreateRoutine, onEditRoutine, userId }: Props) {
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [currentDate, setCurrentDate] = useState(() => new Date());
  const [showArchived, setShowArchived] = useState(false);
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
      .order('created_at', { ascending: true });

    if (error && isRoutineIconColumnMissing(error)) {
      const fallback = await supabase!
        .from('routines')
        .select(`
          id, name, schedule_type, selected_days, scheduled_time, is_archived,
          habits(*, habit_completions(id, completed_on))
        `)
        .eq('user_id', userId)
        .order('created_at', { ascending: true });
      data = fallback.data as unknown as typeof data;
      error = fallback.error;
    }

    setErrorMessage(error ? error.message : '');
    if (!error) setRoutines((data ?? []) as Routine[]);
    setIsLoading(false);
  }

  useEffect(() => {
    loadRoutines();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') loadRoutines();
    });
    return () => subscription.remove();
  }, [userId]);

  const isEmpty = !isLoading && !errorMessage && routines.length === 0;
  const visibleRoutines = routines.filter((routine) => routine.is_archived === showArchived);
  const archivedCount = routines.filter((routine) => routine.is_archived).length;
  const activeHabitCount = routines.filter((routine) => !routine.is_archived)
    .reduce((count, routine) => count + routine.habits.length, 0);

  async function changeArchiveStatus(routine: Routine, isArchived: boolean) {
    const { error } = await supabase!.from('routines')
      .update({ is_archived: isArchived })
      .eq('id', routine.id)
      .eq('user_id', userId);

    if (error) Alert.alert('Could not update routine', error.message);
    else loadRoutines();
  }

  function confirmArchive(routine: Routine) {
    Alert.alert(
      'Archive routine?',
      `“${routine.name}” will be hidden from Today. You can restore it later.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Archive', style: 'destructive', onPress: () => changeArchiveStatus(routine, true) },
      ],
    );
  }

  async function deleteRoutine(routine: Routine) {
    const { error } = await supabase!.from('routines')
      .delete()
      .eq('id', routine.id)
      .eq('user_id', userId);

    if (error) Alert.alert('Could not delete routine', error.message);
    else await loadRoutines();
  }

  function confirmDelete(routine: Routine) {
    Alert.alert(
      'Delete routine?',
      `“${routine.name}”, its habits and its completion history will be permanently deleted. This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteRoutine(routine) },
      ],
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <SoftBackdrop />
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <View style={styles.heading}>
            <Text style={styles.eyebrow}>YOUR ROUTINES</Text>
            <Text style={styles.title}>My Routines</Text>
          </View>
          {!isEmpty && !showArchived && (
            <Pressable accessibilityLabel="Create routine" accessibilityRole="button" hitSlop={8} onPress={onCreateRoutine} style={styles.addButton}>
              <Plus color={colors.primary} size={22} />
            </Pressable>
          )}
        </View>
        <Text style={styles.subtitle}>
          {isEmpty ? 'Your space for small, meaningful steps.' : 'A little structure. A lot more possibility.'}
        </Text>

        {!isEmpty && !showArchived && (
          <View style={styles.overviewCard}>
            <View style={styles.overviewTop}>
              <View style={styles.overviewIcon}><Sparkles color={colors.green} size={19} /></View>
              <View style={styles.overviewCopy}>
                <Text style={styles.overviewEyebrow}>YOUR RHYTHM</Text>
                <Text style={styles.overviewTitle}>Made of little things that matter.</Text>
              </View>
            </View>
            <View style={styles.overviewStats}>
              <View style={styles.overviewMetric}>
                <Text style={styles.overviewNumber}>{routines.length - archivedCount}</Text>
                <Text style={styles.overviewLabel}>routines</Text>
              </View>
              <View style={styles.overviewDivider} />
              <View style={styles.overviewMetric}>
                <Text style={styles.overviewNumber}>{activeHabitCount}</Text>
                <Text style={styles.overviewLabel}>small habits</Text>
              </View>
              <View style={styles.overviewDivider} />
              <View style={styles.overviewMetric}>
                <Text style={styles.overviewNumber}>{archivedCount}</Text>
                <Text style={styles.overviewLabel}>archived</Text>
              </View>
            </View>
          </View>
        )}

        {!isLoading && !errorMessage && routines.length > 0 && (
          <View style={styles.archiveTabs}>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: !showArchived }}
              onPress={() => setShowArchived(false)}
              style={[styles.archiveTab, !showArchived && styles.archiveTabSelected]}
            >
              <Text style={[styles.archiveTabText, !showArchived && styles.archiveTabTextSelected]}>Active</Text>
              <Text style={[styles.archiveTabCount, !showArchived && styles.archiveTabTextSelected]}>{routines.length - archivedCount}</Text>
            </Pressable>
            <Pressable
              accessibilityRole="tab"
              accessibilityState={{ selected: showArchived }}
              onPress={() => setShowArchived(true)}
              style={[styles.archiveTab, showArchived && styles.archiveTabSelected]}
            >
              <Text style={[styles.archiveTabText, showArchived && styles.archiveTabTextSelected]}>Archived</Text>
              <Text style={[styles.archiveTabCount, showArchived && styles.archiveTabTextSelected]}>{archivedCount}</Text>
            </Pressable>
          </View>
        )}

        {isLoading ? (
          <ScreenSkeleton variant="routines" />
        ) : errorMessage ? (
          <View style={styles.message}>
            <Text style={styles.emptyTitle}>Could not load routines</Text>
            <Text accessibilityRole="alert" style={styles.emptyText}>{errorMessage}</Text>
            <Pressable accessibilityRole="button" onPress={loadRoutines} style={styles.createButton}>
              <Text style={styles.buttonText}>Try again</Text>
            </Pressable>
          </View>
        ) : isEmpty ? (
          <>
            <View style={styles.emptyState}>
              <Image source={require('../assets/routines-empty.png')} style={styles.emptyImage} />
              <View style={styles.emptyCopy}>
                <Text style={styles.emptyTitle}>Your next chapter starts here.</Text>
                <Text style={styles.emptyText}>
                  No routines yet. Turn a few simple habits into a rhythm that works for you.
                </Text>
              </View>
              <Pressable accessibilityRole="button" onPress={onCreateRoutine} style={styles.createButton}>
                <Plus color={colors.white} size={18} />
                <Text style={styles.buttonText}>Create your first routine</Text>
              </Pressable>
            </View>
            <View style={styles.suggestion}>
              <Lightbulb color="#6453AC" size={22} />
              <Text style={styles.suggestionText}>
                Try a morning routine with just two habits. Start small, grow naturally.
              </Text>
            </View>
          </>
        ) : visibleRoutines.length === 0 ? (
          <View style={styles.message}>
            <Text style={styles.emptyTitle}>{showArchived ? 'No archived routines' : 'No active routines'}</Text>
            {!showArchived && (
              <Pressable accessibilityRole="button" onPress={onCreateRoutine} style={styles.createButton}>
                <Plus color={colors.white} size={18} />
                <Text style={styles.buttonText}>Create Routine</Text>
              </Pressable>
            )}
          </View>
        ) : (
          <>
            {(['daily', 'weekly'] as const).map((scheduleType) => {
              const group = visibleRoutines.filter((routine) => routine.schedule_type === scheduleType);
              if (group.length === 0) return null;

              return (
                <View key={scheduleType} style={styles.group}>
                  <View style={styles.sectionHeader}>
                    <Text style={styles.sectionTitle}>{scheduleType === 'daily' ? 'Daily' : 'Weekly'}</Text>
                    <Text style={styles.detail}>{group.length} {group.length === 1 ? 'routine' : 'routines'}</Text>
                  </View>
                  {group.map((routine) => {
                    const RoutineIcon = getHabitIcon(routine.icon).Icon;
                    const isDue = isRoutineScheduled(routine, currentDate);
                    const completedCount = isDue ? routine.habits.filter((habit) =>
                      habit.habit_completions.some((completion) => completion.completed_on === today),
                    ).length : 0;
                    const habitCount = routine.habits.length;

                    return (
                      <View key={routine.id} style={styles.card}>
                        <View style={styles.cardHeader}>
                          <View style={styles.routineIcon}>
                            <RoutineIcon color={colors.primary} size={20} />
                          </View>
                          <View style={styles.routineDetails}>
                            <Text style={styles.routineName}>{routine.name}</Text>
                            <Text style={styles.schedule}>{getScheduleLabel(routine)}</Text>
                          </View>
                          {!showArchived ? (
                            <>
                              <Pressable accessibilityLabel={`Edit ${routine.name}`} accessibilityRole="button" hitSlop={8} onPress={() => onEditRoutine(routine)} style={styles.editButton}>
                                <Pencil color={colors.muted} size={16} />
                              </Pressable>
                              <Pressable accessibilityLabel={`Archive ${routine.name}`} accessibilityRole="button" hitSlop={8} onPress={() => confirmArchive(routine)} style={styles.editButton}>
                                <Archive color={colors.muted} size={16} />
                              </Pressable>
                              <Pressable accessibilityLabel={`Delete ${routine.name}`} accessibilityRole="button" hitSlop={8} onPress={() => confirmDelete(routine)} style={styles.editButton}>
                                <Trash2 color="#D15C5C" size={16} />
                              </Pressable>
                            </>
                          ) : (
                            <>
                              <Pressable accessibilityLabel={`Restore ${routine.name}`} accessibilityRole="button" hitSlop={8} onPress={() => changeArchiveStatus(routine, false)} style={styles.editButton}>
                                <ArchiveRestore color={colors.primary} size={16} />
                              </Pressable>
                              <Pressable accessibilityLabel={`Delete ${routine.name}`} accessibilityRole="button" hitSlop={8} onPress={() => confirmDelete(routine)} style={styles.editButton}>
                                <Trash2 color="#D15C5C" size={16} />
                              </Pressable>
                            </>
                          )}
                        </View>
                        <View style={styles.sectionHeader}>
                          <Text style={styles.detail}>{habitCount} {habitCount === 1 ? 'habit' : 'habits'}</Text>
                          <Text style={[styles.detail, isDue && styles.progressText]}>
                            {showArchived ? 'Archived' : isDue ? `${completedCount}/${habitCount} done today` : 'Not scheduled today'}
                          </Text>
                        </View>
                        {!showArchived && <View
                          accessible
                          accessibilityLabel={`Today's progress for ${routine.name}`}
                          accessibilityRole="progressbar"
                          accessibilityValue={{ min: 0, max: habitCount || 1, now: completedCount }}
                          style={styles.progressBar}
                        >
                          <View style={[styles.progressFill, { width: `${habitCount ? completedCount / habitCount * 100 : 0}%` }]} />
                        </View>}
                      </View>
                    );
                  })}
                </View>
              );
            })}
            {!showArchived && (
              <Pressable accessibilityRole="button" onPress={onCreateRoutine} style={styles.createButton}>
                <Plus color={colors.white} size={18} />
                <Text style={styles.buttonText}>Create Routine</Text>
              </Pressable>
            )}
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
