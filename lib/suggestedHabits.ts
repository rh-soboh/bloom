import type { TrackingMethod, TrackingUnit } from '../types';

export type SuggestedHabit = {
  id: string;
  title: string;
  description: string;
  method: Exclude<TrackingMethod, 'manual'>;
  unit: TrackingUnit;
  target: number;
  source: 'step data' | 'GPS' | 'health data' | 'screen time';
};

export type DefaultHabit = {
  id: string;
  title: string;
  description: string;
  method: 'manual';
  unit: null;
  target: null;
};

// Simple starter ideas use a manual check-in, so they work on every device.
export const defaultHabits: DefaultHabit[] = [
  { id: 'drink-water', title: 'Drink water', description: 'Take a moment to hydrate.', method: 'manual', unit: null, target: null },
  { id: 'read', title: 'Read', description: 'Make a little time for a book.', method: 'manual', unit: null, target: null },
  { id: 'stretch', title: 'Stretch', description: 'Pause for a few minutes of movement.', method: 'manual', unit: null, target: null },
  { id: 'meditate', title: 'Meditate', description: 'Take a quiet moment for yourself.', method: 'manual', unit: null, target: null },
];

// Suggestions describe measurable habits; device integrations are added separately.
export const suggestedHabits: SuggestedHabit[] = [
  {
    id: 'daily-steps',
    title: 'Reach a daily step goal',
    description: 'Build more movement into your day.',
    method: 'steps',
    unit: 'steps',
    target: 6000,
    source: 'step data',
  },
  {
    id: 'walk-distance',
    title: 'Walk a chosen distance',
    description: 'Set a daily distance to walk.',
    method: 'distance',
    unit: 'metres',
    target: 3000,
    source: 'GPS',
  },
  {
    id: 'run-distance',
    title: 'Run a chosen distance',
    description: 'Set a distance goal for your run.',
    method: 'distance',
    unit: 'metres',
    target: 5000,
    source: 'GPS',
  },
  {
    id: 'cycle-distance',
    title: 'Cycle a chosen distance',
    description: 'Set a distance goal for your cycle.',
    method: 'distance',
    unit: 'metres',
    target: 10000,
    source: 'GPS',
  },
  {
    id: 'daily-floors',
    title: 'Climb a number of floors',
    description: 'Count floors climbed during the day.',
    method: 'floors',
    unit: 'floors',
    target: 8,
    source: 'health data',
  },
  {
    id: 'workout-count',
    title: 'Complete a workout',
    description: 'Count one or more recorded workouts.',
    method: 'workouts',
    unit: 'workouts',
    target: 1,
    source: 'health data',
  },
  {
    id: 'exercise-minutes',
    title: 'Exercise for a target time',
    description: 'Work towards a daily activity-minute goal.',
    method: 'exercise_minutes',
    unit: 'minutes',
    target: 30,
    source: 'health data',
  },
  {
    id: 'active-energy',
    title: 'Reach an active-energy goal',
    description: 'Set a daily active-energy target.',
    method: 'active_energy',
    unit: 'kilocalories',
    target: 300,
    source: 'health data',
  },
  {
    id: 'sleep-duration',
    title: 'Get enough sleep',
    description: 'Choose a nightly sleep-duration goal.',
    method: 'sleep_duration',
    unit: 'hours',
    target: 8,
    source: 'health data',
  },
  {
    id: 'sleep-schedule',
    title: 'Keep a regular sleep schedule',
    description: 'Meet your bedtime goal on selected nights.',
    method: 'sleep_schedule',
    unit: 'days',
    target: 5,
    source: 'health data',
  },
  {
    id: 'phone-free-period',
    title: 'Have a phone-free period',
    description: 'Spend a chosen period away from your phone.',
    method: 'phone_free',
    unit: 'minutes',
    target: 60,
    source: 'screen time',
  },
  {
    id: 'selected-app-limit',
    title: 'Stay within an app-use limit',
    description: 'Set a daily limit for selected apps.',
    method: 'app_usage',
    unit: 'minutes',
    target: 120,
    source: 'screen time',
  },
];
