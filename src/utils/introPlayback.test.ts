import test from 'node:test';
import assert from 'node:assert/strict';
import { advanceIntroPlayback, INTRO_REPEAT_COUNT } from './introPlayback';

test('INTRO_REPEAT_COUNT is set to 1 play', () => {
  assert.equal(INTRO_REPEAT_COUNT, 1);
});

test('advanceIntroPlayback reveals start button immediately after the first completion', () => {
  const afterFirst = advanceIntroPlayback(0);
  assert.deepEqual(afterFirst, {
    nextCompletedPlays: 1,
    shouldReplay: false,
    shouldShowStartButton: true,
  });
});
