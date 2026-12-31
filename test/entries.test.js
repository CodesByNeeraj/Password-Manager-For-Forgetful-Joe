const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  newData,
  addEntry,
  listNames,
  getEntry,
  updateEntry,
  removeEntry,
  checkAnswer,
} = require('../src/entries.js');

test('the hometown answer ignores case and outer spaces', () => {
  const data = newData('Ipoh');
  checkAnswer(data, ' ipoh ');
  assert.throws(() => checkAnswer(data, 'Penang'), /Wrong answer/);
});

test('an account is found, updated and removed by any spelling of its name', () => {
  const data = newData('Ipoh');
  addEntry(data, 'Google', 'first');
  updateEntry(data, ' google ', 'second');
  assert.equal(getEntry(data, 'GOOGLE').password, 'second');
  removeEntry(data, 'google');
  assert.deepEqual(listNames(data), []);
});

test('a blank replacement is refused', () => {
  const data = newData('Ipoh');
  addEntry(data, 'google', 'first');
  assert.throws(() => updateEntry(data, 'google', ' '), /Password cannot be empty/);
  assert.equal(getEntry(data, 'google').password, 'first');
});

test('an unknown account is reported', () => {
  assert.throws(() => getEntry(newData('Ipoh'), 'twitter'), /Account not found/);
});

test('added accounts are listed by name', () => {
  const data = newData('Ipoh');
  addEntry(data, ' Google ', 's3cret!');
  addEntry(data, 'facebook', 'pa55word');
  assert.deepEqual(listNames(data), ['Google', 'facebook']);
});

test('an account that differs only in case or spaces already exists', () => {
  const data = newData('Ipoh');
  addEntry(data, 'google', 's3cret!');
  assert.throws(() => addEntry(data, ' GOOGLE ', 'x'), /Account already exists/);
});

test('a blank password is refused', () => {
  const data = newData('Ipoh');
  assert.throws(() => addEntry(data, 'google', '  '), /Password cannot be empty/);
  assert.deepEqual(listNames(data), []);
});

test('a blank hometown is refused', () => {
  assert.throws(() => newData(' '), /Hometown cannot be empty/);
});
