import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPasscode } from './passcode';

test('verifyPasscode accepts the configured passcode tte1r', () => {
  assert.equal(verifyPasscode('tte1r'), true);
  assert.equal(verifyPasscode('  tte1r  '), true);
});

test('verifyPasscode rejects incorrect or empty passcodes', () => {
  assert.equal(verifyPasscode(''), false);
  assert.equal(verifyPasscode('TTE1R'), false);
  assert.equal(verifyPasscode('basam-qh13'), false);
  assert.equal(verifyPasscode('tte1s'), false);
  assert.equal(verifyPasscode('12345'), false);
});
