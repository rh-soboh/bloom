import { supabase } from './supabase';

type StepHabitDate = {
  habitId: string;
  userId: string;
  date: string;
};

export async function saveStepMeasurement({
  habitId, userId, date, steps,
}: StepHabitDate & { steps: number }) {
  const { error } = await supabase!.from('habit_measurements').upsert({
    habit_id: habitId,
    user_id: userId,
    measured_on: date,
    value: steps,
  }, { onConflict: 'habit_id,user_id,measured_on' });

  return { error };
}

export async function completeStepHabit({ habitId, userId, date }: StepHabitDate) {
  const { error } = await supabase!.from('habit_completions').upsert({
    habit_id: habitId,
    user_id: userId,
    completed_on: date,
  }, { onConflict: 'habit_id,user_id,completed_on' });

  return { error };
}
