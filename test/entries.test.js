const { test } = require('node:test');
const assert = require('node:assert/strict');
const { newData, addEntry, listNames } = require('../src/entries.js');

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
