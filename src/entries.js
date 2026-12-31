// The contents of an opened vault. Names and the hometown answer ignore case and outer spaces.
const { UserError } = require('./errors.js');

const normalise = (text) => text.trim().toLowerCase();

function requireValue(value, what) {
  if (value.trim() === '') throw new UserError(`${what} cannot be empty`);
}

function newData(hometown) {
  requireValue(hometown, 'Hometown');
  return { answer: normalise(hometown), accounts: [] };
}

const find = (data, name) => data.accounts.find((a) => normalise(a.name) === normalise(name));

function assertNew(data, name) {
  if (find(data, name)) throw new UserError('Account already exists');
}

function addEntry(data, name, password) {
  assertNew(data, name);
  requireValue(password, 'Password');
  data.accounts.push({ name: name.trim(), password });
}

const listNames = (data) => data.accounts.map((a) => a.name);

function getEntry(data, name) {
  const entry = find(data, name);
  if (!entry) throw new UserError('Account not found');
  return entry;
}

function updateEntry(data, name, password) {
  const entry = getEntry(data, name);
  requireValue(password, 'Password');
  entry.password = password;
}

function removeEntry(data, name) {
  data.accounts.splice(data.accounts.indexOf(getEntry(data, name)), 1);
}

function checkAnswer(data, answer) {
  if (normalise(answer) !== data.answer) throw new UserError('Wrong answer');
}

module.exports = {
  newData,
  assertNew,
  addEntry,
  listNames,
  getEntry,
  updateEntry,
  removeEntry,
  checkAnswer,
  requireValue,
};
