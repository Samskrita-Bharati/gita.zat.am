import {
  cleanText,
  adjacentDays,
  mostRecentDay,
  versesForDay,
} from "./game-logic.mjs";

import {
  SCHEDULE_START,
  VERSES_PER_DAY,
} from "../../shlokasToday/daily-schedule.mjs";

import {
  getShlokaVerseFromUrl,
} from "../shared/shloka-utils.js";

function localDayIndex(date) {
  const current = Date.UTC(
    date.getFullYear(),
    date.getMonth(),
    date.getDate(),
  );

  const start = Date.UTC(
    SCHEDULE_START.year,
    SCHEDULE_START.month - 1,
    SCHEDULE_START.day,
  );

  return Math.floor(
    (current - start) / 86400000,
  );
}

function requestedDate(search) {
  const value = new URLSearchParams(search).get(
    "date",
  );

  if (value === null) {
    return null;
  }

  const match =
    /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    throw new Error(
      "The date must use YYYY-MM-DD format.",
    );
  }

  const [year, month, day] =
    match.slice(1).map(Number);

  const date = new Date(
    year,
    month - 1,
    day,
  );

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    throw new Error("Invalid challenge date.");
  }

  return date;
}

export async function loadChallengeSource() {
  const search = window.location.search;
  const date = requestedDate(search);
  const todayIndex = localDayIndex(new Date());

  const selectedDay = date
    ? localDayIndex(date)
    : todayIndex;

  if (
    selectedDay < 0 ||
    selectedDay > todayIndex
  ) {
    throw new Error(
      "The challenge date must be a released schedule day.",
    );
  }

  const response = await fetch(
    new URL(
      "../../assets/bhagavad-gita-verses.json",
      import.meta.url,
    ),
  );

  if (!response.ok) {
    throw new Error(
      `Verse data request failed: ${response.status}`,
    );
  }

  const verses = await response.json();

  if (
    !Array.isArray(verses) ||
    verses.length < 3 ||
    verses.some(
      (verse) =>
        !verse ||
        typeof verse.txt !== "string",
    )
  ) {
    throw new Error(
      "The verse data is incomplete.",
    );
  }

  // Keep main's updated shared resolver.
  // Identify the selected verse by ID, not text.
  const resolvedVerse =
    await getShlokaVerseFromUrl(search);

  if (
    !resolvedVerse ||
    resolvedVerse.id == null
  ) {
    throw new Error(
      "No shloka is currently available.",
    );
  }

  const verseIndex = verses.findIndex(
    (verse) =>
      String(verse.id) ===
      String(resolvedVerse.id),
  );

  if (verseIndex < 0) {
    throw new Error(
      "The resolved shloka ID was not found in the verse data.",
    );
  }

  const verse = verses[verseIndex];

  const dayIndex = date
    ? selectedDay
    : mostRecentDay(
        verseIndex,
        verses.length,
        todayIndex,
        VERSES_PER_DAY,
      );

  if (dayIndex < 0) {
    throw new Error(
      "This shloka has not been released yet.",
    );
  }

  const dailyVerses = versesForDay(
    verses,
    dayIndex,
    VERSES_PER_DAY,
  );

  if (!dailyVerses.includes(verse)) {
    throw new Error(
      "The resolved shloka does not belong to the selected date.",
    );
  }

  const text = cleanText(verse.txt);

  if (!text) {
    throw new Error(
      "The selected shloka has no text.",
    );
  }

  return {
    text,
    verse,
    dayIndex,
    dailyVerses,

    ...adjacentDays(
      verses,
      dayIndex,
      VERSES_PER_DAY,
    ),
  };
}