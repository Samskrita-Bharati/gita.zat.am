# Fill in the Blank — रिक्तस्थानपूर्तिः

**Maintainer:** Aryan Singh  
**Status:** In progress  
**Location:** `games/05-fillBlank/`  
**Entry point:** [Open the game](./index.html)

## Overview

Fill in the Blank is a Sanskrit word-placement game based on a Bhagavad Gita shloka. Players complete three missing words using nine choices. The game encourages recognition of Sanskrit words and their positions, then reveals the selected shloka’s English meaning after the round.

## Main features

- One selected shloka per round, with three distinct missing words.
- Nine shuffled choices: three answers and six distractors.
- Distractors drawn from the previous and next schedule days.
- Circular scheduling at the beginning and end of the verse sequence.
- Green, yellow, and red answer feedback.
- Five attempts and a 60-second countdown.
- Puzzle displayed immediately; the first click starts the timer.
- Progress sidebar showing time left, attempts used, possible score, and session best.
- Shared result popup and score-sharing integration.
- English meaning revealed after the round.

## How it works

1. Open the game and sign in if redirected.
2. The game loads the selected shloka and displays its chapter/verse reference, such as `Shloka 1.32`.
3. The puzzle appears immediately. The timer waits for the first click after loading.
4. Select a blank, then select a word from the pool.
5. Fill every unlocked blank and press **Check Answer**.
6. Use the feedback to correct the remaining choices.
7. The round ends when all answers are correct, five attempts are exhausted, or time expires.
8. The result popup opens and the English meaning becomes available on the page.
9. Replay prepares another round for the same loaded shloka.

### Game rules and scoring

- **Goal:** Place all three missing words in their correct positions.
- **Shloka selection:** Without URL parameters, the game selects the first shloka assigned to the current local date.
- **Daily references:** The heading identifies only the verse being played.
- **Optional selection:** A valid `id` selects a released shloka. A `date=YYYY-MM-DD` selects a released schedule date. When both are provided, the verse must belong to that date.
- **Distractors:** Three distinct words come from the previous day’s scheduled shlokas and three from the next day’s. Words already present in the current shloka are excluded.
- **Controls:** Click or tap a blank, then choose a word. Editable placed words can be moved or swapped by selecting their destination and choosing the word from the pool.
- **Green feedback:** Correct word and position; locked.
- **Yellow feedback:** An answer word in the wrong position; remains editable.
- **Red feedback:** A distractor was submitted; its choice clears.
- **Attempts:** Checking a complete answer uses one attempt. Selecting, swapping, and clearing words do not consume attempts.
- **Hints:** None.
- **Timer:** One continuous 60-second countdown begins on the first click after the round is ready. Further clicks and attempts do not reset it.

| Successful submission | Score |
| --- | ---: |
| First | 100 |
| Second | 85 |
| Third | 65 |
| Fourth | 50 |
| Fifth | 35 |
| Timeout or five incorrect submissions | 0 |

- **Session best:** Highest completed-round score since the page loaded. Preserved across Replay and reset on page reload.
- **Completion popup:** Uses the shared score-popup module for completed rounds.
- **Leaderboard:** The latest supplied game implementation displays a round score but does not directly submit it to Firebase.
- **Share Score:** Uses the shared score-sharing module and the existing Suutram share bridge.

## Run locally

**Prerequisites:**

- A modern browser.
- VS Code with Live Server.
- The complete repository, including shared modules and verse data.
- A verified account accepted by the shared authentication guard.

1. Open the complete repository folder in VS Code.
2. Right-click `games/05-fillBlank/index.html`.
3. Select **Open with Live Server**.
4. Check that the browser URL includes the complete game path:

   ```text
   http://127.0.0.1:5507/games/05-fillBlank/index.html
   ```

   Replace `5507` with the port used by your Live Server.

5. Sign in on the same host and port if required.

No game-specific npm installation or build command is required.

**Expected result:** The shloka puzzle and progress sidebar appear. Time remains at `1:00` until the first click.

## Important files

| File | Purpose |
| --- | --- |
| [index.html](./index.html) | Page structure, authentication guard, game board, progress sidebar, and meaning section |
| [game.js](./game.js) | Rendering, interactions, first-click timer, session best, popup, and meaning display |
| [game-logic.mjs](./game-logic.mjs) | Puzzle generation, answer feedback, attempts, scoring, and circular schedule helpers |
| [shloka-source.js](./shloka-source.js) | Loads the JSON verse directly by date/ID and resolves neighboring schedule days |
| [style.css](./style.css) | Game layout, responsive styles, and answer-feedback colours |

## Dependencies and shared integrations

- **Authentication:** Required through [auth-guard.js](../shared/auth-guard.js).
- **Verse data:** [bhagavad-gita-verses.json](../../assets/bhagavad-gita-verses.json).
- **Schedule configuration:** [daily-schedule.mjs](../../shlokasToday/daily-schedule.mjs).
- **Common styling:** [global.css](../../css/global.css) and [game-theme.css](../shared/game-theme.css).
- **Navbar:** [navbar-loader.js](../../navbar/navbar-loader.js).
- **Result popup:** [score-popup.js](../shared/popup-built/score-popup.js) and [sanskrit-strands.css](../shared/popup-built/sanskrit-strands.css).
- **Score sharing:** [score-share.js](../shared/score-share.js).
- **Share bridge:** [share-bridge.js](../04-letterLink/share-bridge.js).

**Configuration:**

- `SCHEDULE_START` and `VERSES_PER_DAY` come from the shared schedule module.
- The game loads verse data from the existing local JSON file.
- Firebase authentication configuration belongs to the shared auth system.
- No game-specific credentials or private keys are required.

## Testing

### Automated tests

An up-to-date automated test suite for the current integrated version has not been confirmed. Earlier tests may require updates for first-click timing and yellow feedback.

### Manual checks

- [ ] Signed-out visitors are redirected correctly.
- [ ] The game loads without text-matching errors.
- [ ] The heading shows only the selected verse as `Shloka chapter.verse`.
- [ ] The board contains three distinct blanks and nine unique choices.
- [ ] The timer stays at `1:00` before the first click.
- [ ] The first click starts the timer; later clicks do not reset it.
- [ ] Correct placements turn green and lock.
- [ ] Correct answer words in wrong positions turn yellow and remain editable.
- [ ] Incorrect distractors clear after checking.
- [ ] Moving, swapping, and clearing choices do not consume attempts.
- [ ] The attempt counter runs from `0 / 5` through `5 / 5`.
- [ ] Successful attempts award 100, 85, 65, 50, and 35 respectively.
- [ ] Timeout and exhausted attempts award 0.
- [ ] The shared popup opens after the round.
- [ ] Meaning appears after the round and hides on Replay.
- [ ] Replay waits for a fresh first click before starting its timer.
- [ ] Session best survives Replay.
- [ ] Sharing and popup navigation work.
- [ ] Desktop and mobile layouts remain usable.
- [ ] No new browser console errors occur.

## Known issues and troubleshooting

- **Insufficient distractors:** Neighboring days must supply at least three eligible words each and six distinct distractors overall. Otherwise, the game reports an error.
- **Meaning format:** `translation` is shown when available. Otherwise, English fragments are extracted from the word-by-word `meaning` field. These fragments are not a complete sentence translation.
- **Before schedule start:** Dates before `SCHEDULE_START` do not have playable challenges.
- **Historical ID ambiguity:** An ID without a date is associated with its most recent scheduled occurrence on or before today.
- **Midnight:** An already-loaded round keeps its selected shloka. Refresh to load the new day’s challenge.
- **Missing shared files:** Open the complete repository with Live Server, rather than serving only the game folder.
- **Login not detected:** Use the same host and port for signing in and playing.
- **Popup missing:** Check the Console and the shared popup module/CSS paths.
- **Leaderboard persistence:** A popup score or sharing action does not by itself confirm a Firebase save.
- **Popup best-score field:** The current popup receives the round score as `bestScore`; this is separate from the sidebar’s session-best value.

## Handoff notes

- Keep changes scoped to this game unless shared-module changes are coordinated with the team.
- Preserve the separate preparation and timer-start stages.
- Use the actual selected JSON verse for text, reference, and meaning.
- Do not restore text-comparison matching against a separately processed shloka string.
- The game displays one verse per round even when the shared schedule assigns two per day.
- Preserve the circular neighboring-day calculation.
- Keep popup field changes separate from gameplay scoring changes.
- Any future leaderboard integration must distinguish displaying a score from successfully saving it.
- Preserve existing element IDs used by `game.js` when changing the layout.
- Update this README when scoring, scheduling, sharing, or persistence changes.

**Related docs:** [Repository README](../../README.md)