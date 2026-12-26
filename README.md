# Bloom — Habit & Routine Builder

Bloom is a mobile app for creating routines, completing daily habits and tracking progress. It is a four-iteration final-year project built with Expo, React Native, TypeScript and Supabase.

## Iteration 1

The first iteration provides one complete working flow:

1. Create an account or log in.
2. Create a routine containing one or more habits.
3. View the habits on the Today screen.
4. Mark a habit complete or incomplete.
5. Save the information in Supabase.

The Figma frames used as references for this iteration are stored in [`docs/figma/iteration-1`](docs/figma/iteration-1). Some of those frames also show final-product elements—such as bottom navigation, points and Focus—that are deliberately planned for later iterations and are not yet implemented.

## Iteration 2 progress

Day 1: added `schedule_type`, `selected_days` and optional `scheduled_time` to the SQL schema. A read-only check has confirmed that all three columns are available in Supabase.

Day 2: added the matching fields to the `Routine` type in `types.ts`. These describe the schedule data without changing the app's behaviour.

Day 3: added `lib/dates.ts` to format local dates, get weekdays and check whether a routine is scheduled for a date. These helpers will be connected to the screens in later tasks.

Day 4: added ten automated tests for date formatting, weekday numbers and daily or weekly schedules.

Day 5: added an optional routine time in `HH:MM` format. Valid times are saved in `scheduled_time`; leaving the field blank saves `null`. The form layout follows the Figma time row, and three additional tests check time validation.

Day 6: added Daily and Weekly choices to the routine form using the Figma segmented control. Daily is selected by default, and the chosen value is saved in `schedule_type`.

Day 7: added weekday buttons for weekly routines. At least one day must be selected, and the chosen day numbers are saved in `selected_days`.

Day 8: Today now displays only scheduled habits and counts progress against that list. Returning to the app refreshes the date and habits. Screen tests cover filtering, completion dates and the empty state.

Day 9: added Today and Routines bottom tabs. `App.tsx` controls navigation, and the routine form returns to the section it was opened from.

Day 10: Routines now loads the signed-in user's routines, grouped as Daily and Weekly. Cards show the schedule, habit count and today's progress. Empty and failed-loading states are handled separately.

Day 11: the pencil button opens the existing routine form with its saved details. Saving updates that routine's name, schedule and time without replacing its completion records. Cancelling leaves the data unchanged, and session refreshes keep unsaved form entries open.

Day 12: the routine form now lets you rename, add or remove habits when editing. Existing habits keep their IDs and completion records when renamed. Added and removed habits create or delete their own rows. A routine must keep at least one named habit.

Day 13: routines can be archived and restored. Archived routines are hidden from Today and the active list, while their habits and completion history stay in the database. The schema uses one archive field on the routine because its habits belong to it.

Day 14: added a Progress tab showing the signed-in user's completed habits for the current month, grouped by date. Archived routines remain included in this history.

Day 15: completed the Iteration 2 review and updated the app version to `0.2.0`. The final review checks the scheduled Today list, routine creation and editing, archive and restore, and monthly completion history. Automated tests use a mocked Supabase client, so live account and database behaviour should also be checked in Expo Go. Run the updated `supabase-schema.sql` before using archive and restore if the `is_archived` column is not yet in Supabase.

Follow-up: the routine form now has a small **Default habits** section for manual check-ins, separate from the optional step tracker. Step counts use the device pedometer on iPhone and Android. Android counts while Bloom is open and retains saved progress when reopened. Apple Health and Health Connect sync are not connected. Other proposed trackers are deferred. See [the tracking scope](ITERATION_2_TRACKING_PLAN.md).

The daily tasks are in [ITERATION_2_PLAN.md](ITERATION_2_PLAN.md).

## Technology

- **Expo and React Native:** build and run the mobile app.
- **TypeScript:** application code.
- **Supabase Authentication:** registration, login and logout.
- **Supabase Database:** routines, habits and completion records.

## Setup

1. Install the packages:

```bash
npm install
```

2. Create a `.env` file using `.env.example` and add your Supabase details:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your-publishable-key
```

3. Run `supabase-schema.sql` in the Supabase SQL Editor.

For an existing database, run `supabase/migrations/20261224000000_add_habit_icons.sql` and `supabase/migrations/20261226010000_add_routine_icons.sql` in the Supabase SQL Editor to enable saving habit and routine icons. Existing routines and habits keep the sprout icon.

4. Start the app:

```bash
npm start
```

Scan the QR code with Expo Go. If the phone cannot connect, use:

```bash
npx expo start --tunnel
```

Check the TypeScript code with:

```bash
npm run typecheck
```

Run the automated tests with:

```bash
npm test
```

## Code to understand and explain

These are the important logic files:

| File | What it does |
| --- | --- |
| `App.tsx` | Restores the login session and decides which screen to display. |
| `lib/supabase.ts` | Reads the environment variables and creates the Supabase connection. |
| `screens/AuthScreen.tsx` | Logs in with an email and password. |
| `screens/CreateAccountScreen.tsx` | Creates a Supabase account and saves the user's name. |
| `screens/CreateRoutineScreen.tsx` | Creates routines and their habits, or updates an existing routine's details. |
| `screens/HomeScreen.tsx` | Shows today's scheduled habits and adds or removes completion records. |
| `screens/RoutinesScreen.tsx` | Loads all routines, groups them by schedule and opens the edit form. |
| `screens/ProgressScreen.tsx` | Shows this month's completed habits grouped by date. |
| `components/BottomNavigation.tsx` | Displays Today, Routines and Progress tabs and passes the choice to `App.tsx`. |
| `types.ts` | Describes the shape of the data used by TypeScript. |
| `lib/dates.ts` | Formats local dates and checks daily or weekly schedules. |
| `__tests__/` | Tests date helpers, screen interactions, navigation and database request data using mocks. |
| `supabase-schema.sql` | Creates the three tables, their relationships and security rules. |

`WelcomeScreen.tsx`, `BloomLogo.tsx`, `design/theme.ts` and the files in `design/styles` mainly control appearance. You should know their general purpose, but you do not need to memorise every style value.

Generated or configuration files such as `package-lock.json`, `node_modules`, `.expo`, `dist`, `tsconfig.json` and `app.json` do not contain the main application logic.

## Database

The database has three application tables:

```text
routines → habits → habit_completions
```

- One user can have many routines.
- One routine can have many habits.
- A completion row records that a habit was completed on a particular date.
- Row Level Security ensures users can access only their own information.

## Four-iteration plan

| Iteration | Main result |
| --- | --- |
| **1 — Working core** | Authentication, create a routine, view habits and mark them complete. |
| **2 — Management** | Schedule, edit and archive routines, plus completion history and bottom navigation. |
| **3 — Motivation** | Streaks, points, levels, Focus Sessions and weekly progress. |
| **4 — Final product** | Notifications, templates, profile, settings, testing, accessibility and final polish. |

Each iteration will have its own implemented Figma designs in `docs/figma/iteration-N`.

## Licence

Bloom is released under the MIT licence. The `LICENSE` file contains copyright notices for Shadrach Oboh and the original Expo starter project.
