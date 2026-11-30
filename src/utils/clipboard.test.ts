import test from 'node:test';
import assert from 'node:assert/strict';
import { VIRTUAL_CARD_FIELDS } from '../data/virtualCard';
import {
  copyTextWithFallback,
  formatCopiedBannerText,
  getCopyValueById,
} from './clipboard';

test('virtual card static fields match exact required values', () => {
  const byId = Object.fromEntries(
    VIRTUAL_CARD_FIELDS.map((field) => [field.id, field])
  );

  assert.equal(byId.holderName.displayValue, 'Osama');
  assert.equal(byId.cardNumber.displayValue, '4286 7120 2708 1246');
  assert.equal(byId.expiryDate.displayValue, '10/32');
  assert.equal(byId.cvv.displayValue, '466');
});

test('getCopyValueById returns clean copyable values for each field', () => {
  assert.equal(
    getCopyValueById(VIRTUAL_CARD_FIELDS, 'holderName'),
    'Osama'
  );
  assert.equal(
    getCopyValueById(VIRTUAL_CARD_FIELDS, 'cardNumber'),
    '4286712027081246'
  );
  assert.equal(getCopyValueById(VIRTUAL_CARD_FIELDS, 'expiryDate'), '10/32');
  assert.equal(getCopyValueById(VIRTUAL_CARD_FIELDS, 'cvv'), '466');
});

test('formatCopiedBannerText includes Arabic confirmation phrase', () => {
  assert.equal(
    formatCopiedBannerText('رقم البطاقة'),
    'تم النسخ بنجاح · رقم البطاقة'
  );
});

test('copyTextWithFallback succeeds with Clipboard API when available', async () => {
  let captured = '';
  const outcome = await copyTextWithFallback('4286712012175201', {
    writeText: async (text) => {
      captured = text;
    },
    fallbackCopy: () => false,
  });

  assert.equal(outcome.ok, true);
  assert.equal(outcome.method, 'clipboard-api');
  assert.equal(captured, '4286712012175201');
});

test('copyTextWithFallback falls back to execCommand when Clipboard API rejects', async () => {
  let fallbackCaptured = '';
  const outcome = await copyTextWithFallback('377', {
    writeText: async () => {
      throw new Error('Clipboard permission denied');
    },
    fallbackCopy: (text) => {
      fallbackCaptured = text;
      return true;
    },
  });

  assert.equal(outcome.ok, true);
  assert.equal(outcome.method, 'exec-command');
  assert.equal(fallbackCaptured, '377');
});

test('copyTextWithFallback returns failed outcome gracefully when all copy methods fail', async () => {
  const outcome = await copyTextWithFallback('12/30', {
    writeText: async () => {
      throw new Error('Blocked');
    },
    fallbackCopy: () => false,
  });

  assert.equal(outcome.ok, false);
  assert.equal(outcome.method, 'failed');
  assert.equal(outcome.errorReason, 'unavailable');
});

test('copyTextWithFallback rejects empty input cleanly', async () => {
  const outcome = await copyTextWithFallback('');
  assert.equal(outcome.ok, false);
  assert.equal(outcome.errorReason, 'empty-value');
});
