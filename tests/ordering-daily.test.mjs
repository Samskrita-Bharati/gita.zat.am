import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { groupShlokaWords, loadTodaysShloka } from "../games/02-arrange/daily-shloka.mjs";
import { cleanShlokaText } from "../shlokasToday/shlokasToday.js";
import { splitShlokaWords } from "../games/shared/shloka-utils.js";

const verses = JSON.parse(await readFile(new URL("../assets/bhagavad-gita-verses.json", import.meta.url)));
let dateParts = [2025, 11, 2];
globalThis.fetch = async () => ({ ok: true, json: async () => verses });

function selectedDate() {
  return new Date(...dateParts, 12);
}

test("loads either of today's shlokas and groups its words", async () => {
  dateParts = [2025, 11, 2];
  const first = await loadTodaysShloka("", selectedDate());
  const second = await loadTodaysShloka("?id=2", selectedDate());
  assert.equal(first.verse.id, 1);
  assert.deepEqual(first.todayIds, [1, 2]);
  assert.equal(first.date, "2025-12-02");
  assert.equal(second.verse.id, 2);
  assert.equal(first.words.length, 4);
  assert.ok(first.words.some((part) => part.includes("धर्मक्षेत्रे")));
  assert.ok(first.words.every((part) => !/[।॥|]/u.test(part)));
});

test("groups all verses into balanced parts without losing or reordering words", () => {
  for (const verse of verses) {
    const words = splitShlokaWords(cleanShlokaText(verse.txt))
      .map((word) => word.replace(/[।॥|]/gu, "")).filter(Boolean);
    const parts = groupShlokaWords(words);
    assert.equal(parts.length, Math.min(words.length, words.length > 12 ? 5 : 4), `verse ${verse.id}`);
    assert.deepEqual(parts.flatMap((part) => part.split(" ")), words, `verse ${verse.id}`);
    const sizes = parts.map((part) => part.split(" ").length);
    assert.ok(Math.max(...sizes) - Math.min(...sizes) <= 1, `verse ${verse.id}`);
  }
  assert.deepEqual(groupShlokaWords([]), []);
  assert.deepEqual(groupShlokaWords(["one", "two"]), ["one", "two"]);
});

test("calendar selections load their requested verse, including older shlokas", async () => {
  dateParts = [2025, 11, 3];
  assert.equal((await loadTodaysShloka("?id=1", selectedDate())).verse.id, 1);
  assert.equal((await loadTodaysShloka("?id=5", selectedDate())).verse.id, 5);
  for (const search of ["?id=abc", "?id=4&id=3", "?id=0"]) {
    assert.equal((await loadTodaysShloka(search, selectedDate())).verse.id, 3, search);
  }
  assert.equal((await loadTodaysShloka(`?id=${verses.at(-1).id + 1}`, selectedDate())).verse.id, 4);
});

test("the last verse and first verse work at the schedule cycle boundary", async () => {
  dateParts = [2025, 11, 2 + Math.floor((verses.length - 1) / 2)];
  const last = await loadTodaysShloka(`?id=${verses.at(-1).id}`, selectedDate());
  const first = await loadTodaysShloka("?id=1", selectedDate());
  assert.deepEqual(last.todayIds, [verses.at(-1).id, 1]);
  assert.equal(last.verse.id, verses.at(-1).id);
  assert.equal(first.verse.id, 1);
});

test("shows an error before the daily schedule begins", async () => {
  dateParts = [2025, 11, 1];
  await assert.rejects(loadTodaysShloka("", selectedDate()), /not available yet/);
});
