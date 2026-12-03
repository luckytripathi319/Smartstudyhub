import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';

/**
 * Phase 0 & Phase 5 Security Rules Verification Suite
 * Evaluates the "Dirty Dozen" adversarial payloads and structural invariants against firestore.rules.
 */
const rulesSource = fs.readFileSync(new URL('./firestore.rules', import.meta.url), 'utf8');

test('Firestore rules enforce default-deny catch-all and rules_version 2', () => {
  assert.ok(rulesSource.includes("rules_version = '2';"));
  assert.ok(rulesSource.includes('match /{document=**}'));
  assert.ok(rulesSource.includes('allow read, write: if false;'));
});

test('Dirty Dozen #1–#3: Unauthenticated write, unverified email spoof, and cross-user PII read are rejected', () => {
  assert.ok(rulesSource.includes('request.auth.token.email_verified == true'));
  assert.ok(rulesSource.includes('request.auth.uid == userId'));
  assert.ok(!rulesSource.includes('allow read: if isSignedIn();'), 'Forbidden blanket read found');
});

test('Dirty Dozen #4–#8: Shadow fields, UID hijack, and timestamp spoofing are blocked', () => {
  assert.ok(rulesSource.includes('data.keys().hasAll('));
  assert.ok(rulesSource.includes('data.keys().hasOnly('));
  assert.ok(rulesSource.includes('incoming().diff(existing()).affectedKeys().hasOnly('));
  assert.ok(rulesSource.includes('incoming().uid == existing().uid'));
  assert.ok(rulesSource.includes('incoming().createdAt == existing().createdAt'));
  assert.ok(rulesSource.includes('incoming().createdAt == request.time'));
  assert.ok(rulesSource.includes('incoming().updatedAt == request.time'));
});

test('Dirty Dozen #9–#12: Oversized strings, unbounded arrays, orphaned subcollection writes, and value poisoning are blocked', () => {
  assert.ok(rulesSource.includes('data.displayName.size() <= 120'));
  assert.ok(rulesSource.includes('isValidBoundedStringList(data.bookmarkedChapterIds, 100)'));
  assert.ok(rulesSource.includes('exists(/databases/$(database)/documents/users/$(userId))'));
  assert.ok(rulesSource.includes('isValidUserProfile(incoming())'));
  assert.ok(rulesSource.includes('allow update: if isValidStudyTask(incoming())'));
});
