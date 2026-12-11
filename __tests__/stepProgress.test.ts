import { addSessionSteps, getProgressPercent, getStartOfLocalDay } from '../lib/stepProgress';

test('gets midnight in the device local time', () => {
  const start = getStartOfLocalDay(new Date(2026, 11, 11, 14, 35));

  expect(start.getFullYear()).toBe(2026);
  expect(start.getMonth()).toBe(11);
  expect(start.getDate()).toBe(11);
  expect(start.getHours()).toBe(0);
  expect(start.getMinutes()).toBe(0);
});

test('adds live session steps to the steps already counted today', () => {
  expect(addSessionSteps(1200, 35)).toBe(1235);
});

test('limits the progress bar to the target', () => {
  expect(getProgressPercent(300, 600)).toBe(50);
  expect(getProgressPercent(700, 600)).toBe(100);
  expect(getProgressPercent(700, 0)).toBe(0);
});
