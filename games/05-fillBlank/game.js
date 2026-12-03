import {
  makePuzzle,
  createRun,
  startRun,
  checkRun,
  SCORES,
} from "./game-logic.mjs";
import {
  showCompletedScoreShare,
  clearCompletedScoreShare,
} from "../shared/score-share.js";

import {
  showScorePopup, 
  closeScorePopup
} from "../shared/popup-built/score-popup.js?v=6"

import "../04-suutram/share-bridge.js"

window.showScorePopup = showScorePopup;
window.closeScorePopup = closeScorePopup;
 
const $ = (id) => document.getElementById(id);
let sessionBest = null;
let source,
  run,
  selected = 0,
  timer;
function say(message, kind = "info") {
  $("status").textContent = message;
  $("status").className = `zatam-game-status zatam-game-status-${kind}`;
}
function updateTime() {
  if (
    !run ||
    run.finished ||
    run.startedAt === null
  ) {
    return;
  }

  const left = Math.max(
    0,
    Math.ceil(
      (run.deadline - Date.now()) / 1000,
    ),
  );

  $("time").textContent =
    `${Math.floor(left / 60)}:` +
    String(left % 60).padStart(2, "0");

  $("time").classList.toggle(
    "time-warning",
    left <= 10,
  );

  if (left === 0) {
    checkRun(run);
    finish("timeout");
  }
}
function active() {
  updateTime();
  return run && !run.finished;
}

function render() {
  $("verse").replaceChildren();

  run.puzzle.tokens.forEach((token, index) => {
    const slot = run.puzzle.indices.indexOf(index);

    if (slot < 0) {
      $("verse").append(
        document.createTextNode(token),
      );

      return;
    }

    const feedback = run.feedback[slot];

    const feedbackDescription =
      feedback === "correct"
        ? "Correct word and position."
        : feedback === "misplaced"
          ? "Correct answer word, but wrong position."
          : feedback === "incorrect"
            ? "Incorrect word cleared."
            : "";

    const button = document.createElement("button");

    button.type = "button";

    button.className = [
      "blank",
      selected === slot && !run.finished
        ? "selected"
        : "",
      run.locked[slot] ? "locked" : "",
      feedback === "misplaced" ? "misplaced" : "",
      feedback === "incorrect" ? "incorrect" : "",
    ]
      .filter(Boolean)
      .join(" ");

    button.textContent =
      run.choices[slot] || `【 ${slot + 1} 】`;

    button.disabled =
      run.locked[slot] || run.finished;

    button.title = feedbackDescription;

    button.setAttribute(
      "aria-label",
      `Blank ${slot + 1}: ` +
        `${run.choices[slot] || "empty"}. ` +
        feedbackDescription,
    );

    button.setAttribute(
      "aria-pressed",
      String(selected === slot),
    );

    button.onclick = () => {
      if (!active()) return;

      selected = slot;
      render();
    };

    $("verse").append(button);
  });

  $("pool").replaceChildren();

  run.puzzle.pool.forEach((word) => {
    const button = document.createElement("button");

    button.type = "button";
    button.textContent = word;

    const used = run.choices.includes(word);

    const lockedWord = run.choices.some(
      (choice, index) =>
        choice === word && run.locked[index],
    );

    button.className =
      `word${used ? " used" : ""}`;

    // Words in editable blanks remain clickable,
    // allowing players to move or swap them.
    button.disabled =
      lockedWord || run.finished;

    button.onclick = () => {
      if (!active() || run.locked[selected]) {
        return;
      }

      const targetSlot = selected;
      const previousSlot = run.choices.indexOf(word);

      if (previousSlot === targetSlot) {
        return;
      }

      if (previousSlot >= 0) {
        // Swap the two editable choices.
        run.choices[previousSlot] =
          run.choices[targetSlot];

        run.feedback[previousSlot] = null;
      }

      run.choices[targetSlot] = word;
      run.feedback[targetSlot] = null;

      const nextEmptySlot = run.choices.findIndex(
        (choice, index) =>
          !run.locked[index] && choice === null,
      );

      if (nextEmptySlot >= 0) {
        selected = nextEmptySlot;
      }

      render();
    };

    $("pool").append(button);
  });

  $("attempts").textContent =
    `${run.submissions} / 5`;

  const displayedScore = run.finished
    ? run.score
    : SCORES[run.submissions];

  $("score").textContent =
    `${displayedScore} / 100`;

  $("sessionBest").textContent =
    sessionBest === null
      ? "—"
      : `${sessionBest} / 100`;

  $("check").disabled =
    run.finished ||
    run.choices.some(
      (word, index) =>
        !run.locked[index] && word === null,
    );

  $("clear").disabled = run.finished;
}

function showShlokaMeaning() {
  const verse = source?.verse;

  const translation =
    typeof verse?.translation === "string"
      ? verse.translation.trim()
      : "";

  const meaning =
    typeof verse?.meaning === "string"
      ? verse.meaning.trim()
      : "";

  if (translation) {
    $("meaningText").textContent = translation;

    $("meaningDescription").textContent =
      "English translation of this shloka.";
  } else {
    const englishParts = meaning
      .split(";")
      .map((entry) => {
        const separator = entry.indexOf("—");

        return separator >= 0
          ? entry.slice(separator + 1).trim()
          : "";
      })
      .filter(Boolean);

    $("meaningText").textContent =
      englishParts.length > 0
        ? englishParts.join("; ")
        : "An English meaning is not available for this shloka.";

    $("meaningDescription").textContent =
      "English word meanings from this shloka.";
  }

  $("meaningSection").hidden = false;
}

function finish(outcome) {
  if (run.popupShown) return;

  clearInterval(timer);

  const finalScore = run.score;

  sessionBest =
    sessionBest === null
      ? finalScore
      : Math.max(sessionBest, finalScore);

  $("sessionBest").textContent =
    `${sessionBest} / 100`;

  const completedIn =
    outcome === "timeout"
      ? 60
      : Math.min(
          60,
          Math.max(
            0,
            Math.floor(
              (Date.now() - (run.deadline - 60000)) / 1000,
            ),
          ),
        );

  const verseReference =
    `${source.verse.ch}.${source.verse.vn}`;

  const title =
    outcome === "won"
      ? `श्लोकः ${verseReference}`
      : outcome === "timeout"
        ? `Time is up — श्लोकः ${verseReference}`
        : `Attempts exhausted — श्लोकः ${verseReference}`;

  // Hide the old inline result.
  const oldResult = $("result");

  if (oldResult) {
    oldResult.hidden = true;
  }

  // Open the shared popup before running optional features.
  try {
    showScorePopup({
      title,

      breakdown: {
        wordPoints: 0,
        completionPoints: finalScore,
        speedBonus: 0,
        hintPenalty: 0,
        total: finalScore,
        elapsedSeconds: completedIn,
        hintsUsed: 0,
        stars:
          outcome !== "won"
            ? 0
            : completedIn < 20
              ? 3
              : completedIn < 40
                ? 2
                : 1,
      },

      bestScore: finalScore,
      leaderboard: `Round score: ${finalScore}/100`,
      submittingScore: false,

      onReplay: () => {
        closeScorePopup();
        start();
      },

      onViewLeaderboard: () => {
        window.location.assign(
          "../../leaderboard/index.html",
        );
      },

      onBack: () => {
        window.location.assign("../../");
      },
    });

    run.popupShown = true;
  } catch (error) {
    console.error(
      "[059-fitb] Could not open score popup:",
      error,
    );

    say(
      "The result popup could not open. Check the browser Console.",
      "error",
    );

    return;
  }

  render();

  // A missing meaning element must not prevent the popup.
  try {
    if (typeof showShlokaMeaning === "function") {
      showShlokaMeaning();
    }
  } catch (error) {
    console.error(
      "[059-fitb] Could not display meaning:",
      error,
    );
  }

  try {
    showCompletedScoreShare({
      score: finalScore,
      gameId: "059-fitb",
      gameName: "Fill in the Blanks",
      levelName: "Shloka challenge",
    });
  } catch (error) {
    console.error(
      "[059-fitb] Could not prepare score sharing:",
      error,
    );
  }
}

function showDailyShlokaReferences() {
  const references = source.dailyVerses.map(
    (verse) => `Chapter ${verse.ch}, Verse ${verse.vn}`,
  );

  $("dailyShlokaReferences").textContent =
    `Daily shlokas: ${references.join(" • ")}`;
}

function start() {
  clearInterval(timer);
  run = null;

  try {
    clearCompletedScoreShare();

    const puzzle = makePuzzle(
      source.text,
      source.previous,
      source.next,
    );

    run = createRun(puzzle);
    run.popupShown = false;

    selected = 0;

    $("board").hidden = false;

    showDailyShlokaReferences();

    if ($("result")) {
      $("result").hidden = true;
    }

    if ($("meaningSection")) {
      $("meaningSection").hidden = true;
    }

    if ($("meaningText")) {
      $("meaningText").textContent = "";
    }

    $("time").textContent = "1:00";
    $("time").classList.remove("time-warning");

    say(
      "Ready. Your first click anywhere on this page " +
        "starts the 60-second timer.",
    );

    render();
  } catch (error) {
    run = null;

    say(error.message, "error");

    console.error(
      "[fill-in-the-blank] Could not prepare round:",
      error,
    );
  }
}

document.addEventListener(
  "click",
  () => {
    if (!startRun(run)) {
      return;
    }

    say(
      "Timer started. Select a blank, then choose its missing word.",
    );

    updateTime();

    clearInterval(timer);
    timer = setInterval(updateTime, 200);
  },
  { capture: true },
);

$("again").onclick = start;

$("check").onclick = () => {
  if (!active()) return;
  const result = checkRun(run);
  if (["won", "lost", "timeout"].includes(result)) {
    finish(result);
    return;
  }
  if (result === "incomplete") {
    say("Fill all three blanks before checking.");
    return;
  }
  selected = run.locked.findIndex((value) => !value);
  say(
    "Green: correct and locked. " +
      "Yellow: correct word, wrong position. " +
      "Red: incorrect word cleared. " +
      `${5 - run.submissions} attempts remaining.`,
    "info",
  );
  render();
};

$("clear").onclick = () => {
  if (!active()) return;

  run.choices = run.choices.map((word, index) =>
    run.locked[index] ? word : null,
  );

  run.feedback = run.feedback.map((feedback, index) =>
    run.locked[index] ? "correct" : null,
  );

  selected = run.locked.findIndex(
    (value) => !value,
  );

  render();

  say(
    "Editable choices cleared. Correct words remain locked.",
  );
};

document.addEventListener("visibilitychange", () => {
  if (!document.hidden) updateTime();
});
window.addEventListener("pageshow", updateTime);

try {
  const { loadChallengeSource } = await import(
    "./shloka-source.js"
  );

  source = await loadChallengeSource();

  // Display the puzzle immediately.
  // The timer waits for the first click.
  start();
} catch (error) {
  run = null;

  $("board").hidden = true;

  say(
    error.message ||
      "Unable to load a playable shloka.",
    "error",
  );

  console.error(
    "[fill-in-the-blank]",
    error,
  );
}
