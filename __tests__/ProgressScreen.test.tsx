import { AppState } from 'react-native';
import { render, screen, userEvent } from '@testing-library/react-native';

import { supabase } from '../lib/supabase';
import { ProgressScreen } from '../screens/ProgressScreen';

jest.mock('../lib/supabase', () => ({ supabase: { from: jest.fn() } }));

const order = jest.fn();
const lt = jest.fn();
const gte = jest.fn();
const eq = jest.fn();
const select = jest.fn();

beforeEach(() => {
  jest.clearAllMocks();
  jest.useFakeTimers({ now: new Date(2026, 10, 20, 12) });
  jest.spyOn(AppState, 'addEventListener').mockReturnValue({ remove: jest.fn() });
  order.mockResolvedValue({ data: [
    {
      id: 'completion-1', completed_on: '2026-11-19',
      habits: { title: 'Finish report', routines: { name: 'Study' } },
    },
    {
      id: 'completion-2', completed_on: '2026-11-19',
      habits: { title: 'Record app', routines: { name: 'Project tasks' } },
    },
  ], error: null });
  lt.mockReturnValue({ order });
  gte.mockReturnValue({ lt });
  eq.mockReturnValue({ gte });
  select.mockReturnValue({ eq });
  (supabase!.from as jest.Mock).mockReturnValue({ select });
});

afterEach(() => {
  jest.useRealTimers();
  jest.restoreAllMocks();
});

test('loads this month for the signed-in user and groups completed habits by date', async () => {
  const user = userEvent.setup();
  await render(<ProgressScreen userId="user-1" />);

  expect(supabase!.from).toHaveBeenCalledWith('habit_completions');
  expect(select).toHaveBeenCalledWith('id, completed_on, habits!inner(title, routines!inner(id, name, icon))');
  expect(eq).toHaveBeenCalledWith('user_id', 'user-1');
  expect(gte).toHaveBeenCalledWith('completed_on', '2026-11-01');
  expect(lt).toHaveBeenCalledWith('completed_on', '2026-12-01');
  expect(screen.getByTestId('calendar-day-2')).toHaveTextContent('2');
  await user.press(screen.getByTestId('calendar-day-19'));
  expect(screen.getAllByText('Thursday, 19 November')).toHaveLength(2);
  expect(screen.getByText('2 habit completions')).toBeOnTheScreen();
  expect(screen.getByText('Finish report')).toBeOnTheScreen();
  expect(screen.getByText('Study')).toBeOnTheScreen();
  expect(screen.getByText('Record app')).toBeOnTheScreen();
});

test('shows an empty state when there are no completion records', async () => {
  order.mockResolvedValue({ data: [], error: null });
  await render(<ProgressScreen userId="user-1" />);

  expect(screen.getByText('No completed habits yet')).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Previous month' })).toBeOnTheScreen();
});

test('browses completion history by month and prevents moving into a future month', async () => {
  const user = userEvent.setup();
  await render(<ProgressScreen userId="user-1" />);

  expect(screen.getAllByText('November 2026')).toHaveLength(2);
  expect(screen.getByRole('button', { name: 'Next month' })).toBeDisabled();
  await user.press(screen.getByRole('button', { name: 'Previous month' }));

  expect(screen.getAllByText('October 2026')).toHaveLength(2);
  expect(gte).toHaveBeenLastCalledWith('completed_on', '2026-10-01');
  expect(lt).toHaveBeenLastCalledWith('completed_on', '2026-11-01');
  expect(screen.getByRole('button', { name: 'Next month' })).toBeEnabled();
});

test('keeps leading and trailing calendar cells in place for December 2026', async () => {
  jest.setSystemTime(new Date(2026, 11, 26, 12));
  await render(<ProgressScreen userId="user-1" />);

  expect(screen.getByTestId('calendar-empty-0')).toBeOnTheScreen();
  expect(screen.getByTestId('calendar-empty-1')).toBeOnTheScreen();
  expect(screen.getByTestId('calendar-day-1')).toBeOnTheScreen();
  expect(screen.getByTestId('calendar-empty-34')).toBeOnTheScreen();
});

test('filters the routine history by a selected calendar day', async () => {
  const user = userEvent.setup();
  await render(<ProgressScreen userId="user-1" />);

  await user.press(screen.getByTestId('calendar-day-19'));
  expect(screen.getByText('Showing Thursday, 19 November')).toBeOnTheScreen();
  expect(screen.getByText('Finish report')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Show all' }));
  expect(screen.queryByText('Showing Thursday, 19 November')).toBeNull();
});

test('can retry after a database error', async () => {
  order.mockResolvedValueOnce({ data: null, error: { message: 'Connection failed' } });
  const user = userEvent.setup();
  await render(<ProgressScreen userId="user-1" />);

  expect(screen.getByText('Connection failed')).toBeOnTheScreen();
  await user.press(screen.getByRole('button', { name: 'Try again' }));
  await user.press(screen.getByTestId('calendar-day-19'));
  expect(screen.getByText('Finish report')).toBeOnTheScreen();
});
