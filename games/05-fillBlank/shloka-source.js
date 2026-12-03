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

  return Math.floor((current - start) / 86400000);
}

function requestedDate(search) {
  const value = new URLSearchParams(search).get("date");

  if (value === null) return null;

  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    throw new Error("The date must use YYYY-MM-DD format.");
  }

  const [year, month, day] = match.slice(1).map(Number);
  const date = new Date(year, month - 1, day);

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
      (verse) => !verse || typeof verse.txt !== "string",
    )
  ) {
    throw new Error("The verse data is incomplete.");
  }

  const params = new URLSearchParams(
    window.location.search,
  );

  const date = requestedDate(window.location.search);
  const todayIndex = localDayIndex(new Date());

  let dayIndex = date
    ? localDayIndex(date)
    : todayIndex;

  if (dayIndex < 0) {
    throw new Error(
      "The daily shloka schedule has not started for this date.",
    );
  }

  if (dayIndex > todayIndex) {
    throw new Error(
      "Please choose today or an earlier date.",
    );
  }

  let dailyVerses = versesForDay(
    verses,
    dayIndex,
    VERSES_PER_DAY,
  );

  // Without an ID, use the first shloka assigned to this date.
  let verse = dailyVerses[0];

  const requestedId = params.get("id");

  if (requestedId !== null) {
    const verseIndex = verses.findIndex(
      (item) =>
        String(item.id) === requestedId.trim(),
    );

    if (verseIndex < 0) {
      throw new Error(
        "The requested shloka ID was not found.",
      );
    }

    verse = verses[verseIndex];

    if (date) {
      if (!dailyVerses.includes(verse)) {
        throw new Error(
          "This shloka does not belong to the selected date.",
        );
      }
    } else {
      dayIndex = mostRecentDay(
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

      dailyVerses = versesForDay(
        verses,
        dayIndex,
        VERSES_PER_DAY,
      );
    }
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