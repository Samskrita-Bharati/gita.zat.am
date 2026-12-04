import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import vm from "node:vm";

const html = await readFile(new URL("../games/02-arrange/index.html", import.meta.url), "utf8");
const source = html.match(/<script type="text\/javascript">([\s\S]*?)<\/script>/)?.[1]
  .replace('import("./daily-shloka.mjs")', "Promise.resolve(dailyModule)");
assert.ok(source, "Game script is present");

function game(storage = new Map()) {
  const elements = { dailyGameStatus: { textContent: "" } };
  const submissions = [];
  function $(argument) {
    if (typeof argument === "function") return;
    return { removeClass() { return this; } };
  }
  const context = {
    $, URL, URLSearchParams, console, dailyModule: {},
    document: { getElementById: (id) => elements[id] },
    window: {
      location: { href: "https://example.test/games/02-arrange/?id=1", search: "?id=1", assign(url) { this.next = url; } },
      setInterval: () => 1, clearInterval() {},
      orderingGameScore: { reset() {}, async submit(score, options) { submissions.push({ score, options }); return { ok: true }; } },
    },
    localStorage: { setItem: (key, value) => storage.set(key, value) },
    Sanscript: { t: (value) => String(value) },
  };
  vm.runInNewContext(source, context);
  context.dailyVerse = { id: 1, ch: 1, vn: 1 };
  context.dailyDate = "2026-10-20";
  context.todayIds = [1, 2];
  context.words = ["first", "second"];
  context.gameActive = true;
  context.showResult = () => {};
  return { context, storage, submissions, elements };
}

function piece(number, text = "") {
  const value = { number };
  return {
    contents: text ? [text] : [],
    data(key, next) { if (arguments.length > 1) { value[key] = next; return this; } return value[key]; },
    addClass() { return this; }, attr() { return this; },
    append(item) { this.contents.push(item); return this; },
    empty() { this.contents = []; return this; },
  };
}

test("a matched number card keeps the shloka word underneath it", () => {
  const { context } = game();
  const slot = piece(1, "धर्मक्षेत्रे - dharmakṣetre");
  const card = piece(1);
  context.matchCardToSlot(slot, card);
  assert.equal(slot.contents[0], "धर्मक्षेत्रे - dharmakṣetre");
  assert.equal(slot.contents[1], card);
});

test("the game requires Start Game before cards can be selected", () => {
  assert.match(html, /id="startGameButton"[\s\S]*?>\s*Start Game/);
  assert.match(source, /gameActive = false;/);
  assert.match(source, /if \(!gameActive \|\| tutorialOpen\) return;/);
});

test("How to Play opens only from the help button and pauses an active timer", () => {
  assert.doesNotMatch(source, /setBoardReadyToStart\(false\);\s*showTutorial\(\);/);
  assert.match(html, /onclick="showTutorial\(\)"/);
  assert.match(source, /timerWasRunningBeforeTutorial = Boolean\(timerId\);/);
  assert.match(source, /if \(timerWasRunningBeforeTutorial\) resumeTimer\(\);/);
});

test("Arrange hides the unrelated Word Search row in its result popup", () => {
  assert.match(source, /showWordPoints: false/);
});

test("the elapsed timer uses English numerals", () => {
  assert.equal(game().context.formatTime(65), "1:05");
  assert.match(html, /id="timerValue" class="ordering-game-stat-value"[\s\S]*?>\s*0:00/);
});

test("completing every match records the actual verse ID in the score and calendar", async () => {
  const { context, storage, submissions } = game();
  context.matchCardToSlot(piece(1), piece(1));
  assert.equal(storage.size, 0);
  context.matchCardToSlot(piece(2), piece(2));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(storage.get("gita.calendar.completed.v1.2026-10-20.1"), "1");
  assert.equal(submissions.length, 1);
  assert.equal(submissions[0].options.metrics.shlokaId, 1);
  assert.equal(submissions[0].options.metrics.shlokaDate, "2026-10-20");
});

test("the board starts only after today's shloka loads", async () => {
  const { context, elements } = game();
  context.dailyModule.loadTodaysShloka = async () => ({ verse: { id: 2, ch: 1, vn: 2 }, date: "2026-10-20", words: ["first", "second"], todayIds: [1, 2] });
  let initialized = false;
  context.init = () => { initialized = true; };
  await context.loadDailyGame();
  assert.equal(initialized, true);
  assert.equal(context.dailyVerse.id, 2);
  assert.equal(elements.dailyGameStatus.textContent, "");
});

test("a loading failure leaves the game disabled and informs the player", async () => {
  const { context, elements } = game();
  context.dailyModule.loadTodaysShloka = async () => { throw new Error("network error"); };
  let initialized = false;
  context.init = () => { initialized = true; };
  await context.loadDailyGame();
  assert.equal(initialized, false);
  assert.match(elements.dailyGameStatus.textContent, /could not be loaded/);
});

test("verse navigation selects only the other verse from today", () => {
  const { context } = game();
  context.goToNextVerse();
  assert.equal(new URL(context.window.location.next).searchParams.get("id"), "2");
});

test("a failed completion cache does not block the score", async () => {
  const { context, submissions } = game();
  context.localStorage.setItem = () => { throw new Error("blocked"); };
  context.matchCardToSlot(piece(1), piece(1));
  context.matchCardToSlot(piece(2), piece(2));
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(submissions.length, 1);
});
