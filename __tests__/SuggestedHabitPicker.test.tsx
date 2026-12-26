import { fireEvent, render, screen } from '@testing-library/react-native';

import { SuggestedHabitPicker } from '../components/SuggestedHabitPicker';

test('shows simple manual defaults separately from the limited step tracker', async () => {
  await render(<SuggestedHabitPicker onSelect={jest.fn()} />);

  expect(screen.getByText('Default habits')).toBeOnTheScreen();
  expect(screen.getByText(/simple manual check-in/)).toBeOnTheScreen();
  expect(screen.getByText('Device-tracked')).toBeOnTheScreen();
  expect(screen.getByText(/iPhone can provide today’s count\. Android counts while Bloom is open/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Add Drink water' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Add Reach a daily step goal' })).toBeOnTheScreen();
  expect(screen.queryByText('Walk a chosen distance')).toBeNull();
  expect(screen.queryByText('Get enough sleep')).toBeNull();
});

test('adds a default habit as a manual check-in', async () => {
  const onSelect = jest.fn();
  await render(<SuggestedHabitPicker onSelect={onSelect} />);

  fireEvent.press(screen.getByRole('button', { name: 'Add Drink water' }));

  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({
    id: 'drink-water',
    method: 'manual',
    unit: null,
    target: null,
  }));
});

test('adds the step habit when its button is pressed', async () => {
  const onSelect = jest.fn();
  await render(<SuggestedHabitPicker onSelect={onSelect} />);

  fireEvent.press(screen.getByRole('button', { name: 'Add Reach a daily step goal' }));

  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({
    id: 'daily-steps',
    method: 'steps',
  }));
});
