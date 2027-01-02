# Road to Austria

Open `/ski` or choose Road to Austria on the FitFlick calendar. The challenge runs Sunday 3 January through Saturday 27 February 2027 on Israel time, with a countdown to 3 March. Preview any workout. Sessions can be logged from their scheduled day onward.

- Choose Dad or Shahar (stored as Junior) for individual timings. Together uses Junior timing, displays both coaching cues and logs both riders. One shared day is also credited if each rider logs individually. Three completed days earn a weekly badge.
- Use a clear, nonslip space near a wall. Keep an adult nearby for Junior. Use a small comfortable range, rest as needed and stop for pain. These drills are general conditioning, not treatment for an injury.
- Each week includes five practice days, with Friday and Saturday off. Skimulator lessons on February 3, 10, 17 and 24 at 17:00 Israel time replace that day’s workout. The following Thursdays are light mobility days. There are 36 guided workouts and four lessons, for 40 sessions per rider. Use Explore the moves to rehearse without a timer. Each workout starts with a ten-second preparation countdown. Optional voice cues use browser speech synthesis. Keep the page visible while training.
- Guests save on this browser only. For shared progress, sign in first. Under **Family board**, copy a private family link and open it on the partner's device. Anyone holding the link can view and log both tracks. **Disable all links** revokes access. Guest scores stay separate.
- Account mode uses existing users and user_achievements tables. No migration or external speech key is needed by this feature. FitFlick's other routes still require the usual environment configuration.

## Verification

Run `node --import tsx --test tests/ski.test.ts`, `npx tsc --noEmit` and `npx eslint src/app/ski src/app/api/ski tests/ski.test.ts`.

For a manual check, log a past practice in Together, reload and confirm one credit on each track. Repeat in each solo mode for a second day. Confirm the same team result. Preview a future day and verify there is no log button. Check pause and resume, the voice toggle and the rest and simulator days. With a test account, share a link to a second browser, log there, refresh the first board and revoke. The old link must no longer read or write.
