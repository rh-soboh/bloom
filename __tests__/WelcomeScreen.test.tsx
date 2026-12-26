import { fireEvent, render, screen } from '@testing-library/react-native';

import { WelcomeScreen } from '../screens/WelcomeScreen';

test('keeps the existing account actions on the welcome page', async () => {
  const onCreateAccount = jest.fn();
  const onLogin = jest.fn();
  await render(<WelcomeScreen onCreateAccount={onCreateAccount} onLogin={onLogin} />);

  await fireEvent.press(screen.getByRole('button', { name: /Start your journey/ }));
  await fireEvent.press(screen.getAllByRole('button', { name: /Log in/ })[0]);

  expect(onCreateAccount).toHaveBeenCalledTimes(1);
  expect(onLogin).toHaveBeenCalledTimes(1);
});

test('opens a landing-page FAQ answer when selected', async () => {
  await render(<WelcomeScreen onCreateAccount={jest.fn()} onLogin={jest.fn()} />);

  await fireEvent.press(screen.getByRole('button', { name: /Do I need to be good at routines already\?/ }));

  expect(screen.getByText(/Bloom is made for starting small/)).toBeOnTheScreen();
});

test('renders all three journey cards for the native sticky stack', async () => {
  await render(<WelcomeScreen onCreateAccount={jest.fn()} onLogin={jest.fn()} />);

  expect(screen.getByTestId('journey-card-1')).toBeOnTheScreen();
  expect(screen.getByTestId('journey-card-2')).toBeOnTheScreen();
  expect(screen.getByTestId('journey-card-3')).toBeOnTheScreen();
});
