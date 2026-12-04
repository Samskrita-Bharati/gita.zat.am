import {
  auth,
  db,
} from "../../auth/api/firebase-config.js";

import {
  doc,
  runTransaction,
  serverTimestamp,
} from "https://www.gstatic.com/firebasejs/12.8.0/firebase-firestore.js";

const GAME_ID = "059-fitb";
const GAME_NAME = "Fill in the Blank";

export async function prepareLeaderboard() {
  await auth.authStateReady();
}

export function getPlayerUid() {
  return auth.currentUser?.uid ?? null;
}

function localDateKey(timestamp) {
  const date = new Date(timestamp);

  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
}

function isBetter(candidate, current) {
  return (
    !current ||
    candidate.score > current.score ||
    (
      candidate.score === current.score &&
      candidate.elapsedMs < current.elapsedMs
    )
  );
}

function findTodaysBest(history, uid, day) {
  let best = null;

  for (const [key, rawScore] of Object.entries(
    history.entries ?? {},
  )) {
    const meta = history.attemptMeta?.[key] ?? {};
    const parts = key.split("_");

    const owner = meta.uid ?? parts[1];

    const timestamp = Number(
      meta.completedAt ?? parts[0],
    );

    const recordDay =
      meta.localDate ?? localDateKey(timestamp);

    const score = Number(rawScore);

    const elapsedMs = Number.isInteger(meta.elapsedMs)
      ? meta.elapsedMs
      : Number(parts[2]) * 1000;

    if (
      owner !== uid ||
      recordDay !== day ||
      !Number.isFinite(score) ||
      !Number.isFinite(elapsedMs)
    ) {
      continue;
    }

    const candidate = { score, elapsedMs };

    if (isBetter(candidate, best)) {
      best = candidate;
    }
  }

  return best;
}

export async function saveDailyImprovement({
  uid,
  score,
  elapsedMs,
  completedAt,
  outcome,
  levelId,
  levelName,
}) {
  await prepareLeaderboard();

  if (!uid || getPlayerUid() !== uid) {
    return {
      saved: false,
      reason: "not-signed-in",
    };
  }

  if (
    !Number.isInteger(score) ||
    score < 0 ||
    score > 100 ||
    !Number.isInteger(elapsedMs) ||
    elapsedMs < 0 ||
    elapsedMs > 60000 ||
    !Number.isSafeInteger(completedAt) ||
    completedAt <= 0 ||
    !["won", "lost", "timeout"].includes(outcome)
  ) {
    throw new Error("Invalid completed-round result.");
  }

  const localDate = localDateKey(completedAt);
  const monthId = localDate.slice(0, 7);
  const elapsedSeconds = Math.floor(elapsedMs / 1000);

  const gameParent = doc(
    db,
    "leaderboards",
    GAME_ID,
  );

  const globalParent = doc(
    db,
    "leaderboards",
    "Global",
  );

  const gameHistory = doc(
    db,
    "leaderboards",
    GAME_ID,
    "gameHistory",
    monthId,
  );

  const globalHistory = doc(
    db,
    "leaderboards",
    "Global",
    "gameHistory",
    monthId,
  );

  return runTransaction(db, async (transaction) => {
    // Read before writing. The transaction retries if another
    // tab or device changes the records during this operation.
    const gameSnapshot =
      await transaction.get(gameHistory);

    const globalSnapshot =
      await transaction.get(globalHistory);

    const gameParentSnapshot =
      await transaction.get(gameParent);

    const globalParentSnapshot =
      await transaction.get(globalParent);

    const history = gameSnapshot.data() ?? {};
    const global = globalSnapshot.data() ?? {};

    const best = findTodaysBest(
      history,
      uid,
      localDate,
    );

    const candidate = { score, elapsedMs };

    if (!isBetter(candidate, best)) {
      return {
        saved: false,
        reason: "not-improved",
        best,
      };
    }

    // Preserve the existing leaderboard history-key format.
    let keyTimestamp = completedAt;
    let entryKey;

    do {
      entryKey =
        `${keyTimestamp}_${uid}_${elapsedSeconds}_${GAME_ID}`;

      keyTimestamp++;
    } while (
      Object.hasOwn(history.entries ?? {}, entryKey) ||
      Object.hasOwn(global.entries ?? {}, entryKey)
    );

    // Create missing parents without overwriting existing labels.
    for (const [reference, snapshot, label] of [
      [gameParent, gameParentSnapshot, GAME_NAME],
      [globalParent, globalParentSnapshot, "Global"],
    ]) {
      if (snapshot.exists()) {
        transaction.update(reference, {
          updatedAt: serverTimestamp(),
        });
      } else {
        transaction.set(reference, {
          label,
          updatedAt: serverTimestamp(),
        });
      }
    }

    const attempt = {
      uid,
      gameId: GAME_ID,
      gameName: GAME_NAME,
      levelId,
      levelName,
      result: outcome === "won" ? "completed" : outcome,
      completedAt,
      elapsedSeconds,
      elapsedMs,
      localDate,
    };

    const update = {
      entries: {
        [entryKey]: score,
      },

      attemptMeta: {
        [entryKey]: attempt,
      },

      lastEntryKey: entryKey,
      updatedAt: serverTimestamp(),
    };

    transaction.set(gameHistory, update, {
      merge: true,
    });

    transaction.set(globalHistory, update, {
      merge: true,
    });

    return {
      saved: true,
      best: candidate,
    };
  });
}
