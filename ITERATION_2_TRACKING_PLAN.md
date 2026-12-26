# Iteration 2 Tracking Scope

## Scope decision

Keep the habit-tracking extension small. The routine-management work in [ITERATION_2_PLAN.md](ITERATION_2_PLAN.md) remains the core of Iteration 2. In the routine form, show a short **Default habits** list for everyday ideas that use a manual check-in. Keep device-based tracking separate and describe its limits clearly.

The current device-based option is a step goal. Bloom reads the iPhone step count while the app is open. Apple Health sync is not connected, and automatic background or Android step history is not promised. Treat it as an optional experiment rather than a dependable default.

## Current default habits

| Habit | Tracking | Why it is included |
| --- | --- | --- |
| Drink water | Manual check-in | Familiar and easy to customize |
| Read | Manual check-in | A simple daily behaviour |
| Stretch | Manual check-in | Works without device permissions |
| Meditate | Manual check-in | A simple wellbeing habit |
| Reach a daily step goal | Limited iPhone step count while Bloom is open | Clearly separated from manual habits and labeled with its limitation |

Selecting a default copies it into the user's routine. It does not create habits in the account until the routine is saved. Custom habits remain manual by default.

## Deferred ideas

GPS distance, floors, workout and exercise data, active energy, sleep, and screen-time limits are out of scope for this iteration. They need additional native integrations, permissions, or on-device verification. Do not list these as supported automatic trackers until they are implemented and tested on the target builds.

## Completion checks

- The routine form separates manual starter habits from device-tracked options.
- Manual starters can be added and saved using the existing manual completion flow.
- The step option describes platform and app-state limits honestly.
- Custom habits remain available and manual by default.
- No deferred tracker is presented as implemented or automatic.
- Type checking and automated tests pass.
