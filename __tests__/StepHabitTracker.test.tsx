import { act, render, screen, waitFor } from '@testing-library/react-native';

import { Pedometer } from 'expo-sensors';
import { StepHabitTracker } from '../components/StepHabitTracker';

jest.mock('expo-sensors', () => ({
  Pedometer: {
    getPermissionsAsync: jest.fn(),
    isAvailableAsync: jest.fn(),
    getStepCountAsync: jest.fn(),
    watchStepCount: jest.fn(),
    requestPermissionsAsync: jest.fn(),
  },
}));

let sendStepUpdate: ((update: { steps: number }) => void) | undefined;

beforeEach(() => {
  jest.clearAllMocks();
  (Pedometer.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: true });
  (Pedometer.isAvailableAsync as jest.Mock).mockResolvedValue(true);
  (Pedometer.getStepCountAsync as jest.Mock).mockResolvedValue({ steps: 100 });
  (Pedometer.watchStepCount as jest.Mock).mockImplementation((callback) => {
    sendStepUpdate = callback;
    return { remove: jest.fn() };
  });
});

test('shows today’s steps and adds new steps while the app is open', async () => {
  render(<StepHabitTracker target={600} />);

  await waitFor(() => expect(screen.getByText('100 / 600 steps')).toBeOnTheScreen());
  expect(Pedometer.getStepCountAsync).toHaveBeenCalledWith(expect.any(Date), expect.any(Date));

  await act(async () => sendStepUpdate?.({ steps: 35 }));

  expect(screen.getByText('135 / 600 steps')).toBeOnTheScreen();
});

test('asks the user for permission before reading steps', async () => {
  (Pedometer.getPermissionsAsync as jest.Mock).mockResolvedValue({ granted: false });
  render(<StepHabitTracker target={600} />);

  await waitFor(() => expect(screen.getByRole('button', { name: 'Allow step access' })).toBeOnTheScreen());
  expect(Pedometer.getStepCountAsync).not.toHaveBeenCalled();
});
