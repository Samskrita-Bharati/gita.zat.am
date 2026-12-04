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

import {
  prepareLeaderboard,
  getPlayerUid,
  saveDailyImprovement,
} from "./leaderboard-score.js";

import "../04-letterLink/share-bridge.js"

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

async function finish(outcome) {
  if (!run || run.completionHandled) return;

  const completedRun = run;
  completedRun.completionHandled = true;

  clearInterval(timer);

  const finalScore = completedRun.score;

  const completedAt =
    outcome === "timeout"
      ? completedRun.deadline
      : Math.min(Date.now(), completedRun.deadline);

  const elapsedMs = Math.max(
    0,
    Math.min(
      60000,
      completedAt - completedRun.startedAt,
    ),
  );

  const completedIn = Math.floor(elapsedMs / 1000);

  sessionBest =
    sessionBest === null
      ? finalScore
      : Math.max(sessionBest, finalScore);

  if ($("result")) {
    $("result").hidden = true;
  }

  render();

  say("Round finished. Checking today's best score…");

  let leaderboardMessage;
  let messageKind = "info";

  try {
    const saved = await saveDailyImprovement({
      uid: completedRun.playerUid,
      score: finalScore,
      elapsedMs,
      completedAt,
      outcome,
      levelId: String(source.verse.id),
      levelName: `Shloka ${source.verse.ch}.${source.verse.vn}`,
    });

    if (saved.saved) {
      leaderboardMessage =
        "High score recorded to leaderboard.";

      messageKind = "success";
    } else if (saved.reason === "not-improved") {
      leaderboardMessage =
        `Today's best remains ${saved.best.score}/100 ` +
        `in ${(saved.best.elapsedMs / 1000).toFixed(2)} seconds.`;
    } else {
      leaderboardMessage =
        "Score not saved. Sign in before starting a round " +
        "and stay signed in with the same account.";

      messageKind = "error";
    }
  } catch (error) {
    console.error(
      "[05-fillBlank] Leaderboard save failed:",
      error,
    );

    leaderboardMessage =
      "Score could not be saved. Check your connection " +
      "and Firebase permissions.";

    messageKind = "error";
  }

  // Do not display an old result over a newer round.
  if (run !== completedRun) return;

  say(leaderboardMessage, messageKind);

  const reference =
    `${source.verse.ch}.${source.verse.vn}`;

  const title =
    outcome === "won"
      ? `श्लोकः ${reference}`
      : outcome === "timeout"
        ? `Time is up — श्लोकः ${reference}`
        : `Attempts exhausted — श्लोकः ${reference}`;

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

      bestScore: sessionBest,
      leaderboard: leaderboardMessage,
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

    completedRun.popupShown = true;
  } catch (error) {
    console.error(
      "[05-fillBlank] Popup failed:",
      error,
    );
  }

  try {
    showShlokaMeaning();
  } catch (error) {
    console.error(
      "[05-fillBlank] Meaning display failed:",
      error,
    );
  }

  try {
    showCompletedScoreShare({
      score: finalScore,
      gameId: "059-fitb",
      gameName: "Fill in the Blank",
      levelName: `Shloka ${source.verse.ch}.${source.verse.vn}`,
    });
  } catch (error) {
    console.error(
      "[05-fillBlank] Score sharing failed:",
      error,
    );
  }
}

function showDailyShlokaReferences() {
  const heading =
    $("dailyShlokaReferences") ??
    $("shlokaTitle");

  if (heading) {
    heading.textContent =
      `Shloka ${source.verse.ch}.${source.verse.vn}`;
  }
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
    run.playerUid = getPlayerUid();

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

    render();
    startRun(run);
    updateTime();
    timer = setInterval(updateTime, 200);

    // Clear the old first-click message.
    $("status").textContent = "";
  } catch (error) {
    run = null;

    say(error.message, "error");

    console.error(
      "[fill-in-the-blank] Could not prepare round:",
      error,
    );
  }
}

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

async function initializeGame() {
  try {
    const { loadChallengeSource } = await import(
      "./shloka-source.js"
    );

    const loadedSource = await loadChallengeSource();

    if (
      !loadedSource ||
      typeof loadedSource.text !== "string" ||
      !loadedSource.verse ||
      !Array.isArray(loadedSource.previous) ||
      !Array.isArray(loadedSource.next)
    ) {
      throw new Error(
        "The shloka loader did not return complete puzzle data.",
      );
    }

    // Assign the existing page-level source variable.
    source = loadedSource;

    await prepareLeaderboard();

    // Prepare the board only after loading is complete.
    // The first click still starts the timer.
    start();
  } catch (error) {
    run = null;

    $("board").hidden = true;

    say(
      error.message || "Unable to load the shloka.",
      "error",
    );

    console.error(
      "[fill-in-the-blank] Initialization failed:",
      error,
    );
  }
}

void initializeGame();
