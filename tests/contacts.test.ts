import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

import {
  emergencyContacts,
  isSafePhotoName,
  mergeLegacyContacts,
  parseContacts,
  parseLegacyContacts,
  type Contact,
} from '../src/lib/contacts';

const person = (over: Partial<Contact>): Contact => ({
  id: 'x',
  name: 'Sam',
  relationship: '',
  phoneNumber: '416-555-1111',
  emergency: false,
  ...over,
});

describe('isSafePhotoName', () => {
  it('accepts plain file names', () => {
    assert.equal(isSafePhotoName('abc123-x_y.jpg'), true);
    assert.equal(isSafePhotoName('ABC.PNG'), true);
  });

  it('rejects anything that could point outside the photo folder', () => {
    for (const bad of ['../secret.jpg', 'a/b.jpg', '/etc/passwd', 'file:///x.jpg', 'x.jpg/..', 'a.gif', '', '.jpg', 42, null, undefined]) {
      assert.equal(isSafePhotoName(bad), false, String(bad));
    }
  });
});

describe('parseContacts', () => {
  it('upgrades contacts saved before photos and emergency flags existed', () => {
    const [c] = parseContacts([{ id: 'a', name: 'Ann', relationship: 'Sister', phoneNumber: '1' }])!;
    assert.equal(c.emergency, false);
    assert.equal(c.photo, undefined);
    assert.equal('photo' in c, false);
  });

  it('keeps a good photo name and flag, and drops an unsafe photo name', () => {
    const [good, bad] = parseContacts([
      { id: 'a', name: 'Ann', phoneNumber: '1', photo: 'p1.jpg', emergency: true },
      { id: 'b', name: 'Bob', phoneNumber: '2', photo: '../../x.jpg', emergency: 'yes' },
    ])!;
    assert.equal(good.photo, 'p1.jpg');
    assert.equal(good.emergency, true);
    assert.equal(bad.photo, undefined);
    assert.equal(bad.emergency, false);
  });

  it('ignores contacts without a name and anything that is not a list', () => {
    assert.deepEqual(parseContacts([{ id: 'a', name: '  ' }, 5, null]), []);
    assert.equal(parseContacts({}), undefined);
  });
});

describe('emergencyContacts', () => {
  it('returns only flagged people, sorted by name', () => {
    const list = [
      person({ id: '1', name: 'Zoe', emergency: true }),
      person({ id: '2', name: 'Bill' }),
      person({ id: '3', name: 'Amy', emergency: true }),
    ];
    assert.deepEqual(emergencyContacts(list).map((c) => c.name), ['Amy', 'Zoe']);
  });

  it('does not change the original list order', () => {
    const list = [person({ id: '1', name: 'Zoe', emergency: true }), person({ id: '2', name: 'Amy', emergency: true })];
    emergencyContacts(list);
    assert.deepEqual(list.map((c) => c.name), ['Zoe', 'Amy']);
  });
});

describe('old Family and Emergency lists', () => {
  const family = parseLegacyContacts(
    [
      { id: 'f1', name: 'Ann', relationship: 'Sister', phoneNumber: '(416) 555-2222' },
      { id: 'f2', name: 'Sample', phoneNumber: '555-0101' },
    ],
    'name',
    false,
  );
  const emergency = parseLegacyContacts(
    [
      { id: 'e1', fullName: 'Ann Smith', relationship: 'Sister', phoneNumber: '416 555 2222' },
      { id: 'e2', fullName: 'Dr Lee', phoneNumber: '416-555-3333' },
    ],
    'fullName',
    true,
  );

  it('drops the made-up sample contacts and reads the old name field', () => {
    assert.deepEqual(family.map((c) => c.name), ['Ann']);
    assert.deepEqual(emergency.map((c) => c.name), ['Ann Smith', 'Dr Lee']);
  });

  it('marks people from the old Emergency list as emergency contacts', () => {
    assert.equal(family[0].emergency, false);
    assert.equal(emergency.every((c) => c.emergency), true);
  });

  it('merges duplicates by phone number, and a person on both lists stays an emergency contact', () => {
    const merged = mergeLegacyContacts(family, emergency);
    assert.equal(merged.length, 2);
    const ann = merged.find((c) => c.name === 'Ann')!;
    assert.equal(ann.emergency, true);
    assert.equal(merged.find((c) => c.name === 'Dr Lee')!.emergency, true);
  });

  it('copes with damaged data', () => {
    assert.deepEqual(parseLegacyContacts('nope', 'name', false), []);
    assert.deepEqual(mergeLegacyContacts([], []), []);
  });
});
