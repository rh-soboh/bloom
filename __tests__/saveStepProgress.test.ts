import { supabase } from '../lib/supabase';
import { completeStepHabit, saveStepMeasurement } from '../lib/saveStepProgress';

jest.mock('../lib/supabase', () => ({ supabase: { from: jest.fn() } }));

const upsert = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  upsert.mockResolvedValue({ error: null });
  (supabase!.from as jest.Mock).mockReturnValue({ upsert });
});

test('stores the latest step total for one habit and date', async () => {
  await saveStepMeasurement({ habitId: 'habit-1', userId: 'user-1', date: '2026-12-11', steps: 1250 });

  expect(supabase!.from).toHaveBeenCalledWith('habit_measurements');
  expect(upsert).toHaveBeenCalledWith({
    habit_id: 'habit-1', user_id: 'user-1', measured_on: '2026-12-11', value: 1250,
  }, { onConflict: 'habit_id,user_id,measured_on' });
});

test('records the day as complete when the step target is reached', async () => {
  await completeStepHabit({ habitId: 'habit-1', userId: 'user-1', date: '2026-12-11' });

  expect(supabase!.from).toHaveBeenCalledWith('habit_completions');
  expect(upsert).toHaveBeenCalledWith({
    habit_id: 'habit-1', user_id: 'user-1', completed_on: '2026-12-11',
  }, { onConflict: 'habit_id,user_id,completed_on' });
});

test('returns a database error so the screen can show that a save failed', async () => {
  const error = new Error('offline');
  upsert.mockResolvedValue({ error });

  await expect(saveStepMeasurement({
    habitId: 'habit-1', userId: 'user-1', date: '2026-12-11', steps: 20,
  })).resolves.toEqual({ error });
});
