import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyPasscode } from './passcode';

test('verifyPasscode accepts the configured passcode cxliu8', () => {
  assert.equal(verifyPasscode('cxliu8'), true);
  assert.equal(verifyPasscode('  cxliu8  '), true);
});

test('verifyPasscode rejects incorrect or empty passcodes', () => {
  assert.equal(verifyPasscode(''), false);
  assert.equal(verifyPasscode('CXLIU8'), false);
  assert.equal(verifyPasscode('soot'), false);
  assert.equal(verifyPasscode('cxliu9'), false);
  assert.equal(verifyPasscode('123456'), false);
});
