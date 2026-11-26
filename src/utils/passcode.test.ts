import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPasscode } from './passcode';

test('verifyPasscode accepts the configured passcode basam-qh13', () => {
  assert.equal(verifyPasscode('basam-qh13'), true);
  assert.equal(verifyPasscode('  basam-qh13  '), true);
});

test('verifyPasscode rejects incorrect or empty passcodes', () => {
  assert.equal(verifyPasscode(''), false);
  assert.equal(verifyPasscode('BASAM-QH13'), false);
  assert.equal(verifyPasscode('c6-qo'), false);
  assert.equal(verifyPasscode('bassam-qh13'), false);
  assert.equal(verifyPasscode('1234567890'), false);
});
