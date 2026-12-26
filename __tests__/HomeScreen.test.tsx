import { AppState, type AppStateStatus } from 'react-native';
import { act, render, screen, userEvent, waitFor, within } from '@testing-library/react-native';

import { supabase } from '../lib/supabase';
import { HomeScreen } from '../screens/HomeScreen';
import type { Routine } from '../types';

jest.mock('../lib/supabase', () => ({ supabase: { from: jest.fn() } }));
jest.mock('../components/StepHabitTracker', () => ({
  StepHabitTracker: ({ target }: { target: number }) => {
    const React = require('react');
    const { Text } = require('react-native');
    return React.createElement(Text, null, `Step target: ${target}`);
  },
}));

const routines: Routine[] = [
  {
    id: 'daily', name: 'Morning', schedule_type: 'daily', selected_days: [], scheduled_time: null, is_archived: false,
    habits: [{ id: 'daily-habit', title: 'Daily reading', habit_completions: [
      { id: 'completion-1', completed_on: '2026-11-09' },
    ] }],
  },
  {
    id: 'monday', name: 'Monday study', schedule_type: 'weekly', selected_days: [1], scheduled_time: null, is_archived: false,
    habits: [{ id: 'monday-habit', title: 'Monday revision', habit_completions: [] }],
  },
  {
    id: 'tuesday', name: 'Tuesday study', schedule_type: 'weekly', selected_days: [2], scheduled_time: null, is_archived: false,
    habits: [{ id: 'tuesday-habit', title: 'Tuesday exercise', habit_completions: [] }],
  },
];

const order = jest.fn();
const routineFilters = jest.fn();
const archivedFilter = jest.fn();
const upsertCompletion = jest.fn();
const deleteCompletion = jest.fn();
const deleteFilters = { eq: deleteCompletion };
let onAppStateChange: (state: AppStateStatus) => void;

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date(2026, 10, 9, 12) });
  jest.spyOn(AppState, 'addEventListener').mockImplementation((_event, listener) => {
    onAppStateChange = listener;
    return { remove: jest.fn() };
  });
  order.mockResolvedValue({ data: routines, error: null });
  upsertCompletion.mockResolvedValue({ error: null });
  deleteCompletion.mockReturnValue(deleteFilters);
  (supabase!.from as jest.Mock).mockImplementation((table: string) => {
    if (table === 'habit_completions') return { upsert: upsertCompletion, delete: () => ({ eq: deleteCompletion }) };
    return { select: () => ({ eq: routineFilters }) };
  });
  routineFilters.mockReturnValue({ eq: archivedFilter });
  archivedFilter.mockReturnValue({ order });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('shows daily and selected weekly habits and counts only those habits', async () => {
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);

  expect(screen.getByRole('checkbox', { name: 'Daily reading', checked: true })).toBeOnTheScreen();
  expect(screen.getByRole('checkbox', { name: 'Monday revision' })).toBeOnTheScreen();
  expect(screen.queryByText('Tuesday exercise')).toBeNull();
  expect(screen.getByText('50%')).toBeOnTheScreen();
  expect(within(screen.getByTestId('routine-daily')).getByRole('checkbox', { name: 'Daily reading' })).toBeOnTheScreen();
  expect(within(screen.getByTestId('routine-daily')).getByText('1/1')).toBeOnTheScreen();
  expect(within(screen.getByTestId('routine-monday')).getByText('0/1')).toBeOnTheScreen();
  expect(within(screen.getByTestId('routine-monday')).getByText('MON')).toBeOnTheScreen();
  expect(within(screen.getByTestId('routine-monday')).getByRole('checkbox', { name: 'Monday revision' })).toBeOnTheScreen();
  expect(screen.queryByTestId('routine-tuesday')).toBeNull();
  expect(routineFilters).toHaveBeenNthCalledWith(1, 'user_id', 'user-1');
  expect(archivedFilter).toHaveBeenCalledWith('is_archived', false);
});

test('keeps a longer greeting within its own full-width heading area', async () => {
  await render(<HomeScreen fullName="AlexandriaAlexandria Longname" onCreateRoutine={jest.fn()} userId="user-1" />);

  expect(screen.getByText('Welcome, AlexandriaAlexandria!')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Create routine' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Log out' })).toBeOnTheScreen();
});

test('distinguishes no routines from routines not scheduled today', async () => {
  order.mockResolvedValue({ data: [routines[2]], error: null });
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);

  expect(screen.getByText('No habits scheduled today')).toBeOnTheScreen();
  expect(screen.queryByText('Your fresh start begins here')).toBeNull();
});

test('optimistically completes a habit and saves an idempotent completion', async () => {
  const user = userEvent.setup();
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);
  await user.press(screen.getByRole('checkbox', { name: 'Monday revision' }));

  expect(upsertCompletion).toHaveBeenCalledWith({
    habit_id: 'monday-habit', user_id: 'user-1', completed_on: '2026-11-09',
  }, { onConflict: 'habit_id,user_id,completed_on', ignoreDuplicates: true });
  expect(screen.getByRole('checkbox', { name: 'Monday revision', checked: true })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Undo' })).toBeOnTheScreen();
});

test('undoes a completed habit', async () => {
  const user = userEvent.setup();
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);
  await user.press(screen.getByRole('checkbox', { name: 'Monday revision' }));
  await user.press(screen.getByRole('button', { name: 'Undo' }));

  await waitFor(() => expect(screen.getByRole('checkbox', { name: 'Monday revision', checked: false })).toBeOnTheScreen());
  expect(deleteCompletion).toHaveBeenCalledWith('completed_on', '2026-11-09');
  expect(deleteCompletion).toHaveBeenCalledWith('user_id', 'user-1');
  expect(deleteCompletion).toHaveBeenCalledWith('habit_id', 'monday-habit');
});

test('rolls back optimistic completion when the save fails', async () => {
  upsertCompletion.mockResolvedValueOnce({ error: { message: 'Network unavailable' } });
  const user = userEvent.setup();
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);
  await user.press(screen.getByRole('checkbox', { name: 'Monday revision' }));

  expect(screen.getByRole('checkbox', { name: 'Monday revision', checked: false })).toBeOnTheScreen();
  expect(screen.queryByRole('button', { name: 'Undo' })).toBeNull();
});

test('refreshes scheduled habits when the app returns on the next day', async () => {
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);
  jest.setSystemTime(new Date(2026, 10, 10, 12));
  await act(async () => onAppStateChange('active'));

  expect(screen.queryByText('Monday revision')).toBeNull();
  expect(screen.getByRole('checkbox', { name: 'Tuesday exercise' })).toBeOnTheScreen();
  expect(screen.getByText('0%')).toBeOnTheScreen();
});

test('shows step tracking within its routine', async () => {
  order.mockResolvedValue({
    data: [{ ...routines[0], habits: [{
      id: 'walk', title: 'Walk', tracking_method: 'steps', tracking_target: 5000, habit_completions: [],
    }] }],
    error: null,
  });
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);

  const routine = within(screen.getByTestId('routine-daily'));
  expect(routine.getByText('Walk')).toBeOnTheScreen();
  expect(routine.getByText('Step target: 5000')).toBeOnTheScreen();
});

test('lets you look back across the current week without changing past check-ins', async () => {
  const user = userEvent.setup();
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);

  await user.press(screen.getByRole('tab', { name: /Tuesday 10/ }));

  expect(screen.getByText('Routines for this day')).toBeOnTheScreen();
  expect(screen.getByText('Tuesday exercise')).toBeOnTheScreen();
  expect(screen.getByRole('checkbox', { name: 'Tuesday exercise' })).toBeDisabled();
  expect(screen.getByText('0%')).toBeOnTheScreen();
});

test('shows scheduled habit completion counts for each day in the week strip', async () => {
  await render(<HomeScreen onCreateRoutine={jest.fn()} userId="user-1" />);

  expect(screen.getByRole('tab', { name: 'Monday 9, today, 1 of 2 habits complete' })).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'Tuesday 10, 0 of 2 habits complete' })).toBeOnTheScreen();
  expect(screen.getByRole('tab', { name: 'Sunday 8, 0 of 1 habits complete' })).toBeOnTheScreen();
});
