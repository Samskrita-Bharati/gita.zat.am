import {
  getShlokaVerseFromUrl,
  splitShlokaWords,
  splitWordIntoGraphemes,
} from "../shared/shloka-utils.js";
import { cleanShlokaText } from "../../shlokasToday/shlokasToday.js";
import {
  initGameScore,
  submitGameScore,
  scoreFromPenalties,
} from "../shared/game-score.js";
import { GAME_CONFIG } from "./config.js";
import { showScorePopup } from "../shared/popup-built/score-popup.js?v=6";
import "./share-bridge.js";

const $ = (id) => document.getElementById(id);
const state = {
  words: [],
  remaining: [],
  current: null,
  tiles: [],
  selected: null,
  totalMoves: 0,
  actualMoves: 0,
  reveals: 0,
  completed: 0,
  done: false,
};
let verse;
let rearranging = false;
const startedAt = Date.now();

function sizeTiles() {
  const tiles = $("tiles");
  const count = state.tiles.length;
  if (!count) return;
  const gap = count > 12 ? 1 : count > 8 ? 3 : 7;
  const size = Math.max(
    1,
    Math.min(82, (tiles.clientWidth - gap * (count - 1)) / count),
  );
  tiles.style.setProperty("--tile-gap", `${gap}px`);
  tiles.style.setProperty("--tile-size", `${size}px`);
  tiles.style.setProperty("--tile-font-size", `${Math.min(32, size * 0.42)}px`);
}
new ResizeObserver(sizeTiles).observe($("tiles"));

function shuffle(items) {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}
function scramble(items) {
  const result = shuffle(items);
  if (result.length > 1 && result.every((item, i) => item === items[i]))
    result.push(result.shift());
  return result;
}
function render() {
  const total = state.words.length;
  $("progress-label").textContent = `${state.completed} / ${total} completed`;
  $("completed").textContent = `${state.completed} / ${total}`;
  $("progress").style.width = `${total ? (state.completed / total) * 100 : 0}%`;
  $("moves").textContent = state.actualMoves;
  $("revealed").textContent = state.reveals;
  $("word-status").textContent =
    `${state.completed} completed • ${total - state.completed} left`;
  $("word-list").replaceChildren(
    ...state.words.map((word, index) => {
      const row = document.createElement("div");
      row.className = `word-slot scramble-word ${word.status === "solved" ? "found" : ""} ${word.status === "revealed" ? "revealed" : ""} ${state.current === index ? "current" : ""}`;
      const label = document.createElement("strong");
      label.lang = "sa";
      label.textContent = `${index + 1}. ${word.status ? word.text : word.graphemes.map(() => "_").join(" ")}`;
      if (word.status) label.title = label.textContent;
      else label.setAttribute("aria-label", `Word ${index + 1}, hidden, ${word.graphemes.length} pieces`);
      const detail = document.createElement("small");
      detail.textContent =
        word.status === "revealed"
          ? `Revealed −${GAME_CONFIG.revealedWordPenalty}`
          : `${word.moves} move(s)`;
      row.append(label, detail);
      return row;
    }),
  );
  $("tiles").replaceChildren(
    ...state.tiles.map((tile, index) => {
      const button = document.createElement("button");
      button.type = "button";
      button.className = `scramble-tile${state.selected === index ? " selected" : ""}`;
      button.textContent = tile;
      button.lang = "sa";
      button.dataset.index = index;
      button.setAttribute(
        "aria-label",
        `${tile}, tile ${index + 1} of ${state.tiles.length}`,
      );
      button.setAttribute("aria-pressed", String(state.selected === index));
      button.addEventListener("pointerdown", pointerDown);
      button.addEventListener("click", () => selectTile(index));
      return button;
    }),
  );
  sizeTiles();
}
let suppressClick = false;
function pointerDown(event) {
  if (event.button !== 0 || state.done || rearranging) return;
  const button = event.currentTarget;
  const from = Number(button.dataset.index);
  const startX = event.clientX,
    startY = event.clientY;
  const board = button.closest(".scramble-board");
  const boardRect = board.getBoundingClientRect();
  const tileRect = button.getBoundingClientRect();
  // Keep the tile inside the existing board, without changing its layout.
  const clamp = (value, min, max) => Math.max(min, Math.min(max, value));
  const minX = boardRect.left - tileRect.left;
  const maxX = boardRect.right - tileRect.right;
  const minY = boardRect.top - tileRect.top;
  const maxY = boardRect.bottom - tileRect.bottom;
  button.setPointerCapture(event.pointerId);
  const move = (e) => {
    const dx = e.clientX - startX,
      dy = e.clientY - startY;
    if (Math.hypot(dx, dy) > 8) button.classList.add("dragging");
    if (button.classList.contains("dragging")) {
      button.style.transform = `translate(${clamp(dx, minX, maxX)}px, ${clamp(dy, minY, maxY)}px)`;
    }
  };
  const cleanup = () => {
    button.classList.remove("dragging");
    button.style.transform = "";
    button.removeEventListener("pointermove", move);
    button.removeEventListener("pointerup", finish);
    button.removeEventListener("pointercancel", cancel);
    button.removeEventListener("lostpointercapture", cancel);
  };
  const finish = (e) => {
    const dragged = button.classList.contains("dragging");
    if (!dragged) {
      cleanup();
      return;
    }
    const draggedRect = button.getBoundingClientRect();
    const boardRect = board.getBoundingClientRect();
    const buttons = [...$("tiles").children];
    const hit = document
      .elementFromPoint(e.clientX, e.clientY)
      ?.closest(".scramble-tile");
    cleanup();
    const firstRect = buttons[0].getBoundingClientRect();
    const lastRect = buttons[buttons.length - 1].getBoundingClientRect();
    let to = hit ? Number(hit.dataset.index) : null;
    if (
      to === null &&
      e.clientY >= boardRect.top &&
      e.clientY <= boardRect.bottom &&
      e.clientX >= boardRect.left &&
      e.clientX <= boardRect.right
    ) {
      if (e.clientX < firstRect.left) to = 0;
      else if (e.clientX > lastRect.right) to = buttons.length - 1;
    }
    suppressClick = true;
    setTimeout(() => {
      suppressClick = false;
    }, 0);
    if (to !== null && to !== from) reorderTiles(from, to, draggedRect);
  };
  const cancel = () => cleanup();
  button.addEventListener("pointermove", move);
  button.addEventListener("pointerup", finish);
  button.addEventListener("pointercancel", cancel);
  button.addEventListener("lostpointercapture", cancel);
}
function selectTile(index) {
  if (suppressClick || state.done || rearranging) return;
  if (state.selected !== null && state.selected !== index) {
    reorderTiles(state.selected, index);
    return;
  }
  state.selected = state.selected === index ? null : index;
  render();
}
async function reorderTiles(from, to, draggedRect = null) {
  if (rearranging) return;
  rearranging = true;
  $("reveal").disabled = true;
  const oldButtons = [...$("tiles").children];
  const oldRects = oldButtons.map((button) => button.getBoundingClientRect());
  if (draggedRect) oldRects[from] = draggedRect;
  const oldIndexes = state.tiles.map((_, index) => index);
  oldIndexes.splice(to, 0, oldIndexes.splice(from, 1)[0]);
  state.tiles = oldIndexes.map((index) => state.tiles[index]);
  state.selected = null;
  state.totalMoves++;
  state.actualMoves++;
  const word = state.words[state.current];
  word.moves++;
  const solved = state.tiles.every((tile, i) => tile === word.graphemes[i]);
  render();

  const buttons = [...$("tiles").children];
  const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    ? 0
    : 220;
  const animateFrom = (button, oldRect) => {
    const newRect = button.getBoundingClientRect();
    return button.animate(
      [
        {
          transform: `translate(${oldRect.left - newRect.left}px, ${oldRect.top - newRect.top}px)`,
        },
        { transform: "translate(0, 0)" },
      ],
      { duration, easing: "ease-out" },
    ).finished;
  };
  try {
    await Promise.all(
      buttons.map((button, index) =>
        index === oldIndexes[index]
          ? null
          : animateFrom(button, oldRects[oldIndexes[index]]),
      ),
    );
  } finally {
    rearranging = false;
    $("reveal").disabled = false;
  }
  if (solved) {
    completeWord("solved");
  }
}
function completeWord(status) {
  state.words[state.current].status = status;
  state.completed++;
  nextWord();
}
function nextWord() {
  state.selected = null;
  if (!state.remaining.length) {
    finishGame();
    return;
  }
  const position = Math.floor(Math.random() * state.remaining.length);
  state.current = state.remaining.splice(position, 1)[0];
  state.tiles = scramble(state.words[state.current].graphemes);
  $("message").textContent = "Arrange the tiles to make a word.";
  render();
}
function reveal() {
  if (state.done || rearranging || state.current === null) return;
  const word = state.words[state.current];
  state.totalMoves += word.graphemes.length;
  state.reveals++;
  completeWord("revealed");
}
async function finishGame() {
  state.done = true;
  state.current = null;
  state.tiles = [];
  $("reveal").disabled = true;
  $("message").textContent = "All words completed!";
  render();
  const totalLetters = state.words.reduce(
    (sum, word) => sum + word.graphemes.length,
    0,
  );
  const extraMoves = Math.max(0, state.totalMoves - totalLetters);
  const score = scoreFromPenalties({
    mistakes: extraMoves,
    hints: state.reveals,
    mistakePenalty: 2,
    hintPenalty: GAME_CONFIG.revealedWordPenalty,
  });
  const elapsedSeconds = Math.floor((Date.now() - startedAt) / 1000);
  const options = {
    title: `श्लोकः ${verse.ch}.${verse.vn}`,
    breakdown: {
      wordPoints: 0,
      completionPoints: 100,
      speedBonus: 0,
      hintPenalty:
        extraMoves * 2 + state.reveals * GAME_CONFIG.revealedWordPenalty,
      total: score,
      elapsedSeconds,
      hintsUsed: state.reveals,
      stars: score >= 90 ? 3 : score >= 70 ? 2 : 1,
    },
    bestScore: score,
    leaderboard: "Submitting leaderboard score…",
    submittingScore: true,
    onReplay: () => location.reload(),
    onViewLeaderboard: () => location.assign("../../leaderboard/index.html"),
    onBack: () => location.assign("../../"),
  };
  showScorePopup(options);
  try {
    const result = await submitGameScore(score, {
      metrics: {
        totalMoves: state.totalMoves,
        totalLetters,
        extraMoves,
        giveUpCount: state.reveals,
        shlokaId: verse.id,
      },
    });
    options.leaderboard = result.ok
      ? `Leaderboard score saved: ${score}/100.`
      : "Sign in to save your score.";
  } catch (error) {
    console.error("[Word Scramble] Score submission failed:", error);
    options.leaderboard = "Score could not be saved.";
  }
  options.submittingScore = false;
  showScorePopup(options);
}
$("help").addEventListener("click", () => $("help-dialog").showModal());
$("reveal").addEventListener("click", reveal);

try {
  verse = await getShlokaVerseFromUrl();
  if (!verse) throw new Error("No shloka found for this id.");
  const eligible = splitShlokaWords(cleanShlokaText(verse.txt))
    .map((word) => word.replace(/[।॥|]+$/u, ""))
    .filter(Boolean)
    .map((text) => ({
      text,
      graphemes: splitWordIntoGraphemes(text),
      moves: 0,
      status: "",
    }))
    .filter(
      ({ graphemes }) =>
        graphemes.length >= GAME_CONFIG.minWordGraphemes &&
        graphemes.length <= GAME_CONFIG.maxWordGraphemes,
    );
  state.words = shuffle(eligible).slice(0, GAME_CONFIG.randomWordCount);
  if (!state.words.length)
    throw new Error("This shloka has no eligible words.");
  state.remaining = state.words.map((_, i) => i);
  const limit = state.words.reduce(
    (sum, word) => sum + word.graphemes.length,
    0,
  );
  $("verse-title").textContent = `Shloka ${verse.ch}.${verse.vn}`;
  $("word-count").textContent = $("word-total").textContent =
    `${state.words.length} words`;
  $("target").textContent = `Full marks within ${limit} moves, with no reveals`;
  initGameScore({
    gameId: "z18",
    gameName: "Word Scramble",
    levelId: String(verse.id),
    levelName: `Shloka ${verse.ch}.${verse.vn}`,
  });
  $("reveal").disabled = false;
  nextWord();
} catch (error) {
  console.error("[Word Scramble] Could not load puzzle:", error);
  $("verse-title").textContent = "Word Scramble";
  $("message").textContent = error.message || "Could not load the puzzle.";
}
