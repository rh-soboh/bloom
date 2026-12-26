import { useEffect, useRef, useState } from 'react';
import { AppState, Platform, Pressable, Text, View } from 'react-native';
import { Pedometer } from 'expo-sensors';

import { styles } from '../design/styles/homeStyles';
import { addSessionSteps, getProgressPercent, getStartOfLocalDay } from '../lib/stepProgress';
import { completeStepHabit, getSavedStepMeasurement, saveStepMeasurement } from '../lib/saveStepProgress';

type Props = {
  completed: boolean;
  habitId: string;
  onCompleted: () => void;
  target: number;
  today: string;
  userId: string;
};

type TrackerStatus = 'checking' | 'needs-permission' | 'ready' | 'unavailable' | 'error';

export function StepHabitTracker({ completed, habitId, onCompleted, target, today, userId }: Props) {
  const [steps, setSteps] = useState<number | null>(null);
  const [status, setStatus] = useState<TrackerStatus>('checking');
  const [retry, setRetry] = useState(0);
  const [saveError, setSaveError] = useState(false);
  const lastSavedSteps = useRef<number | null>(null);
  const lastObservedSteps = useRef(0);
  const completionSaved = useRef(completed);
  const onCompletedRef = useRef(onCompleted);
  onCompletedRef.current = onCompleted;

  useEffect(() => {
    let isMounted = true;
    let isSaving = false;
    let pendingSteps: number | null = null;
    let subscription: { remove: () => void } | undefined;

    async function recordSteps(value: number) {
      if (!isMounted) return;
      setSteps(value);
      lastObservedSteps.current = value;

      const needsMeasurement = lastSavedSteps.current === null
        || Math.abs(value - lastSavedSteps.current) >= 100
        || (value >= target && !completionSaved.current);
      const needsCompletion = value >= target && !completionSaved.current;
      if (!needsMeasurement && !needsCompletion) return;

      if (isSaving) {
        pendingSteps = value;
        return;
      }

      isSaving = true;
      if (needsMeasurement) {
        const { error } = await saveStepMeasurement({ habitId, userId, date: today, steps: value });
        if (error) {
          if (isMounted) setSaveError(true);
          isSaving = false;
          return;
        }
        lastSavedSteps.current = value;
      }

      if (needsCompletion) {
        const { error } = await completeStepHabit({ habitId, userId, date: today });
        if (error) {
          if (isMounted) setSaveError(true);
          isSaving = false;
          return;
        }
        completionSaved.current = true;
        onCompletedRef.current();
      }

      if (isMounted) setSaveError(false);
      isSaving = false;
      if (pendingSteps !== null) {
        const latestSteps = pendingSteps;
        pendingSteps = null;
        await recordSteps(latestSteps);
      }
    }

    async function readTodaySteps() {
      subscription?.remove();
      lastSavedSteps.current = null;

      try {
        const permission = await Pedometer.getPermissionsAsync();
        if (!isMounted) return;
        if (!permission.granted) {
          setStatus('needs-permission');
          return;
        }

        const available = await Pedometer.isAvailableAsync();
        if (!isMounted) return;
        if (!available) {
          setStatus('unavailable');
          return;
        }

        let startingSteps = 0;
        if (Platform.OS === 'ios') {
          const now = new Date();
          const result = await Pedometer.getStepCountAsync(getStartOfLocalDay(now), now);
          startingSteps = result.steps;
        } else {
          const saved = await getSavedStepMeasurement({ habitId, userId, date: today });
          if (saved.error) throw saved.error;
          startingSteps = Math.max(saved.steps, lastObservedSteps.current);
        }
        if (!isMounted) return;

        await recordSteps(startingSteps);
        setStatus('ready');
        subscription = Pedometer.watchStepCount((update) => {
          void recordSteps(addSessionSteps(startingSteps, update.steps));
        });
      } catch {
        if (isMounted) setStatus('error');
      }
    }

    void readTodaySteps();
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void readTodaySteps();
      else if (Platform.OS === 'android' && lastObservedSteps.current > 0) {
        void saveStepMeasurement({ habitId, userId, date: today, steps: lastObservedSteps.current });
      }
    });

    return () => {
      isMounted = false;
      subscription?.remove();
      appStateSubscription.remove();
    };
  }, [habitId, retry, target, today, userId]);

  async function requestPermission() {
    try {
      const permission = await Pedometer.requestPermissionsAsync();
      if (permission.granted) setRetry(retry + 1);
      else setStatus('needs-permission');
    } catch {
      setStatus('error');
    }
  }

  if (status === 'needs-permission') {
    return (
      <Pressable accessibilityRole="button" onPress={requestPermission} style={styles.stepAction}>
        <Text style={styles.stepActionText}>Allow step access</Text>
      </Pressable>
    );
  }

  if (status === 'unavailable' || status === 'error') {
    return <Text style={styles.stepMessage}>Step count is unavailable right now.</Text>;
  }

  if (steps === null) return <Text style={styles.stepMessage}>Checking today’s steps…</Text>;

  return (
    <View style={styles.stepProgress}>
      <Text style={styles.stepCount}>{steps.toLocaleString()} / {target.toLocaleString()} steps</Text>
      <View style={styles.stepTrack}>
        <View style={[styles.stepFill, { width: `${getProgressPercent(steps, target)}%` }]} />
      </View>
      {saveError && <Text style={styles.stepMessage}>Could not save your step progress.</Text>}
      {steps >= target && <Text style={styles.stepGoalReached}>Step goal reached</Text>}
    </View>
  );
}
