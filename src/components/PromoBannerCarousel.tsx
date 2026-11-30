import {
  useEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type TransitionEvent,
} from 'react';
import { useReducedMotion } from 'motion/react';
import {
  buildInfiniteCarouselSlides,
  clampVirtualIndex,
  normalizeVirtualIndex,
  PROMO_AUTOPLAY_INTERVAL_MS,
  PROMO_BANNER_ITEMS,
  PROMO_SWIPE_THRESHOLD_PX,
  PROMO_TRANSITION_DURATION_MS,
  resolveSwipeDirection,
} from '../utils/promoCarousel';

const SWIPE_EASING = 'cubic-bezier(0.32, 0.72, 0, 1)';

export function PromoBannerCarousel() {
  const items = PROMO_BANNER_ITEMS;
  const itemCount = items.length;
  const slides = useMemo(() => buildInfiniteCarouselSlides(items), [items]);
  const prefersReducedMotion = useReducedMotion();

  const [virtualIndex, setVirtualIndex] = useState(itemCount > 1 ? 1 : 0);
  const [isTransitionEnabled, setIsTransitionEnabled] = useState(true);
  const [dragOffsetPx, setDragOffsetPx] = useState(0);
  const [isDragging, setIsDragging] = useState(false);

  const activePointerIdRef = useRef<number | null>(null);
  const pointerStartXRef = useRef(0);
  const pointerStartYRef = useRef(0);
  const pointerStartTimeRef = useRef(0);
  const dragOffsetRef = useRef(0);
  const isHorizontalDragLockedRef = useRef<boolean | null>(null);

  // Preload and decode all promo banner images upfront for seamless looping
  useEffect(() => {
    const preloaded = items.map((item) => {
      const img = new Image();
      img.decoding = 'async';
      img.src = item.src;
      if (typeof img.decode === 'function') {
        img.decode().catch(() => {});
      }
      return img;
    });

    return () => {
      preloaded.length = 0;
    };
  }, [items]);

  // Automatic horizontal slide-swipe advancement every 3 seconds when not dragging
  useEffect(() => {
    if (itemCount <= 1 || isDragging) {
      return;
    }

    const timerId = window.setInterval(() => {
      setIsTransitionEnabled(!prefersReducedMotion);
      setVirtualIndex((prev) => clampVirtualIndex(prev + 1, itemCount));
    }, PROMO_AUTOPLAY_INTERVAL_MS);

    return () => window.clearInterval(timerId);
  }, [isDragging, itemCount, prefersReducedMotion]);

  // Re-arm CSS transition after one committed paint following a boundary wrap snap
  useEffect(() => {
    if (isTransitionEnabled || isDragging || prefersReducedMotion) return;
    let raf2 = 0;
    const raf1 = window.requestAnimationFrame(() => {
      raf2 = window.requestAnimationFrame(() => {
        setIsTransitionEnabled(true);
      });
    });
    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
    };
  }, [isTransitionEnabled, isDragging, prefersReducedMotion]);

  // Fallback snap if transitionEnd is skipped (e.g. reduced motion or background tab)
  useEffect(() => {
    if (itemCount <= 1) return;
    if (virtualIndex !== 0 && virtualIndex !== itemCount + 1) return;

    const delay = prefersReducedMotion ? 20 : PROMO_TRANSITION_DURATION_MS + 80;
    const timeoutId = window.setTimeout(() => {
      setIsTransitionEnabled(false);
      setVirtualIndex((prev) => normalizeVirtualIndex(prev, itemCount));
    }, delay);

    return () => window.clearTimeout(timeoutId);
  }, [itemCount, prefersReducedMotion, virtualIndex]);

  function handleTrackTransitionEnd(event: TransitionEvent<HTMLDivElement>) {
    if (event.target !== event.currentTarget || itemCount <= 1) return;
    if (virtualIndex === 0 || virtualIndex === itemCount + 1) {
      setIsTransitionEnabled(false);
      setVirtualIndex((prev) => normalizeVirtualIndex(prev, itemCount));
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    if (itemCount <= 1 || event.button > 0) return;

    if (virtualIndex === 0 || virtualIndex === itemCount + 1) {
      setIsTransitionEnabled(false);
      setVirtualIndex((prev) => normalizeVirtualIndex(prev, itemCount));
    }

    activePointerIdRef.current = event.pointerId;
    pointerStartXRef.current = event.clientX;
    pointerStartYRef.current = event.clientY;
    pointerStartTimeRef.current = performance.now();
    dragOffsetRef.current = 0;
    isHorizontalDragLockedRef.current = null;
    setDragOffsetPx(0);
    setIsDragging(true);
    setIsTransitionEnabled(false);
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    if (activePointerIdRef.current !== event.pointerId) return;

    const deltaX = event.clientX - pointerStartXRef.current;
    const deltaY = event.clientY - pointerStartYRef.current;

    if (isHorizontalDragLockedRef.current === null) {
      if (Math.abs(deltaX) < 5 && Math.abs(deltaY) < 5) {
        return;
      }
      isHorizontalDragLockedRef.current = Math.abs(deltaX) >= Math.abs(deltaY);
      if (isHorizontalDragLockedRef.current) {
        try {
          event.currentTarget.setPointerCapture(event.pointerId);
        } catch {
          // Ignore pointer capture rejection
        }
      } else {
        activePointerIdRef.current = null;
        setIsDragging(false);
        setIsTransitionEnabled(!prefersReducedMotion);
        return;
      }
    }

    if (isHorizontalDragLockedRef.current) {
      dragOffsetRef.current = deltaX;
      setDragOffsetPx(deltaX);
    }
  }

  function finishDrag(event: PointerEvent<HTMLDivElement>) {
    if (activePointerIdRef.current !== event.pointerId) return;

    if (isHorizontalDragLockedRef.current) {
      try {
        if (event.currentTarget.hasPointerCapture(event.pointerId)) {
          event.currentTarget.releasePointerCapture(event.pointerId);
        }
      } catch {
        // Ignore release errors
      }
    }

    const finalDeltaX = dragOffsetRef.current;
    const elapsedMs = performance.now() - pointerStartTimeRef.current;
    const direction = resolveSwipeDirection(
      finalDeltaX,
      PROMO_SWIPE_THRESHOLD_PX,
      elapsedMs
    );

    activePointerIdRef.current = null;
    isHorizontalDragLockedRef.current = null;
    dragOffsetRef.current = 0;
    setDragOffsetPx(0);
    setIsDragging(false);
    setIsTransitionEnabled(!prefersReducedMotion);

    if (direction === 'next') {
      setVirtualIndex((prev) => clampVirtualIndex(prev + 1, itemCount));
    } else if (direction === 'prev') {
      setVirtualIndex((prev) => clampVirtualIndex(prev - 1, itemCount));
    }
  }

  const activeRealIndex =
    itemCount <= 1 ? 0 : normalizeVirtualIndex(virtualIndex, itemCount) - 1;

  return (
    <section
      aria-label="العروض والمنتجات الترويجية"
      aria-roledescription="carousel"
      data-testid="promo-banner-carousel"
      data-active-index={activeRealIndex}
      className="w-full overflow-hidden select-none"
    >
      <div
        dir="ltr"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={finishDrag}
        onPointerCancel={finishDrag}
        className="w-full overflow-hidden touch-pan-y cursor-grab active:cursor-grabbing"
      >
        <div
          onTransitionEnd={handleTrackTransitionEnd}
          style={{
            transform: `translate3d(calc(-${virtualIndex * 100}% + ${dragOffsetPx}px), 0, 0)`,
            transition: isTransitionEnabled
              ? `transform ${PROMO_TRANSITION_DURATION_MS}ms ${SWIPE_EASING}`
              : 'none',
          }}
          className="flex w-full will-change-transform"
        >
          {slides.map((slide, slotIndex) => {
            const isClone =
              itemCount > 1 && (slotIndex === 0 || slotIndex === slides.length - 1);
            const isActiveSlot = slotIndex === virtualIndex;
            const slideScale = isDragging
              ? isActiveSlot
                ? 0.99
                : 0.96
              : isActiveSlot
                ? 1
                : 0.95;

            return (
              <div
                key={`${slide.id}-${slotIndex}`}
                aria-hidden={isClone ? true : undefined}
                style={{
                  transform: `scale(${slideScale})`,
                  opacity: isDragging || isActiveSlot ? 1 : 0.85,
                  transition: isTransitionEnabled
                    ? `transform ${PROMO_TRANSITION_DURATION_MS}ms ${SWIPE_EASING}, opacity ${PROMO_TRANSITION_DURATION_MS}ms ${SWIPE_EASING}`
                    : 'none',
                }}
                className="w-full shrink-0 grow-0 basis-full aspect-[1844/853] flex items-center justify-center will-change-transform"
              >
                <img
                  src={slide.src}
                  alt={isClone ? '' : slide.alt}
                  width={1844}
                  height={853}
                  loading="eager"
                  decoding="async"
                  draggable={false}
                  className="block w-full h-full object-contain pointer-events-none select-none"
                />
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
