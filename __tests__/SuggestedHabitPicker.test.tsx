import { fireEvent, render, screen } from '@testing-library/react-native';

import { SuggestedHabitPicker } from '../components/SuggestedHabitPicker';

test('shows only the working step tracker and explains what it reads', async () => {
  await render(<SuggestedHabitPicker onSelect={jest.fn()} />);

  expect(screen.getByText('Automatic step tracking')).toBeOnTheScreen();
  expect(screen.getByText(/Counts steps from this iPhone/)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Add Reach a daily step goal' })).toBeOnTheScreen();
  expect(screen.queryByText('Walk a chosen distance')).toBeNull();
  expect(screen.queryByText('Get enough sleep')).toBeNull();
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
