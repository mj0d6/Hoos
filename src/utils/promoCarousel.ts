export interface PromoBannerItem {
  id: string;
  src: string;
  alt: string;
}

export const PROMO_AUTOPLAY_INTERVAL_MS = 3000;
export const PROMO_TRANSITION_DURATION_MS = 720;
export const PROMO_SWIPE_THRESHOLD_PX = 36;
export const PROMO_FLICK_MIN_PX = 18;
export const PROMO_FLICK_VELOCITY_PX_PER_MS = 0.28;

export const PROMO_BANNER_ITEMS: readonly PromoBannerItem[] = [
  {
    id: 'namaa-savings',
    src: '/assets/aistudio/FA3E7A4B-ECE6-45E9-BE26-4158F4B537A1_297722d9.png',
    alt: 'منتج نماء لتنمية مدخراتك',
  },
  {
    id: 'protection-savings',
    src: '/assets/aistudio/8A51FC35-457B-46B3-B0E8-DCBC24ECBA6B_90748870.png',
    alt: 'برامج الحماية والادخار',
  },
  {
    id: 'ezz-microfinance',
    src: '/assets/aistudio/DE1F77E5-05B7-422B-ACC3-22EF790346C2_12516b46.png',
    alt: 'التمويل المصغر عز من الإنماء',
  },
  {
    id: 'iphone-duo',
    src: '/assets/aistudio/D6B29207-A994-4C72-8401-6168F204F65E_f4e386d1.png',
    alt: 'iPhone Duo من متجر الإنماء',
  },
  {
    id: 'alfursan-platinum',
    src: '/assets/aistudio/92A0C185-5017-4ABB-A872-B21BAF86247F_015f0123.png',
    alt: 'بطاقة الفرسان البلاتينية',
  },
  {
    id: 'traveler-card',
    src: '/assets/aistudio/35E28AFF-D818-4C8C-A871-130092872A8B_c5a92832.png',
    alt: 'بطاقة المسافر من مصرف الإنماء',
  },
] as const;

export function buildInfiniteCarouselSlides(
  items: readonly PromoBannerItem[]
): PromoBannerItem[] {
  if (items.length <= 1) {
    return [...items];
  }
  const first = items[0];
  const last = items[items.length - 1];
  return [last, ...items, first];
}

export function normalizeVirtualIndex(
  virtualIndex: number,
  itemCount: number
): number {
  if (itemCount <= 1) return 0;
  if (virtualIndex <= 0) return itemCount;
  if (virtualIndex >= itemCount + 1) return 1;
  return virtualIndex;
}

export function clampVirtualIndex(
  virtualIndex: number,
  itemCount: number
): number {
  if (itemCount <= 1) return 0;
  return Math.min(itemCount + 1, Math.max(0, virtualIndex));
}

export function resolveSwipeDirection(
  deltaX: number,
  thresholdPx: number = PROMO_SWIPE_THRESHOLD_PX,
  durationMs?: number
): 'next' | 'prev' | 'stay' {
  const velocity =
    durationMs && durationMs > 0 ? Math.abs(deltaX) / durationMs : 0;
  const isFastFlick =
    Math.abs(deltaX) >= PROMO_FLICK_MIN_PX &&
    velocity >= PROMO_FLICK_VELOCITY_PX_PER_MS;

  if (deltaX <= -thresholdPx || (isFastFlick && deltaX < 0)) {
    return 'next';
  }
  if (deltaX >= thresholdPx || (isFastFlick && deltaX > 0)) {
    return 'prev';
  }
  return 'stay';
}
