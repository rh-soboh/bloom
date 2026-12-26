import { useState } from 'react';
import { ArrowLeft, ChevronRight, Clock3, Plus, Sparkles, Trash2 } from 'lucide-react-native';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  View,
} from 'react-native';

import { styles } from '../design/styles/createRoutineStyles';
import { colors } from '../design/theme';
import { isValidTime, weekdays } from '../lib/dates';
import { supabase } from '../lib/supabase';
import { SuggestedHabitPicker } from '../components/SuggestedHabitPicker';
import { SoftBackdrop } from '../components/SoftBackdrop';
import { HabitIconPicker } from '../components/HabitIconPicker';
import { getHabitIcon } from '../lib/habitIcons';
import { isRoutineIconColumnMissing } from '../lib/routineIconSchema';
import type { DefaultHabit, SuggestedHabit } from '../lib/suggestedHabits';
import type { Routine, TrackingMethod, TrackingUnit } from '../types';

type Props = {
  onCancel: () => void;
  onSaved: () => void;
  routine?: Routine;
  userId: string;
};

type IconPickerTarget = { type: 'habit'; index: number } | { type: 'routine' };

type HabitDraft = {
  id?: string;
  title: string;
  icon: string;
  tracking_method: TrackingMethod;
  tracking_unit: TrackingUnit | null;
  tracking_target: number | null;
};

function habitSaveError(error: { message: string; code?: string }) {
  if ((error.code === 'PGRST204' || error.code === '42703') && error.message.includes('icon')) {
    return 'Habit icons need a database update first. Run the habit icons migration in your Supabase SQL Editor.';
  }
  return error.message;
}

function routineSaveError(error: { message: string; code?: string }) {
  if ((error.code === 'PGRST204' || error.code === '42703') && error.message.includes('icon')) {
    return 'Routine icons need a database update first. Run the routine icons migration in your Supabase SQL Editor.';
  }
  return error.message;
}

export function CreateRoutineScreen({ onCancel, onSaved, routine, userId }: Props) {
  const [routineName, setRoutineName] = useState(routine?.name ?? '');
  const [routineIcon, setRoutineIcon] = useState(routine?.icon ?? 'sprout');
  const [scheduleType, setScheduleType] = useState<'daily' | 'weekly'>(routine?.schedule_type ?? 'daily');
  const [selectedDays, setSelectedDays] = useState<number[]>(routine?.selected_days ?? []);
  const [habitDrafts, setHabitDrafts] = useState<HabitDraft[]>(() =>
    routine
      ? routine.habits.map((habit) => ({
          id: habit.id,
          title: habit.title,
          icon: habit.icon ?? 'sprout',
          tracking_method: habit.tracking_method ?? 'manual',
          tracking_unit: habit.tracking_unit ?? null,
          tracking_target: habit.tracking_target ?? null,
        }))
      : [{ title: '', icon: 'sprout', tracking_method: 'manual', tracking_unit: null, tracking_target: null }],
  );
  const [scheduledTime, setScheduledTime] = useState(routine?.scheduled_time?.slice(0, 5) ?? '');
  const [isSaving, setIsSaving] = useState(false);
  const [iconPickerTarget, setIconPickerTarget] = useState<IconPickerTarget | null>(null);
  const previewRoutineName = routineName.trim() || (routine ? 'Your routine' : 'Your new routine');
  const previewDays = weekdays
    .filter((day) => selectedDays.includes(day.value))
    .map((day) => day.name.slice(0, 3))
    .join(' · ');
  const previewSchedule = scheduleType === 'daily' ? 'Every day' : previewDays || 'Choose your days';

  function updateHabitName(index: number, title: string) {
    setHabitDrafts(habitDrafts.map((habit, itemIndex) =>
      itemIndex === index ? { ...habit, title } : habit,
    ));
  }

  function removeHabit(index: number) {
    setHabitDrafts(habitDrafts.filter((_, itemIndex) => itemIndex !== index));
  }

  function addSuggestedHabit(habit: SuggestedHabit | DefaultHabit) {
    const newHabit = {
      title: habit.title,
      icon: 'sprout',
      tracking_method: habit.method,
      tracking_unit: habit.unit,
      tracking_target: habit.target,
    };

    setHabitDrafts((drafts) => {
      if (drafts.length === 1 && !drafts[0].id && !drafts[0].title.trim()) {
        return [newHabit];
      }
      return [...drafts, newHabit];
    });
  }

  async function updateExistingHabits() {
    if (!routine) return false;

    const savedHabits = habitDrafts.filter((habit): habit is HabitDraft & { id: string } => Boolean(habit.id));
    const newDrafts = habitDrafts.filter((habit) => !habit.id);
    const hasCustomIcon = newDrafts.some((habit) => habit.icon !== 'sprout');
    const newHabits = newDrafts.map((habit) => ({
      routine_id: routine.id,
      title: habit.title.trim(),
      ...(hasCustomIcon && { icon: habit.icon }),
      tracking_method: habit.tracking_method,
      tracking_unit: habit.tracking_unit,
      tracking_target: habit.tracking_target,
    }));
    const removedIds = routine.habits
      .filter((habit) => !habitDrafts.some((draft) => draft.id === habit.id))
      .map((habit) => habit.id);

    // Update the saved rows first, then add new rows and remove deleted ones.
    for (const habit of savedHabits) {
      const habitDetails = {
        title: habit.title.trim(),
        ...(habit.icon !== (routine.habits.find((saved) => saved.id === habit.id)?.icon ?? 'sprout') && { icon: habit.icon }),
        ...(habit.tracking_method !== 'manual' && {
          tracking_method: habit.tracking_method,
          tracking_unit: habit.tracking_unit,
          tracking_target: habit.tracking_target,
        }),
      };
      const { error } = await supabase!.from('habits')
        .update(habitDetails)
        .eq('id', habit.id)
        .eq('routine_id', routine.id);
      if (error) {
        Alert.alert('Could not update habit', habitSaveError(error));
        return false;
      }
    }

    if (newHabits.length > 0) {
      const { error } = await supabase!.from('habits').insert(newHabits);
      if (error) {
        Alert.alert('Could not add habits', habitSaveError(error));
        return false;
      }
    }

    if (removedIds.length > 0) {
      const { error } = await supabase!.from('habits').delete()
        .in('id', removedIds)
        .eq('routine_id', routine.id);
      if (error) {
        Alert.alert('Could not remove habits', error.message);
        return false;
      }
    }

    return true;
  }

  function toggleDay(day: number) {
    setSelectedDays(
      selectedDays.includes(day)
        ? selectedDays.filter((selectedDay) => selectedDay !== day)
        : [...selectedDays, day],
    );
  }

  async function saveRoutine() {
    const cleanRoutineName = routineName.trim();
    const cleanHabits = habitDrafts.map((habit) => ({ ...habit, title: habit.title.trim() }));
    const cleanTime = scheduledTime.trim();

    if (!cleanRoutineName) {
      Alert.alert('Missing details', 'Enter a routine name.');
      return;
    }

    if (cleanHabits.length === 0 || cleanHabits.some((habit) => !habit.title)) {
      Alert.alert('Check the habits', 'Keep at least one habit and enter a name for each one.');
      return;
    }

    if (scheduleType === 'weekly' && selectedDays.length === 0) {
      Alert.alert('Choose a day', 'Select at least one weekday for this routine.');
      return;
    }

    if (cleanTime && !isValidTime(cleanTime)) {
      Alert.alert('Invalid time', 'Use HH:MM in 24-hour format, such as 09:00, or leave the time blank.');
      return;
    }

    setIsSaving(true);

    const routineDetails = {
      name: cleanRoutineName,
      icon: routineIcon,
      schedule_type: scheduleType,
      selected_days: scheduleType === 'weekly' ? selectedDays : [],
      scheduled_time: cleanTime || null,
    };
    let routineIconUnavailable = false;

    // Editing keeps the same routine ID and changes its schedule details.
    if (routine) {
      let { error } = await supabase!
        .from('routines')
        .update(routineDetails)
        .eq('id', routine.id)
        .eq('user_id', userId)
        .select('id')
        .single();

      if (error && isRoutineIconColumnMissing(error)) {
        const { icon: _icon, ...legacyDetails } = routineDetails;
        ({ error } = await supabase!
          .from('routines')
          .update(legacyDetails)
          .eq('id', routine.id)
          .eq('user_id', userId)
          .select('id')
          .single());
        routineIconUnavailable = true;
      }

      if (error) {
        setIsSaving(false);
        Alert.alert('Could not update routine', routineSaveError(error));
        return;
      }

      const habitsSaved = await updateExistingHabits();
      setIsSaving(false);
      if (habitsSaved) {
        if (routineIconUnavailable) Alert.alert('Routine saved', 'Run the routine icons migration in Supabase to save this icon.');
        onSaved();
      }
      return;
    }

    // Create the parent routine and return its generated ID.
    let { data: newRoutine, error: routineError } = await supabase!
      .from('routines')
      .insert({
        ...routineDetails,
        user_id: userId,
      })
      .select('id')
      .single();

    if (routineError && isRoutineIconColumnMissing(routineError)) {
      const { icon: _icon, ...legacyDetails } = routineDetails;
      ({ data: newRoutine, error: routineError } = await supabase!
        .from('routines')
        .insert({ ...legacyDetails, user_id: userId })
        .select('id')
        .single());
      routineIconUnavailable = true;
    }

    if (routineError || !newRoutine) {
      setIsSaving(false);
      Alert.alert('Could not save routine', routineError ? routineSaveError(routineError) : 'The routine could not be created. Please try again.');
      return;
    }

    // Each child habit uses the new routine ID as its foreign key.
    const hasCustomIcon = cleanHabits.some((habit) => habit.icon !== 'sprout');
    const newHabits = cleanHabits.map((habit) => ({
      routine_id: newRoutine.id,
      title: habit.title,
      ...(hasCustomIcon && { icon: habit.icon }),
      tracking_method: habit.tracking_method,
      tracking_unit: habit.tracking_unit,
      tracking_target: habit.tracking_target,
    }));

    const { error: habitsError } = await supabase!.from('habits').insert(newHabits);

    if (habitsError) {
      // Remove the empty parent routine if its habits failed to save.
      await supabase!.from('routines').delete().eq('id', newRoutine.id);
      setIsSaving(false);
      Alert.alert('Could not save habits', habitSaveError(habitsError));
      return;
    }

    setIsSaving(false);
    if (routineIconUnavailable) Alert.alert('Routine saved', 'Run the routine icons migration in Supabase to save this icon.');
    onSaved();
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <SoftBackdrop />
      {iconPickerTarget !== null && (
        <HabitIconPicker
          visible
          heading={iconPickerTarget.type === 'routine' ? 'Choose a routine icon' : 'Choose a habit icon'}
          selected={iconPickerTarget.type === 'routine' ? routineIcon : habitDrafts[iconPickerTarget.index].icon}
          onClose={() => setIconPickerTarget(null)}
          onSelect={(icon) => {
            if (iconPickerTarget.type === 'routine') setRoutineIcon(icon);
            else {
              setHabitDrafts((drafts) => drafts.map((habit, index) =>
                index === iconPickerTarget.index ? { ...habit, icon } : habit,
              ));
            }
            setIconPickerTarget(null);
          }}
        />
      )}
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.safeArea}
      >
        <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
          <View style={styles.header}>
            <Pressable accessibilityLabel="Go back" accessibilityRole="button" disabled={isSaving} onPress={onCancel} style={styles.backButton}>
              <ArrowLeft color={colors.text} size={22} />
            </Pressable>
            <Text style={styles.title}>{routine ? 'Edit Routine' : 'Create Routine'}</Text>
            <View style={styles.headerSpacer} />
          </View>

          <View style={styles.formIntro}>
            <View style={styles.formIntroIcon}><Sparkles color={colors.green} size={19} /></View>
            <View style={styles.formIntroCopy}>
              <Text style={styles.formIntroEyebrow}>A LITTLE SPACE FOR YOU</Text>
              <Text style={styles.formIntroTitle}>Build a rhythm that feels doable.</Text>
              <Text style={styles.formIntroText}>Start with what matters today. You can always shape it later.</Text>
            </View>
          </View>

          <View style={styles.previewCard}>
            <View style={styles.previewHeader}>
              <View style={styles.previewRoutineIcon}>
                {(() => {
                  const RoutineIcon = getHabitIcon(routineIcon).Icon;
                  return <RoutineIcon color={colors.green} size={20} />;
                })()}
              </View>
              <View style={styles.previewDetails}>
                <Text style={styles.previewEyebrow}>YOUR ROUTINE, TAKING SHAPE</Text>
                <Text numberOfLines={1} style={styles.previewTitle}>{previewRoutineName}</Text>
                <Text style={styles.previewSchedule}>
                  {previewSchedule}{scheduledTime ? ` · ${scheduledTime}` : ''}
                </Text>
              </View>
              <View style={styles.previewCount}>
                <Text style={styles.previewCountNumber}>{habitDrafts.length}</Text>
                <Text style={styles.previewCountLabel}>{habitDrafts.length === 1 ? 'habit' : 'habits'}</Text>
              </View>
            </View>
            <View style={styles.previewHabits}>
              {habitDrafts.slice(0, 3).map((habit, index) => {
                const HabitIcon = getHabitIcon(habit.icon).Icon;
                return (
                  <View key={habit.id ?? `preview-${index}`} style={styles.previewHabit}>
                    <HabitIcon color={colors.primary} size={15} />
                    <Text numberOfLines={1} style={styles.previewHabitTitle}>
                      {habit.title.trim() || `Habit ${index + 1}`}
                    </Text>
                  </View>
                );
              })}
              {habitDrafts.length > 3 && (
                <Text style={styles.previewMore}>and {habitDrafts.length - 3} more</Text>
              )}
            </View>
          </View>

          <View style={styles.formCard}>
            <View>
              <Text style={styles.label}>Routine name</Text>
              <TextInput
                accessibilityLabel="Routine name"
                autoFocus
                editable={!isSaving}
                maxLength={80}
                onChangeText={setRoutineName}
                placeholder="For example: Morning Routine"
                placeholderTextColor={colors.placeholder}
                style={styles.input}
                value={routineName}
              />
            </View>

            <View>
              <Text style={styles.label}>Routine icon</Text>
              {(() => {
                const RoutineIcon = getHabitIcon(routineIcon).Icon;
                return (
                  <Pressable
                    accessibilityLabel={`Choose routine icon, ${getHabitIcon(routineIcon).label}`}
                    accessibilityRole="button"
                    disabled={isSaving}
                    onPress={() => setIconPickerTarget({ type: 'routine' })}
                    style={styles.routineIconChoice}
                  >
                    <View style={styles.routineIconPreview}><RoutineIcon color={colors.primary} size={21} /></View>
                    <Text style={styles.routineIconName}>{getHabitIcon(routineIcon).label}</Text>
                    <Text style={styles.routineIconAction}>Change</Text>
                  </Pressable>
                );
              })()}
            </View>

            <View>
              <Text style={styles.label}>Repeat</Text>
              <View style={styles.scheduleOptions}>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: scheduleType === 'daily' }}
                  disabled={isSaving}
                  onPress={() => setScheduleType('daily')}
                  style={[styles.scheduleOption, scheduleType === 'daily' && styles.selectedScheduleOption]}
                >
                  <Text style={[styles.scheduleText, scheduleType === 'daily' && styles.selectedScheduleText]}>
                    Daily
                  </Text>
                </Pressable>
                <Pressable
                  accessibilityRole="radio"
                  accessibilityState={{ checked: scheduleType === 'weekly' }}
                  disabled={isSaving}
                  onPress={() => setScheduleType('weekly')}
                  style={[styles.scheduleOption, scheduleType === 'weekly' && styles.selectedScheduleOption]}
                >
                  <Text style={[styles.scheduleText, scheduleType === 'weekly' && styles.selectedScheduleText]}>
                    Weekly
                  </Text>
                </Pressable>
              </View>
              {scheduleType === 'weekly' && (
                <View style={styles.weekdays}>
                  {weekdays.map((day) => {
                    const isSelected = selectedDays.includes(day.value);
                    return (
                      <Pressable
                        key={day.value}
                        accessibilityLabel={day.name}
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: isSelected }}
                        disabled={isSaving}
                        onPress={() => toggleDay(day.value)}
                        style={[styles.dayButton, isSelected && styles.selectedDayButton]}
                      >
                        <Text style={[styles.dayText, isSelected && styles.selectedDayText]}>
                          {day.name[0]}
                        </Text>
                      </Pressable>
                    );
                  })}
                </View>
              )}
            </View>
          </View>

          <View style={[styles.habitsSection, styles.formCard]}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Habits</Text>
              <Text style={styles.habitCount}>{habitDrafts.length}</Text>
            </View>

            {habitDrafts.map((habit, index) => {
              const HabitIcon = getHabitIcon(habit.icon).Icon;
              return (
                <View key={habit.id ?? `new-${index}`} style={styles.habitRow}>
                  <Pressable
                    accessibilityLabel={`Choose icon for habit ${index + 1}`}
                    accessibilityRole="button"
                    disabled={isSaving}
                    onPress={() => setIconPickerTarget({ type: 'habit', index })}
                    style={styles.habitIconButton}
                  >
                    <HabitIcon color={colors.primary} size={21} />
                  </Pressable>
                  <TextInput
                    accessibilityLabel={`Habit ${index + 1}`}
                    editable={!isSaving}
                    maxLength={120}
                    onChangeText={(value) => updateHabitName(index, value)}
                    placeholder={`Habit ${index + 1}`}
                    placeholderTextColor={colors.placeholder}
                    style={styles.habitInput}
                    value={habit.title}
                  />
                  {habitDrafts.length > 1 && (
                    <Pressable accessibilityLabel={`Remove habit ${index + 1}`} accessibilityRole="button" disabled={isSaving} onPress={() => removeHabit(index)}>
                      <Trash2 color="#D15C5C" size={20} />
                    </Pressable>
                  )}
                </View>
              );
            })}

            <SuggestedHabitPicker disabled={isSaving} onSelect={addSuggestedHabit} />

            <Pressable accessibilityRole="button" disabled={isSaving} onPress={() => setHabitDrafts([...habitDrafts, { title: '', icon: 'sprout', tracking_method: 'manual', tracking_unit: null, tracking_target: null }])} style={styles.addHabitButton}>
              <Plus color={colors.primary} size={19} />
              <Text style={styles.addHabitText}>Add habit</Text>
            </Pressable>
          </View>

          <View style={styles.timeRow}>
            <View style={styles.timeIcon}>
              <Clock3 color={colors.primary} size={18} />
            </View>
            <View style={styles.timeDetails}>
              <Text style={styles.timeTitle}>Routine time</Text>
              <Text style={styles.timeHint}>Optional · 24-hour time</Text>
            </View>
            <TextInput
              accessibilityHint="Enter a time such as 09:00, or leave blank."
              accessibilityLabel="Routine time (optional)"
              autoCorrect={false}
              clearButtonMode="while-editing"
              editable={!isSaving}
              keyboardType="numbers-and-punctuation"
              maxLength={5}
              onChangeText={setScheduledTime}
              placeholder="HH:MM"
              placeholderTextColor={colors.placeholder}
              style={styles.timeInput}
              value={scheduledTime}
            />
            <ChevronRight color={colors.placeholder} size={16} />
          </View>

          <View style={styles.actions}>
            <Pressable accessibilityRole="button" disabled={isSaving} onPress={saveRoutine} style={styles.saveButton}>
              {isSaving ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.saveButtonText}>{routine ? 'Save Changes' : 'Save Routine'}</Text>
              )}
            </Pressable>
            <Pressable accessibilityRole="button" disabled={isSaving} onPress={onCancel} style={styles.cancelButton}>
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
