# अन्वेषणं Word Search

A word-search game where users find the hidden Sanskrit words in a letter grid. Users click the correct cell to highlight the whole word. Incorrect clicks get points deducted, while correct point dont. The game tracks the current score, best score, points in the current run, and words found. 

## How to play

1. Select a difficulty: Easy (5x5) or Medium (7x7).
2. Find the Hidden Sanskrit words by clicking the correct cells in the letter grid. 
3. A correct selection highlights the entire word, an incorrect selection deducts 1 point.
4. Use hints if needed: 
   a. Shloka (−10 points): Reveals the full shloka
   b. Highlight (-20 points): Highlights the target words within the shloka.
5. Track Your Progress, remaining points, and elapsed time throughout the game.
6. Find all the hidden words to complete the puzzl and view your scoring summary. 
7. Your score is submitted to the leaderboard from the current score.

The game uses the shared `getShlokaTextFromUrl()` and `splitShlokaWords()`
functions to retrieve the selected shloka and extract its Sanskrit words.

## Scoring

- Every shloka starts at 100 run points.
- The timer begins with the first click on the letter grid.
- Each incorrect selection deducts 1 point, correct points done.
- Hint 1 (Shloka) deducts 10 
- Hint 2 (Highlight) deducts 20 points
- Both Hints Combined deducts 30.
- Elapsed time does not affect the score or the words found.
- The best score records the highest score and ignores all lower scores   the current score is achieveed after winning.
- Current Scores are submiteed as is to the leaderboard upon completion

## Run locally

1. Open the repository root in Visual Studio Code. 
2. Start the site using the Live Server extension on index.html (main page)
3. Navigate to `games/01-wordSearch/index.html`.

Example: `http://127.0.0.1:5507/games/01-wordSearch/index.html`
The game requires sign-in.

## Files

- `index.html` contains the game interaction logic, scoring, important features, and leaderboard implementation
- `css/find.css` provides styling for the game mainly grid styling, cell highlight, and word marking. 
- `css/fw-ui.css` provides game specific UI styling, responsive layouts, hint panels, the tutorial illustration.
- `css/game-componentscss` styles the game components mainly like the Discoveries panel, Your Progress panel, difficulty selector. 

### Shared Files
- `../../css/global.css` provides shared website styling.
- `../shared/game-theme.css` provides the shared Zat.am game shell.
- `../shared/shloka-utils.js` processes Sanskrit words.
- `../shared/game-score.js` handles score submission and leaderboard status.
- `../../navbar/navbar-loader.js` loads the shared navigation.
- `../shared/popup-built/sanskrit-strands.css` handles the shared scoring popup styling.
- `../shared/auth-guard.js` handles the user authentication
- `../../navbar/bilingual-toggle.js` handles the sanskrit language toggle
- `../shared/transliteration.js` allows for transliteration using English Script
- `../shared/popup-built/score-popup.js` handles the shared scoring popup functionality
- `../04-letterLink/share-bridge.js` supports the shared score-sharing functionality accross all games. 


## Responsive behavior

The board has a two columns layout on wider screens, with the letter grid on the left and Your progress, Discoveries, and Hints on the right column. On smaller devices, like phones or tablets, all game components are displayed in a single column. This allows users to scroll and view all other game components like Your Progress, Discoveries, and Hints.  

