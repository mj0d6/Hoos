import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildInfiniteCarouselSlides,
  clampVirtualIndex,
  normalizeVirtualIndex,
  PROMO_AUTOPLAY_INTERVAL_MS,
  PROMO_BANNER_ITEMS,
  resolveSwipeDirection,
} from './promoCarousel';

test('PROMO_BANNER_ITEMS contains strictly the 6 promo PNG assets and excludes reference JPEG', () => {
  assert.equal(PROMO_BANNER_ITEMS.length, 6);
  for (const item of PROMO_BANNER_ITEMS) {
    assert.ok(item.src.endsWith('.png'));
    assert.ok(!item.src.includes('IMG_9700'));
  }
});

test('PROMO_AUTOPLAY_INTERVAL_MS is 3 seconds', () => {
  assert.equal(PROMO_AUTOPLAY_INTERVAL_MS, 3000);
});

test('buildInfiniteCarouselSlides wraps clones cleanly around real items', () => {
  const slides = buildInfiniteCarouselSlides(PROMO_BANNER_ITEMS);
  assert.equal(slides.length, 8);
  assert.equal(slides[0].id, PROMO_BANNER_ITEMS[5].id);
  assert.equal(slides[1].id, PROMO_BANNER_ITEMS[0].id);
  assert.equal(slides[6].id, PROMO_BANNER_ITEMS[5].id);
  assert.equal(slides[7].id, PROMO_BANNER_ITEMS[0].id);
});

test('normalizeVirtualIndex wraps boundary clone indices back to real indices', () => {
  assert.equal(normalizeVirtualIndex(7, 6), 1);
  assert.equal(normalizeVirtualIndex(0, 6), 6);
  assert.equal(normalizeVirtualIndex(3, 6), 3);
  assert.equal(clampVirtualIndex(99, 6), 7);
  assert.equal(clampVirtualIndex(-5, 6), 0);
});

test('resolveSwipeDirection handles right-to-left next, left-to-right prev, fast flicks, and small drags', () => {
  assert.equal(resolveSwipeDirection(-55), 'next');
  assert.equal(resolveSwipeDirection(55), 'prev');
  assert.equal(resolveSwipeDirection(-22, undefined, 50), 'next');
  assert.equal(resolveSwipeDirection(22, undefined, 50), 'prev');
  assert.equal(resolveSwipeDirection(-12), 'stay');
  assert.equal(resolveSwipeDirection(12), 'stay');
});
