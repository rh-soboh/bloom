export function getStartOfLocalDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function addSessionSteps(dailySteps: number, sessionSteps: number) {
  return dailySteps + sessionSteps;
}

export function getProgressPercent(steps: number, target: number) {
  if (target <= 0) return 0;
  return Math.min(steps / target, 1) * 100;
}
