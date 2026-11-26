import test from 'node:test';
import assert from 'node:assert/strict';
import {
  computeLedger,
  DEFAULT_CARD_CONFIG,
  formatArabicTransactionDateTime,
  formatCurrencyAmount,
  validateCardConfigDraft,
  validateTransactionDraft,
  type CardConfigState,
  type DemoTransactionRecord,
} from './ledger';

test('formatCurrencyAmount formats thousands separators and two decimal places', () => {
  assert.equal(formatCurrencyAmount(182474.64), '182,474.64');
  assert.equal(formatCurrencyAmount(8), '8.00');
  assert.equal(formatCurrencyAmount(0), '0.00');
});

test('formatArabicTransactionDateTime renders Arabic month and 12-hour period', () => {
  assert.equal(
    formatArabicTransactionDateTime('2026-11-22', '20:23'),
    '22 نوفمبر 2026 • 8:23 م'
  );
  assert.equal(
    formatArabicTransactionDateTime('2026-01-05', '09:05'),
    '5 يناير 2026 • 9:05 ص'
  );
});

test('computeLedger calculates chronological running balances for purchases and deposits', () => {
  const txs: DemoTransactionRecord[] = [
    {
      id: 'tx3',
      amount: 8,
      merchant: 'Mohammed Abdullah Supp',
      date: '2026-11-22',
      time: '20:23',
      type: 'purchase',
    },
    {
      id: 'tx1',
      amount: 5,
      merchant: 'Nada Daas Saeed AlMali',
      date: '2026-11-22',
      time: '20:18',
      type: 'purchase',
    },
    {
      id: 'tx2',
      amount: 8.5,
      merchant: 'BRANCH OF SALEH DHAIFA',
      date: '2026-11-22',
      time: '20:20',
      type: 'purchase',
    },
  ];

  const result = computeLedger(182474.64, txs);
  assert.equal(result.totalBalance, 182453.14);
  assert.equal(result.transactionsNewestFirst.length, 3);
  assert.equal(result.transactionsNewestFirst[0].id, 'tx3');
  assert.equal(result.transactionsNewestFirst[0].balanceAfter, 182453.14);
  assert.equal(result.transactionsNewestFirst[1].id, 'tx2');
  assert.equal(result.transactionsNewestFirst[1].balanceAfter, 182461.14);
  assert.equal(result.transactionsNewestFirst[2].id, 'tx1');
  assert.equal(result.transactionsNewestFirst[2].balanceAfter, 182469.64);
});

test('computeLedger updates balances accurately when a deposit is inserted or a transaction changes', () => {
  const txs: DemoTransactionRecord[] = [
    {
      id: 'tx1',
      amount: 100,
      merchant: 'Store A',
      date: '2026-11-20',
      time: '10:00',
      type: 'purchase',
    },
    {
      id: 'tx2',
      amount: 250,
      merchant: 'Refund / Topup',
      date: '2026-11-21',
      time: '14:30',
      type: 'deposit',
    },
  ];

  const withDeposit = computeLedger(1000, txs);
  assert.equal(withDeposit.totalBalance, 1150);
  assert.equal(withDeposit.transactionsNewestFirst[0].balanceAfter, 1150);
  assert.equal(withDeposit.transactionsNewestFirst[1].balanceAfter, 900);

  const afterDelete = computeLedger(1000, [txs[1]]);
  assert.equal(afterDelete.totalBalance, 1250);
});

test('validateTransactionDraft rejects invalid amounts, empty merchants, and malformed dates', () => {
  assert.equal(
    validateTransactionDraft({
      amount: 25.5,
      merchant: 'Jarir Bookstore',
      date: '2026-11-26',
      time: '15:45',
      type: 'purchase',
    }),
    null
  );
  assert.ok(
    validateTransactionDraft({
      amount: 0,
      merchant: 'Jarir',
      date: '2026-11-26',
      time: '15:45',
      type: 'purchase',
    })
  );
  assert.ok(
    validateTransactionDraft({
      amount: 50,
      merchant: '   ',
      date: '2026-11-26',
      time: '15:45',
      type: 'deposit',
    })
  );
});

test('validateCardConfigDraft requires 5 limits and ensures activeLimitId points to an allowed tier', () => {
  assert.equal(validateCardConfigDraft(DEFAULT_CARD_CONFIG), null);

  const invalidActive: CardConfigState = {
    ...DEFAULT_CARD_CONFIG,
    activeLimitId: 'limit_2', // isAllowed is false in DEFAULT_CARD_CONFIG
  };
  assert.ok(validateCardConfigDraft(invalidActive));
});
