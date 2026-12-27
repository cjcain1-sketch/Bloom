import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  LEGACY_MEDICAL_KEY,
  MEDICAL_PROFILE_STORAGE_KEY,
  emptyMedicalProfile,
  filledMedicalRows,
  moveLegacyMedicalProfile,
  type KeyValueStore,
} from '../src/lib/medical';

/** A fake store that can be made to fail or to forget what it is given. */
function fakeStore(initial: Record<string, string> = {}, mode: 'ok' | 'forgets' | 'write-fails' | 'read-fails' = 'ok') {
  const data = new Map(Object.entries(initial));
  const store: KeyValueStore & { data: Map<string, string> } = {
    data,
    async getItem(key) {
      if (mode === 'read-fails') throw new Error('read failed');
      return data.get(key) ?? null;
    },
    async setItem(key, value) {
      if (mode === 'write-fails') throw new Error('write failed');
      if (mode !== 'forgets') data.set(key, value);
    },
    async removeItem(key) {
      data.delete(key);
    },
  };
  return store;
}

const profile = { ...emptyMedicalProfile, fullName: 'Rose Martin', allergies: 'Penicillin' };
const profileText = JSON.stringify(profile);

describe('secure storage key', () => {
  it('only uses characters that secure storage allows', () => {
    assert.match(MEDICAL_PROFILE_STORAGE_KEY, /^[A-Za-z0-9._-]+$/);
  });
});

describe('moveLegacyMedicalProfile', () => {
  it('does nothing when there is no old copy', async () => {
    const result = await moveLegacyMedicalProfile(fakeStore(), fakeStore());
    assert.equal(result, 'nothing-to-do');
  });

  it('moves the old copy into secure storage and then deletes it', async () => {
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: profileText });
    const secure = fakeStore();
    assert.equal(await moveLegacyMedicalProfile(legacy, secure), 'moved');
    assert.equal(secure.data.get(MEDICAL_PROFILE_STORAGE_KEY), profileText);
    assert.equal(legacy.data.has(LEGACY_MEDICAL_KEY), false);
  });

  it('keeps only the known fields when moving', async () => {
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: JSON.stringify({ ...profile, extra: 'x' }) });
    const secure = fakeStore();
    await moveLegacyMedicalProfile(legacy, secure);
    assert.equal(secure.data.get(MEDICAL_PROFILE_STORAGE_KEY), profileText);
  });

  it('never deletes the old copy if secure storage fails to save', async () => {
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: profileText });
    await assert.rejects(moveLegacyMedicalProfile(legacy, fakeStore({}, 'write-fails')));
    assert.equal(legacy.data.get(LEGACY_MEDICAL_KEY), profileText);
  });

  it('never deletes the old copy if secure storage silently forgets it', async () => {
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: profileText });
    await assert.rejects(moveLegacyMedicalProfile(legacy, fakeStore({}, 'forgets')));
    assert.equal(legacy.data.get(LEGACY_MEDICAL_KEY), profileText);
  });

  it('never deletes the old copy if secure storage cannot be read', async () => {
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: profileText });
    await assert.rejects(moveLegacyMedicalProfile(legacy, fakeStore({}, 'read-fails')));
    assert.equal(legacy.data.get(LEGACY_MEDICAL_KEY), profileText);
  });

  it('keeps the newer secure copy and only removes the old copy', async () => {
    const newer = JSON.stringify({ ...profile, fullName: 'Rose M. Martin' });
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: profileText });
    const secure = fakeStore({ [MEDICAL_PROFILE_STORAGE_KEY]: newer });
    assert.equal(await moveLegacyMedicalProfile(legacy, secure), 'removed-old-copy');
    assert.equal(secure.data.get(MEDICAL_PROFILE_STORAGE_KEY), newer);
    assert.equal(legacy.data.has(LEGACY_MEDICAL_KEY), false);
  });

  it('leaves a damaged old copy alone instead of guessing', async () => {
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: '{not json' });
    const secure = fakeStore();
    assert.equal(await moveLegacyMedicalProfile(legacy, secure), 'nothing-to-do');
    assert.equal(legacy.data.get(LEGACY_MEDICAL_KEY), '{not json');
    assert.equal(secure.data.size, 0);
  });

  it('replaces a damaged secure copy with the good old one', async () => {
    const legacy = fakeStore({ [LEGACY_MEDICAL_KEY]: profileText });
    const secure = fakeStore({ [MEDICAL_PROFILE_STORAGE_KEY]: 'garbage' });
    assert.equal(await moveLegacyMedicalProfile(legacy, secure), 'moved');
    assert.equal(secure.data.get(MEDICAL_PROFILE_STORAGE_KEY), profileText);
  });
});

describe('filledMedicalRows', () => {
  it('lists only the details that were filled in, in a fixed order, trimmed', () => {
    const rows = filledMedicalRows({ ...emptyMedicalProfile, allergies: '  Peanuts ', fullName: 'Rose' });
    assert.deepEqual(rows.map((r) => [r.label, r.value]), [
      ['Name', 'Rose'],
      ['Allergies', 'Peanuts'],
    ]);
  });

  it('is empty for an empty profile', () => {
    assert.deepEqual(filledMedicalRows(emptyMedicalProfile), []);
  });
});
