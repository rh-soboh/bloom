// DATA TYPES: Routines, their habits and daily completion records.
export type Completion = {
  id: string;
  completed_on: string;
};

// Manual habits need no device data. Tracked habits use one of these methods.
export type TrackingMethod =
  | 'manual'
  | 'steps'
  | 'distance'
  | 'floors'
  | 'workouts'
  | 'exercise_minutes'
  | 'active_energy'
  | 'sleep_duration'
  | 'sleep_schedule'
  | 'phone_free'
  | 'app_usage';

// Store measured targets in a unit that matches the selected tracking method.
export type TrackingUnit =
  | 'steps'
  | 'metres'
  | 'floors'
  | 'workouts'
  | 'minutes'
  | 'kilocalories'
  | 'hours'
  | 'days';

export type HabitMeasurement = {
  id: string;
  measured_on: string;
  value: number;
};

export type Habit = {
  id: string;
  title: string;
  icon?: string | null;
  tracking_method?: TrackingMethod;
  tracking_unit?: TrackingUnit | null;
  tracking_target?: number | null;

  habit_completions: Completion[];
  habit_measurements?: HabitMeasurement[];
};

export type Routine = {
  id: string;
  name: string;
  icon?: string | null;
  schedule_type: 'daily' | 'weekly';
  selected_days: number[]; // 0 = Sunday, 6 = Saturday.
  scheduled_time: string | null;
  is_archived: boolean;

  habits: Habit[];
};
