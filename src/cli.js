// The commands. Prompting and output are passed in as `io`.
const fs = require('node:fs');
const { parseArgs } = require('node:util');
const { createVault, openVault, saveVault } = require('./vault.js');
const entries = require('./entries.js');
const { UserError } = require('./errors.js');

const { newData, assertNew, addEntry, listNames, requireValue } = entries;

const USAGE = 'Usage: pm <init|add|list|view|update|delete> [account]';
const TAKES_ACCOUNT = { init: false, list: false, add: true, view: true, update: true, delete: true };
const QUESTION = "Tell me the name of your mother's hometown: ";

// The terminal's alternate screen: leaving it restores what was there, with nothing in scrollback.
const ENTER_SCREEN = '\x1b[?1049h\x1b[H';
const LEAVE_SCREEN = '\x1b[?1049l';

async function init(io) {
  if (fs.existsSync(io.vaultPath)) throw new UserError('A vault already exists');
  io.err('If you forget the master password, your passwords cannot be recovered.\n');
  const password = await io.ask('New master password: ');
  const again = await io.ask('Repeat master password: ');
  requireValue(password, 'Master password');
  if (password !== again) throw new UserError('Master passwords do not match');
  const hometown = await io.ask(QUESTION);
  createVault(io.vaultPath, password, newData(hometown));
  io.out('Vault created\n');
}

async function unlock(io) {
  if (!fs.existsSync(io.vaultPath)) throw new UserError('No vault found. Run pm init');
  const password = await io.ask('Master password: ');
  const data = openVault(io.vaultPath, password);
  // Re-reads before changing, as another command may have saved while this one waited at a prompt.
  const save = (change) => {
    const latest = openVault(io.vaultPath, password);
    change(latest);
    saveVault(io.vaultPath, password, latest);
  };
  return { data, save };
}

// Unlocks, checks the account exists, then asks the hometown question.
async function challenge(io, account) {
  const vault = await unlock(io);
  const entry = entries.getEntry(vault.data, account);
  entries.checkAnswer(vault.data, await io.ask(QUESTION));
  return { ...vault, entry };
}

async function reveal(io, password) {
  io.onInterrupt(() => io.out(LEAVE_SCREEN));
  io.out(`${ENTER_SCREEN}${password}\n`);
  try {
    await io.ask('Press Enter to hide');
  } finally {
    io.out(LEAVE_SCREEN);
    io.onInterrupt(() => {});
  }
}

const commands = {
  init,

  async view(io, account) {
    const { entry } = await challenge(io, account);
    await reveal(io, entry.password);
  },

  async update(io, account) {
    const { save, entry } = await challenge(io, account);
    const password = await io.ask('New password: ');
    save((latest) => entries.updateEntry(latest, account, password));
    io.out(`Updated ${entry.name}\n`);
  },

  async delete(io, account) {
    const { save, entry } = await challenge(io, account);
    save((latest) => entries.removeEntry(latest, account));
    io.out(`Deleted ${entry.name}\n`);
  },

  async list(io) {
    const { data } = await unlock(io);
    const names = listNames(data);
    io.out(names.length ? `${names.join('\n')}\n` : 'No accounts saved\n');
  },

  async add(io, account) {
    const { data, save } = await unlock(io);
    assertNew(data, account);
    const password = await io.ask('Password to save: ');
    save((latest) => addEntry(latest, account, password));
    io.out(`Added ${account.trim()}\n`);
  },
};

function parse(argv) {
  try {
    const [command, ...rest] = parseArgs({ args: argv, allowPositionals: true }).positionals;
    if (!Object.hasOwn(commands, command)) return null;
    const wanted = TAKES_ACCOUNT[command] ? 1 : 0;
    if (rest.length !== wanted || rest.some((word) => word.trim() === '')) return null;
    return { command, account: rest[0] };
  } catch {
    return null; // parseArgs rejects options it does not know
  }
}

async function run(argv, io) {
  const parsed = parse(argv);
  if (!parsed) {
    io.err(`${USAGE}\n`);
    return 1;
  }
  try {
    await commands[parsed.command](io, parsed.account);
    return 0;
  } catch (error) {
    if (!(error instanceof UserError)) throw error;
    io.err(`${error.message}\n`);
    return 1;
  }
}

module.exports = { run };
