const start = document.getElementById("start");
const reference = document.getElementById("reference");
const quote = document.getElementById("quote");
const input = document.getElementById("typedValue");
const message = document.getElementById("message");
const meaning = document.getElementById("meaning");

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

    const heading = document.createElement("h2");
    heading.textContent = verseLabel(item.verse);
    section.append(heading);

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
  const title = document.createElement("h2");
  title.textContent = "English Meaning";
  meaning.replaceChildren(title);

  for (const item of verses) {
    const heading = document.createElement("h3");
    heading.textContent = verseLabel(item.verse);

    const translation = document.createElement("p");
    translation.textContent = item.translation || "English translation unavailable.";

    meaning.append(heading, translation);
  }
}

start.addEventListener("click", async () => {
  start.disabled = true;
  message.textContent = "Loading today’s shloka…";

  try {
  gameData ??= await loadGameData();

  const today = new Date();
  const { verses } = gameData.schedule.getDailySchedule(gameData.verses, today);
  const shloka = verses[0];

  if (!shloka) {
    throw new Error("There is no scheduled shloka for today.");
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
  reference.textContent = `Daily challenge · ${round.date}`;
  meaning.replaceChildren();
  message.textContent = "";
  input.value = "";
  input.removeAttribute("aria-invalid");
  wordElements[0].classList.add("highlight");

  gameData.scorer?.initGameScore({
    gameId: "057-gita-typing",
    gameName: "Gita Typing",
  });

  playing = true;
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
      input.setAttribute("aria-invalid", "true");
    }
    return;
  }

  input.value = "";
  input.removeAttribute("aria-invalid");
  currentWord.classList.remove("highlight");
  wordIndex += 1;

  if (wordIndex < wordElements.length) {
    wordElements[wordIndex].classList.add("highlight");
  } else {
    void finishRound();
  }
});

const bestTypingScores = new Map();

async function finishRound() {
  playing = false;
  input.hidden = true;
  showMeanings(round.verses);

  const { verse } = round.verses[0];
  const verseReference = `${verse.ch}.${verse.vn}`;
  const penalty = Math.min(100, mistakes * 5);
  const score = 100 - penalty;
  const bestScore = Math.max(bestTypingScores.get(round.date) ?? 0, score);
  bestTypingScores.set(round.date, bestScore);

  const summary = `Shloka complete! ${score}/100 · Mistakes: ${mistakes}`;
  const popupOptions = {
    title: `श्लोकः ${verseReference}`,
    breakdown: {
      wordPoints: 0,
      completionPoints: 100,
      speedBonus: 0,
      hintPenalty: 0,
      total: score,
      elapsedSeconds: 0,
      hintsUsed: 0,
      stars: score >= 90 ? 3 : score >= 70 ? 2 : score > 0 ? 1 : 0,
    },
    bestScore,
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
  };

  start.textContent = "Replay";
  start.hidden = false;
  start.disabled = true;
  message.textContent = `${summary} · Saving score…`;

  showScorePopup({
    ...popupOptions,
    leaderboard: `Mistakes: ${mistakes} (−${penalty}) · Saving score…`,
    submittingScore: true,
  });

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

    showCompletedScoreShare({
      score,
      gameId: "057-gita-typing",
      gameName: "Gita Typing",
      levelName: `Shloka ${verseReference}`,
    });

    showScorePopup({
      ...popupOptions,
      leaderboard: `Mistakes: ${mistakes} (−${penalty}) · ${saveStatus}`,
      submittingScore: false,
    });
  }
}