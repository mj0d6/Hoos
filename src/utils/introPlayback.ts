export const INTRO_REPEAT_COUNT = 3;

export interface IntroPlaybackTransition {
  nextCompletedPlays: number;
  shouldReplay: boolean;
  shouldShowStartButton: boolean;
}

export function advanceIntroPlayback(
  completedPlays: number,
  targetRepeats: number = INTRO_REPEAT_COUNT
): IntroPlaybackTransition {
  const safeCompleted = Math.max(0, Math.floor(completedPlays));
  const safeTarget = Math.max(1, Math.floor(targetRepeats));
  const nextCompletedPlays = safeCompleted + 1;
  const shouldReplay = nextCompletedPlays < safeTarget;

  return {
    nextCompletedPlays,
    shouldReplay,
    shouldShowStartButton: !shouldReplay,
  };
}
