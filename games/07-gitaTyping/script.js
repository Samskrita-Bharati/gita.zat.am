const start = document.getElementById("start");
const reference = document.getElementById("reference");
const quote = document.getElementById("quote");
const input = document.getElementById("typedValue");
const message = document.getElementById("message");
const meaning = document.getElementById("meaning");
const typingDate = document.getElementById("typingDate");
const typingRunScore = document.getElementById("typingRunScore");
const typingBestScore = document.getElementById("typingBestScore");
const typingMistakes = document.getElementById("typingMistakes");
const typingWordsTyped = document.getElementById("typingWordsTyped");
const typingWordBadge = document.getElementById("typingWordBadge");
const typingElapsed = document.getElementById("typingElapsed");
const typingWpm = document.getElementById("typingWpm");
const typingMeaningPlaceholder = document.getElementById("typingMeaningPlaceholder");

let typingStartedAt = 0;
let typingTimer;

function updateTypingStats(elapsedMs = performance.now() - typingStartedAt) {
  const seconds = Math.floor(elapsedMs / 1000);
  const minutes = Math.floor(seconds / 60);
  const remainder = String(seconds % 60).padStart(2, "0");
  const progress = `${wordIndex} / ${wordElements.length}`;

  typingElapsed.textContent = `${minutes}:${remainder}`;
  typingWpm.textContent = wordIndex === 0
    ? "—"
    : `${Math.round(wordIndex * 60000 / Math.max(1000, elapsedMs))} WPM`;

  typingRunScore.textContent = `${Math.max(0, 100 - mistakes * 5)}/100`;
  typingMistakes.textContent = String(mistakes);
  typingWordsTyped.textContent = progress;
  typingWordBadge.textContent = `${progress} typed`;
}

import {
  showScorePopup,
  closeScorePopup,
} from "../shared/popup-built/score-popup.js?v=6";
import {
  showCompletedScoreShare,
  clearCompletedScoreShare,
} from "../shared/score-share.js";
import "../04-suutram/share-bridge.js";

let gameData;
let round;
let wordElements = [];
let wordIndex = 0;
let mistakes = 0;
let playing = false;

input.hidden = true;

async function fetchJson(path) {
  const response = await fetch(path);
  if (!response.ok) throw new Error(`Could not load ${path}.`);
  return response.json();
}

async function loadGameData() {
  const [schedule, verses, typing, scorer] = await Promise.all([
    import("../../shlokasToday/daily-schedule.mjs"),
    fetchJson("../../assets/bhagavad-gita-verses.json"),
    fetchJson("./bhagavadgita.txt"),
    import("../shared/game-score.js").catch((error) => {
      console.error("Could not load the leaderboard.", error);
      return null;
    }),
  ]);

  return { schedule, verses, typing, scorer };
}

function localDateKey(date) {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function verseLabel(verse) {
  return `Chapter ${verse.ch}, Shloka ${verse.vn}`;
}

function getTypingVerse(verse, typing) {
  const chapterIndex = verse.ch - 1;
  const isChapter13Opening = verse.ch === 13 && verse.vn === 1;

  // The typing text omits Chapter 13's opening verse.
  // The English translation includes it.
  const textIndex = verse.vn - (verse.ch === 13 ? 2 : 1);
  const text = isChapter13Opening
    ? "arjuna uvAca, prakRtiM puruSaM caiva kSetraM kSetrajJameva ca, etadveditumicchAmi jJAnaM jJeyaM ca kezava"
    : typing.shlokas[chapterIndex]?.[textIndex];

  if (typeof text !== "string" || !text.trim()) {
    throw new Error(`Typing text is unavailable for ${verseLabel(verse)}.`);
  }

  return {
    verse,
    text,
    translation: typing.meanings[chapterIndex]?.[verse.vn - 1],
  };
}

function renderVerses(verses) {
  quote.replaceChildren();
  wordElements = [];

  for (const item of verses) {
    const section = document.createElement("section");
    section.className = "typing-verse";

    for (const line of item.text.split(",")) {
      const words = line.trim().split(/\s+/).filter(Boolean);
      if (!words.length) continue;

      const row = document.createElement("p");
      for (const word of words) {
        const span = document.createElement("span");
        span.textContent = word;
        wordElements.push(span);
        row.append(span, " ");
      }
      section.append(row);
    }

    quote.append(section);
  }
}

function showMeanings(verses) {
  const translation = document.createElement("p");
  translation.textContent =
    verses[0].translation || "English translation unavailable.";

  meaning.replaceChildren(translation);
  meaning.hidden = false;
  typingMeaningPlaceholder.hidden = true;
}

start.addEventListener("click", async () => {
  start.disabled = true;
  message.textContent = "Loading today’s shloka…";

  try {
  gameData ??= await loadGameData();

  const today = new Date();
  const requestedId = new URLSearchParams(window.location.search).get("id");

  let shloka;

  if (requestedId === null) {
    const { verses } = gameData.schedule.getDailySchedule(gameData.verses, today);
    shloka = verses[0];

    if (!shloka) {
      throw new Error("There is no scheduled shloka for today.");
    }
  } else {
    shloka = gameData.verses.find((verse) => String(verse.id) === requestedId);

    if (!shloka) {
      throw new Error(`No shloka found for ID "${requestedId}".`);
    }
  }

  round = {
    date: localDateKey(today),
    verses: [getTypingVerse(shloka, gameData.typing)],
  };

  renderVerses(round.verses);

  } catch (error) {
    console.error(error);
    message.textContent = error.message;
    start.disabled = false;
    return;
  }

  wordIndex = 0;
  mistakes = 0;
  reference.textContent = verseLabel(round.verses[0].verse);
  typingDate.textContent = round.date;

  meaning.replaceChildren();
  meaning.hidden = true;
  typingMeaningPlaceholder.hidden = false;

  const previousBest = bestTypingScores.get(round.date);
  typingBestScore.textContent = previousBest == null ? "—" : `${previousBest}/100`;
  message.textContent = "";
  input.value = "";
  input.removeAttribute("aria-invalid");
  wordElements[0].classList.add("highlight");

  gameData.scorer?.initGameScore({
    gameId: "057-gita-typing",
    gameName: "Gita Typing",
  });

  playing = true;
  clearInterval(typingTimer);
  typingStartedAt = performance.now();
  updateTypingStats(0);
  typingTimer = setInterval(() => updateTypingStats(), 250);
  start.hidden = true;
  input.hidden = false;
  input.focus();
});

input.addEventListener("input", (event) => {
  if (!playing || event.isComposing) return;

  const currentWord = wordElements[wordIndex];
  const expected = currentWord.textContent;
  const typed = input.value.trim();

  if (typed !== expected) {
    if (expected.startsWith(typed)) {
      input.removeAttribute("aria-invalid");
    } else if (!input.hasAttribute("aria-invalid")) {
      mistakes += 1;
      updateTypingStats();
      input.setAttribute("aria-invalid", "true");
    }
    return;
  }

  input.value = "";
  input.removeAttribute("aria-invalid");
  currentWord.classList.remove("highlight");
  wordIndex += 1;
  updateTypingStats();

  if (wordIndex < wordElements.length) {
    wordElements[wordIndex].classList.add("highlight");
  } else {
    void finishRound();
  }
});

const bestTypingScores = new Map();

function addTypingMistakeRow(mistakeCount, deduction) {
  let timeout;

  function insertRow() {
    const totalRow = document.querySelector(
      ".result-card .score-breakdown > .score-total",
    );

    if (!totalRow) return false;

    for (const row of totalRow.parentElement.children) {
      const label = row.firstElementChild?.textContent.trim() ?? "";

      if (/^(Words \+ spangram|Speed bonus|Hint cost)\b/i.test(label)) {
        row.style.setProperty("display", "none", "important");
      }
    }

    let row = totalRow.parentElement.querySelector("[data-typing-mistake-row]");

    if (!row) {
      row = document.createElement("div");
      row.dataset.typingMistakeRow = "";

      const label = document.createElement("span");
      const points = document.createElement("b");

      row.append(label, points);
      totalRow.before(row);
    }

    row.firstElementChild.textContent = `Typing mistakes (${mistakeCount})`;
    row.lastElementChild.textContent = deduction > 0 ? `−${deduction}` : "0";
    row.lastElementChild.classList.toggle("penalty", deduction > 0);

    return true;
  }

  if (insertRow()) return;

  // The shared popup renders asynchronously.
  const observer = new MutationObserver(() => {
    if (insertRow()) {
      observer.disconnect();
      clearTimeout(timeout);
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });
  timeout = setTimeout(() => observer.disconnect(), 5000);
}

async function finishRound() {
  playing = false;
  clearInterval(typingTimer);
  const elapsedMs = performance.now() - typingStartedAt;
  updateTypingStats(elapsedMs);
  input.hidden = true;
  showMeanings(round.verses);

  const { verse } = round.verses[0];
  const verseReference = `${verse.ch}.${verse.vn}`;
  const penalty = Math.min(100, mistakes * 5);
  const score = 100 - penalty;
  const bestScore = Math.max(bestTypingScores.get(round.date) ?? 0, score);
  bestTypingScores.set(round.date, bestScore);
  typingBestScore.textContent = `${bestScore}/100`;
  const summary = `Shloka complete! ${score}/100 · Mistakes: ${mistakes}`;

  start.textContent = "Replay";
  start.hidden = false;
  start.disabled = true;
  message.textContent = `${summary} · Saving score…`;

  let saveStatus = "Leaderboard unavailable.";

  try {
    if (gameData.scorer) {
      const result = await gameData.scorer.submitGameScore(score, {
        levelId: round.date,
        levelName: `Daily Typing · ${round.date}`,
        metrics: {
          mistakes,
          puzzleDate: round.date,
          shlokaId: verse.id,
        },
      });

      if (result.ok) {
        saveStatus = `Leaderboard score saved: ${score}/100.`;
      } else if (result.reason === "not-signed-in") {
        saveStatus = "Sign in to save your score.";
      } else if (result.reason === "already-submitted") {
        saveStatus = "Score already submitted for this round.";
      } else {
        saveStatus = "Could not confirm the leaderboard save.";
      }
    }
  } catch (error) {
    console.error("Could not confirm the typing score save.", error);
    saveStatus = "Could not confirm the leaderboard save.";
  } finally {
    start.disabled = false;
    message.textContent = `${summary} · ${saveStatus}`;
  }

  showCompletedScoreShare({
    score,
    gameId: "057-gita-typing",
    gameName: "Gita Typing",
    levelName: `Shloka ${verseReference}`,
  });

  showScorePopup({
    title: `श्लोकः ${verseReference}`,
    breakdown: {
      wordPoints: 0,
      completionPoints: 100,
      speedBonus: 0,
      hintPenalty: 0,
      total: score,
      elapsedSeconds: Math.floor(elapsedMs / 1000),
      hintsUsed: 0,
      stars: score >= 90 ? 3 : score >= 70 ? 2 : score > 0 ? 1 : 0,
    },
    bestScore,
    leaderboard: saveStatus,
    submittingScore: false,
    onReplay: () => {
      closeScorePopup();
      clearCompletedScoreShare();
      start.click();
    },
    onViewLeaderboard: () => {
      window.location.assign("../../leaderboard/index.html");
    },
    onBack: () => {
      window.location.assign("../../");
    },
  });
  addTypingMistakeRow(mistakes, penalty);
}
