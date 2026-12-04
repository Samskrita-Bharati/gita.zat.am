import test from 'node:test';
import assert from 'node:assert/strict';
import { daysInRange, extractAttempts, localDayKey, monthIdsSince, summarizeGames } from '../admin/js/analytics-utils.mjs';

test('month ranges include all months over a year boundary', () => {
  assert.deepEqual(monthIdsSince(new Date(2026, 10, 19), new Date(2027, 1, 1)),
    ['2026-11','2026-12','2027-01','2027-02']);
});
test('days in range use padded local keys and correct length', () => {
  const days = daysInRange(3, new Date(2026, 10, 17));
  assert.deepEqual(days, ['2026-11-15','2026-11-16','2026-11-17']);
  assert.equal(localDayKey(new Date(2026, 0, 4)), '2026-01-04');
});
test('scores are read from Global history without changing score logic', () => {
  const now = Date.now();
  const input = [{
    entries: { [`${now}_uid_13_018-as`]: 98, [`${now-3600000}_uid_4_018-as`]: 85, bad: 180 },
    attemptMeta: { [`${now}_uid_13_018-as`]: { gameId:'018-as', gameName:'Arrange', uid:'uid', completedAt:now } },
  }];
  const attempts = extractAttempts(input, now-7200000);
  assert.equal(attempts.length, 2);
  assert.equal(attempts[0].score, 98);
  assert.equal(attempts[0].gameName, 'Arrange');
  assert.equal(attempts[1].gameId, 'unknown');
});
test('catalog names combine visits and scores using their respective IDs', () => {
  const games = summarizeGames([{id:'04-letterLink',name:'Letter Link',gameCode:'strands'}], [
    {gameId:'04-letterLink',gameName:'Old title'},
    {gameId:'04-suutram',gameName:'Old game'},
  ], [{gameId:'strands',gameName:'Old score name',score:90}, {gameId:'strands',score:70}, {gameId:'unknown',score:50}]);
  assert.deepEqual(games, [{id:'04-letterLink',name:'Letter Link',visits:1,scores:2,scoreTotal:160}]);
});
test('unknown games and empty data are handled', () => {
  assert.deepEqual(summarizeGames([],[],[]), []);
  assert.equal(extractAttempts([{}],0).length,0);
});
