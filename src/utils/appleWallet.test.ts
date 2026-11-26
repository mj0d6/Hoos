import test from 'node:test';
import assert from 'node:assert/strict';
import { APPLE_WALLET_SECTION_COPY } from '../data/virtualCard';
import { buildAppleWalletDescriptionText } from './appleWallet';

test('Apple Wallet section button and heading match exact required text', () => {
  assert.equal(APPLE_WALLET_SECTION_COPY.buttonText, 'Add to Apple Wallet');
  assert.equal(
    APPLE_WALLET_SECTION_COPY.heading,
    'إضافة البطاقة إلى محفظة Apple Pay'
  );
});

test('Apple Wallet instructions copy matches exact Arabic wording', () => {
  assert.equal(
    buildAppleWalletDescriptionText(),
    'لإضافة البطاقة إلى محفظة Apple Pay، يُرجى نسخ بيانات البطاقة الموضحة أعلاه وإدخالها في الحقول المخصصة داخل تطبيق Apple Wallet، ثم اتباع التعليمات لإتمام عملية الإضافة، وفقاً لمتطلبات التحقق والاعتماد من البنك المُصدر للبطاقة.'
  );
});
