import { useEffect, useState } from 'react';
import { AppState, Platform, Pressable, Text, View } from 'react-native';
import { Pedometer } from 'expo-sensors';

import { styles } from '../design/styles/homeStyles';
import { addSessionSteps, getProgressPercent, getStartOfLocalDay } from '../lib/stepProgress';

type Props = { target: number };

type TrackerStatus = 'checking' | 'needs-permission' | 'ready' | 'unavailable' | 'unsupported' | 'error';

export function StepHabitTracker({ target }: Props) {
  const [steps, setSteps] = useState<number | null>(null);
  const [status, setStatus] = useState<TrackerStatus>('checking');
  const [retry, setRetry] = useState(0);

  useEffect(() => {
    let isMounted = true;
    let subscription: { remove: () => void } | undefined;

    async function readTodaySteps() {
      subscription?.remove();

      if (Platform.OS !== 'ios') {
        setStatus('unsupported');
        return;
      }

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

        const now = new Date();
        const result = await Pedometer.getStepCountAsync(getStartOfLocalDay(now), now);
        if (!isMounted) return;

        setSteps(result.steps);
        setStatus('ready');
        subscription = Pedometer.watchStepCount((update) => {
          if (isMounted) setSteps(addSessionSteps(result.steps, update.steps));
        });
      } catch {
        if (isMounted) setStatus('error');
      }
    }

    void readTodaySteps();
    const appStateSubscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void readTodaySteps();
    });

    return () => {
      isMounted = false;
      subscription?.remove();
      appStateSubscription.remove();
    };
  }, [retry]);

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

  if (status === 'unsupported') {
    return <Text style={styles.stepMessage}>Automatic step history is currently supported on iPhone.</Text>;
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
      {steps >= target && <Text style={styles.stepGoalReached}>Step goal reached</Text>}
    </View>
  );
}
