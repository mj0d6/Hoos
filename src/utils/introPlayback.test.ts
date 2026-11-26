import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceIntroPlayback, INTRO_REPEAT_COUNT } from './introPlayback';

test('INTRO_REPEAT_COUNT is set to 3 plays', () => {
  assert.equal(INTRO_REPEAT_COUNT, 3);
});

test('advanceIntroPlayback replays after 1st and 2nd completion, then reveals start button on 3rd', () => {
  const afterFirst = advanceIntroPlayback(0);
  assert.deepEqual(afterFirst, {
    nextCompletedPlays: 1,
    shouldReplay: true,
    shouldShowStartButton: false,
  });

  const afterSecond = advanceIntroPlayback(afterFirst.nextCompletedPlays);
  assert.deepEqual(afterSecond, {
    nextCompletedPlays: 2,
    shouldReplay: true,
    shouldShowStartButton: false,
  });

  const afterThird = advanceIntroPlayback(afterSecond.nextCompletedPlays);
  assert.deepEqual(afterThird, {
    nextCompletedPlays: 3,
    shouldReplay: false,
    shouldShowStartButton: true,
  });
});
