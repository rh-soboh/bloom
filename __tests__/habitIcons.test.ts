import { getHabitIcon, habitIcons } from '../lib/habitIcons';

test('offers 60 uniquely named icons and falls back to the sprout', () => {
  expect(habitIcons).toHaveLength(60);
  expect(new Set(habitIcons.map((icon) => icon.id)).size).toBe(60);
  expect(getHabitIcon('unknown').id).toBe('sprout');
  expect(getHabitIcon('book').id).toBe('book');
});
