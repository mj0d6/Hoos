import { useEffect, useState, type PointerEvent } from 'react';
import { CreditCard } from 'lucide-react';
import { motion, useReducedMotion } from 'motion/react';
import {
  VIRTUAL_CARD_DEMO_NOTICE,
  VIRTUAL_CARD_IMAGE_ALT,
  VIRTUAL_CARD_IMAGE_SRC,
} from '../data/virtualCard';
import { AlinmaGoldBrandHeader } from './AlinmaGoldBrandHeader';

type TiltAngles = {
  rotateX: number;
  rotateY: number;
};

const INITIAL_TILT: TiltAngles = { rotateX: 0, rotateY: 0 };

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

export function CardShowcase() {
  const [imageFailed, setImageFailed] = useState(false);
  const [tilt, setTilt] = useState<TiltAngles>(INITIAL_TILT);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion || typeof window === 'undefined') {
      return;
    }

    let baseBeta: number | null = null;
    let baseGamma: number | null = null;

    function handleDeviceOrientation(event: DeviceOrientationEvent) {
      if (event.beta === null || event.gamma === null) {
        return;
      }

      if (baseBeta === null || baseGamma === null) {
        baseBeta = event.beta;
        baseGamma = event.gamma;
        return;
      }

      const deltaBeta = clamp(event.beta - baseBeta, -20, 20);
      const deltaGamma = clamp(event.gamma - baseGamma, -20, 20);

      setTilt({
        rotateX: clamp(-deltaBeta * 0.22, -4.5, 4.5),
        rotateY: clamp(deltaGamma * 0.25, -4.5, 4.5),
      });
    }

    window.addEventListener('deviceorientation', handleDeviceOrientation, {
      passive: true,
    });

    return () => {
      window.removeEventListener('deviceorientation', handleDeviceOrientation);
    };
  }, [prefersReducedMotion]);

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (prefersReducedMotion) {
      return;
    }

    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const normalizedX = (event.clientX - rect.left) / rect.width - 0.5;
    const normalizedY = (event.clientY - rect.top) / rect.height - 0.5;

    setTilt({
      rotateX: clamp(-normalizedY * 9, -4.5, 4.5),
      rotateY: clamp(normalizedX * 10, -5, 5),
    });
  }

  function handlePointerLeave() {
    setTilt(INITIAL_TILT);
  }

  return (
    <section
      aria-label="البطاقة الافتراضية"
      className="w-full flex flex-col items-center"
    >
      <AlinmaGoldBrandHeader className="w-full mb-4 px-1" />

      <div
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
        className="w-full flex justify-center spatial-scene-stage"
      >
        {!imageFailed ? (
          <motion.div
            animate={
              prefersReducedMotion
                ? INITIAL_TILT
                : {
                    rotateX: tilt.rotateX,
                    rotateY: tilt.rotateY,
                  }
            }
            transition={{
              type: 'spring',
              stiffness: 130,
              damping: 20,
              mass: 0.9,
            }}
            className="relative w-full"
          >
            <div
              className={`relative w-full ${
                prefersReducedMotion ? '' : 'spatial-card-float'
              }`}
            >
              <img
                src={VIRTUAL_CARD_IMAGE_SRC}
                alt={VIRTUAL_CARD_IMAGE_ALT}
                width={3538}
                height={2259}
                referrerPolicy="no-referrer"
                loading="eager"
                decoding="sync"
                fetchPriority="high"
                onError={() => setImageFailed(true)}
                className="block w-full h-auto object-contain select-none drop-shadow-[0_24px_38px_rgba(14,0,16,0.88)]"
              />

              {!prefersReducedMotion && (
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden spatial-card-sheen-mask"
                >
                  <div className="absolute -inset-6 bg-[linear-gradient(115deg,transparent_28%,rgba(229,196,120,0.16)_46%,rgba(255,255,255,0.12)_50%,rgba(229,196,120,0.12)_54%,transparent_72%)] spatial-sheen-drift" />
                </div>
              )}
            </div>
          </motion.div>
        ) : (
          <div
            role="img"
            aria-label={VIRTUAL_CARD_IMAGE_ALT}
            className="w-full aspect-[1.586/1] rounded-2xl bg-gradient-to-br from-[#2B042E] via-[#1E0020] to-[#140016] ring-1 ring-[#D9AD50]/35 p-6 flex flex-col justify-between shadow-[0_24px_56px_-14px_rgba(14,0,16,0.9)]"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold text-[#D9AD50]">
                بطاقة مدى الإنماء الذهبية
              </span>
              <CreditCard className="w-6 h-6 text-[#D9AD50]" aria-hidden="true" />
            </div>
            <p className="text-xs text-[#CFC9DC]">
              {VIRTUAL_CARD_DEMO_NOTICE}
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
