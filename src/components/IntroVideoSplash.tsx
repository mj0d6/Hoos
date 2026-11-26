import { useEffect, useRef, useState } from 'react';
import { INTRO_VIDEO_SRC } from '../data/virtualCard';
import {
  advanceIntroPlayback,
  INTRO_REPEAT_COUNT,
} from '../utils/introPlayback';

interface IntroVideoSplashProps {
  onStart: () => void;
}

export function IntroVideoSplash({ onStart }: IntroVideoSplashProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const completedPlaysRef = useRef(0);
  const [completedPlays, setCompletedPlays] = useState(0);
  const [hasFallbackReveal, setHasFallbackReveal] = useState(false);

  const isStartButtonVisible =
    hasFallbackReveal || completedPlays >= INTRO_REPEAT_COUNT;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    completedPlaysRef.current = 0;
    video.defaultMuted = true;
    video.muted = true;
    video.volume = 0;

    const playPromise = video.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch((error: unknown) => {
        if (
          error instanceof DOMException &&
          error.name === 'NotAllowedError'
        ) {
          setHasFallbackReveal(true);
        }
      });
    }
  }, []);

  function enforceMutedAudio() {
    const video = videoRef.current;
    if (!video) return;
    if (!video.muted || video.volume !== 0) {
      video.muted = true;
      video.volume = 0;
    }
  }

  function handleVideoEnded() {
    const transition = advanceIntroPlayback(
      completedPlaysRef.current,
      INTRO_REPEAT_COUNT
    );
    completedPlaysRef.current = transition.nextCompletedPlays;
    setCompletedPlays(transition.nextCompletedPlays);

    if (transition.shouldReplay) {
      const video = videoRef.current;
      if (!video) return;

      video.currentTime = 0;
      const replayPromise = video.play();
      if (replayPromise && typeof replayPromise.catch === 'function') {
        replayPromise.catch(() => {
          setHasFallbackReveal(true);
        });
      }
    }
  }

  return (
    <section
      aria-label="مقدمة ترحيبية"
      data-completed-plays={completedPlays}
      className="fixed inset-0 z-30 w-screen h-dvh bg-[#1E0020] overflow-hidden flex items-center justify-center"
    >
      {/* Subtle plum silk ambient glow for wide desktop viewports */}
      <div
        aria-hidden="true"
        className="pointer-events-none hidden sm:block fixed inset-0 bg-[radial-gradient(ellipse_65%_75%_at_50%_45%,rgba(88,6,98,0.34)_0%,rgba(30,0,32,0.96)_72%,#1E0020_100%)]"
      />

      {/* Single crisp ultra-high-clarity video: immediate silent autoplay, repeats 3x before showing start button */}
      <video
        ref={videoRef}
        src={INTRO_VIDEO_SRC}
        autoPlay
        muted
        playsInline
        preload="auto"
        disablePictureInPicture
        controlsList="nodownload nofullscreen noremoteplayback"
        aria-label="فيديو ترحيبي"
        onEnded={handleVideoEnded}
        onError={() => setHasFallbackReveal(true)}
        onVolumeChange={enforceMutedAudio}
        className="relative z-10 w-full h-full object-cover sm:w-auto sm:max-w-full sm:object-contain intro-video-wide-fade pointer-events-none select-none"
      />

      {isStartButtonVisible && (
        <div className="fixed inset-x-0 bottom-7 sm:bottom-9 z-40 flex justify-center px-4 pb-[env(safe-area-inset-bottom)]">
          <button
            type="button"
            onClick={onStart}
            className="animate-wallet-enter px-7 py-2 rounded-[10px] bg-gradient-to-b from-[#F5D985] via-[#E5BE5C] to-[#CE9D35] text-[#1E0020] font-bold text-[13px] tracking-wide shadow-[0_8px_22px_-4px_rgba(229,190,92,0.45)] border border-[#F8E294]/60 hover:brightness-105 active:scale-[0.97] transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#F5D985] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1E0020] cursor-pointer"
          >
            ابدأ
          </button>
        </div>
      )}
    </section>
  );
}
