# Iteration 2 Extension: Habit Tracking

## Goal

Make Bloom feel like a habit builder by letting users choose suggested, measurable habits and keep creating their own manually tracked habits. A selected suggestion is copied into the user's routine; it is not added to the account automatically.

The goal is a catalogue of 10 to 12 distinct trackable habits backed by a small number of shared data sources. The catalogue should not pretend that every idea has been implemented. At least 10 options must be verified on the target device(s) before the iteration is reported complete. Phone-use tracking is conditional because iOS and Android require different, restricted APIs and permissions.

## Proposed suggested habits

These are different behaviours, not the same timer with different durations. Some data can come from a phone, while other data may require a health app or wearable.

| Suggested habit | Measurement | Possible source |
| --- | --- | --- |
| Reach a daily step goal | Steps | Phone pedometer or health data |
| Walk a chosen distance | Distance | GPS session or health data |
| Run a chosen distance | Distance | GPS session or health data |
| Cycle a chosen distance | Distance | GPS session or health data |
| Climb a number of floors | Floors climbed | Health data or compatible device |
| Complete a workout | Workout count | Health data |
| Exercise for a target amount | Exercise minutes | Health data |
| Reach an active-energy goal | Active energy | Health data |
| Get enough sleep | Sleep duration | Health data or wearable |
| Keep a regular sleep schedule | Bedtime and wake-time pattern | Health data or wearable |
| Have a phone-free period | Device/app usage in a period | Screen Time or Android usage access |
| Reduce selected-app usage | Usage of selected apps | Screen Time or Android usage access |

## Day 1 baseline audit

The clean checkout is at `~/Documents/bloom`. It is on `main`, tracks `origin/main`, and starts from commit `54ff82b` (`chore: remove unused SVG assets`). It uses Expo `~58.0.26` and already contains the Iteration 2 routine-management work, tests and Supabase authentication.

The current data model stores routine settings, habit titles and one completion record per habit per date. It does not store measured daily values. The package does not yet include step, location, HealthKit/Health Connect or Screen Time integrations. The new implementation therefore needs a small tracking configuration on each habit and a daily measurement record, with Row Level Security.

**Day 1 outcome:** confirm that this is an extension to the completed routine-management work, not a replacement for it. Keep custom habits manual. Implement shared measurement sources and verify each suggested habit honestly on a physical device before calling it automatic.

## 20-day implementation plan

Do one day at a time. Make a small commit only after the day's change is complete and verified. Use the actual commit date; do not backdate commits. If a day needs more than one commit, each commit should contain one clear, tested change.

| Day | Work | Suggested commit |
| --- | --- | --- |
| 1 | Audit the current checkout, app, schema, available devices and tracking constraints. Agree on the catalogue and mark platform-dependent items. | `docs: define iteration 2 tracking scope` |
| 2 | Define the small tracking types, units and target values the app needs. | `docs: define habit tracking data model` |
| 3 | Add tracking type, unit and target fields to habits with safe defaults for existing manual habits. | `feat: add habit tracking settings` |
| 4 | Add a daily measurement table with date, value and ownership rules; preserve existing completion rows. | `feat: store daily habit progress` |
| 5 | Add matching TypeScript types and run the type check. | `feat: add measured habit types` |
| 6 | Add the in-code catalogue for the 10 to 12 suggested habits and their data sources. | `feat: add suggested habit catalogue` |
| 7 | Test that each catalogue entry has a supported tracker type, unit and valid target. | `test: validate suggested habit catalogue` |
| 8 | Add a simple screen or section for browsing suggested habits. | `feat: show suggested habits` |
| 9 | Let a user add a suggestion as their own habit and keep custom habits manual. | `feat: add suggested habits to routines` |
| 10 | Add tracker permission and availability states without changing the existing login flow. | `feat: handle tracker permissions` |
| 11 | Integrate the device step count and show the current count against a goal. | `feat: show daily step progress` |
| 12 | Automatically complete a step-goal habit once per local date when its target is reached. | `feat: complete step goals automatically` |
| 13 | Add an explicit start/stop GPS activity session with a clear location-permission explanation. | `feat: add GPS activity sessions` |
| 14 | Record and test distance for walking, running and cycling sessions. Do not retain a route map unless required. | `feat: track outdoor activity distance` |
| 15 | Set up and test health-data access on the target build. Expo Go may not include the native capabilities needed. | `build: configure health data access` |
| 16 | Read available workout count, exercise minutes, floors and active-energy data with permission. | `feat: read activity health data` |
| 17 | Read available sleep duration and bedtime-pattern data, including an unavailable-data state. | `feat: read sleep data` |
| 18 | Test screen-time access separately on iOS and Android. Implement it only where system permissions and APIs allow; otherwise exclude it from the verified catalogue. | `docs: assess screen time support` |
| 19 | Add tests for progress targets, repeated sensor updates, manual habits, permission denial and user data isolation. | `test: cover measured habit tracking` |
| 20 | Test on the target phone with Supabase, fix verified issues, update the README and iteration report, and review the final diff. | `docs: complete iteration 2 tracking review` |

## Completion checks

- Users can choose a suggested habit and add it to their own routine.
- Users can still create and manually complete personal habits.
- Measured values are stored against the correct habit, user and local date.
- A target is not marked complete repeatedly by repeated device updates.
- Permission denial or unavailable data does not break the rest of Bloom.
- Only trackers tested on a supported physical device are described as automatic.
- The README and report separate completed tracking from ideas deferred to a later iteration.
