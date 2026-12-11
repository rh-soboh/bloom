import { suggestedHabits } from '../lib/suggestedHabits';

test('has twelve distinct suggested habits', () => {
  expect(suggestedHabits).toHaveLength(12);
  expect(new Set(suggestedHabits.map((habit) => habit.id)).size).toBe(12);
  expect(new Set(suggestedHabits.map((habit) => habit.title)).size).toBe(12);
});

test('each suggestion has a supported method, unit and positive target', () => {
  for (const habit of suggestedHabits) {
    expect(habit.method).not.toBe('manual');
    expect(habit.unit).toBeTruthy();
    expect(habit.target).toBeGreaterThan(0);
    expect(habit.source).toBeTruthy();
  }
});

test('the catalogue contains different measurement methods, not just timers', () => {
  const methods = new Set(suggestedHabits.map((habit) => habit.method));

  expect(methods.size).toBeGreaterThan(8);
  expect(methods).toContain('steps');
  expect(methods).toContain('distance');
  expect(methods).toContain('floors');
  expect(methods).toContain('sleep_duration');
  expect(methods).toContain('app_usage');
});
