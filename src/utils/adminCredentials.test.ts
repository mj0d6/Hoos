import test from 'node:test';
import assert from 'node:assert/strict';
import { verifyAdminGateCredentials } from './adminCredentials';

test('verifyAdminGateCredentials accepts valid admin credentials', async () => {
  assert.equal(await verifyAdminGateCredentials('admin77', '77'), true);
  assert.equal(await verifyAdminGateCredentials(' admin77 ', ' 77 '), true);
});

test('verifyAdminGateCredentials rejects invalid or empty credentials', async () => {
  assert.equal(await verifyAdminGateCredentials('', ''), false);
  assert.equal(await verifyAdminGateCredentials('admin77', ''), false);
  assert.equal(await verifyAdminGateCredentials('admin77', '78'), false);
  assert.equal(await verifyAdminGateCredentials('admin', '77'), false);
  assert.equal(await verifyAdminGateCredentials('ADMIN77', '77'), false);
});
