import { act, render, screen, waitFor } from '@testing-library/react-native';

import { Pedometer } from 'expo-sensors';
import { StepHabitTracker } from '../components/StepHabitTracker';
import { completeStepHabit, saveStepMeasurement } from '../lib/saveStepProgress';

jest.mock('expo-sensors', () => ({
  Pedometer: {
    getPermissionsAsync: jest.fn(),
    isAvailableAsync: jest.fn(),
    getStepCountAsync: jest.fn(),
    watchStepCount: jest.fn(),
    requestPermissionsAsync: jest.fn(),
  },
}));

jest.mock('../lib/saveStepProgress', () => ({
  completeStepHabit: jest.fn(),
  saveStepMeasurement: jest.fn(),
}));

let sendStepUpdate: ((update: { steps: number }) => void) | undefined;

beforeEach(() => {
  jest.clearAllMocks();
  (Pedometer.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
  (Pedometer.isAvailableAsync as jest.Mock).mockResolvedValue(true);
  (Pedometer.getStepCountAsync as jest.Mock).mockResolvedValue({ steps: 100 });
  (saveStepMeasurement as jest.Mock).mockResolvedValue({ error: null });
  (completeStepHabit as jest.Mock).mockResolvedValue({ error: null });
  (Pedometer.watchStepCount as jest.Mock).mockImplementation((callback) => {
    sendStepUpdate = callback;
    return { remove: jest.fn() };
  });
});

test('shows today’s steps and adds new steps while the app is open', async () => {
  render(
    <StepHabitTracker
      completed={false}
      habitId="habit-1"
      onCompleted={jest.fn()}
      target={600}
      today="2026-12-11"
      userId="user-1"
    />,
  );

  await waitFor(() => expect(screen.getByText('100 / 600 steps')).toBeOnTheScreen());
  expect(Pedometer.getStepCountAsync).toHaveBeenCalledWith(expect.any(Date), expect.any(Date));

  await act(async () => sendStepUpdate?.({ steps: 35 }));

  expect(screen.getByText('135 / 600 steps')).toBeOnTheScreen();
});

test('asks the user for permission before reading steps', async () => {
  (Pedometer.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false });
  render(
    <StepHabitTracker
      completed={false}
      habitId="habit-1"
      onCompleted={jest.fn()}
      target={600}
      today="2026-12-11"
      userId="user-1"
    />,
  );

  await waitFor(() => expect(screen.getByRole('button', { name: 'Allow step access' })).toBeOnTheScreen());
  expect(Pedometer.getStepCountAsync).not.toHaveBeenCalled();
});

test('saves the daily count and completes the habit when its goal is reached', async () => {
  const onCompleted = jest.fn();
  render(
    <StepHabitTracker
      completed={false}
      habitId="habit-1"
      onCompleted={onCompleted}
      target={120}
      today="2026-12-11"
      userId="user-1"
    />,
  );

  await waitFor(() => expect(screen.getByText('100 / 120 steps')).toBeOnTheScreen());
  expect(saveStepMeasurement).toHaveBeenCalledWith({
    habitId: 'habit-1', userId: 'user-1', date: '2026-12-11', steps: 100,
  });

  await act(async () => sendStepUpdate?.({ steps: 20 }));

  await waitFor(() => expect(completeStepHabit).toHaveBeenCalledWith({
    habitId: 'habit-1', userId: 'user-1', date: '2026-12-11',
  }));
  expect(screen.getByText('Step goal reached')).toBeOnTheScreen();
  expect(onCompleted).toHaveBeenCalledTimes(1);
});

test('does not save a second completion for an already completed habit', async () => {
  render(
    <StepHabitTracker
      completed
      habitId="habit-1"
      onCompleted={jest.fn()}
      target={120}
      today="2026-12-11"
      userId="user-1"
    />,
  );

  await waitFor(() => expect(screen.getByText('100 / 120 steps')).toBeOnTheScreen());
  await act(async () => sendStepUpdate?.({ steps: 20 }));

  expect(completeStepHabit).not.toHaveBeenCalled();
});
