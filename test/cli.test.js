const { test, beforeEach, afterEach } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { run } = require('../src/cli.js');

let dir;
beforeEach(() => (dir = fs.mkdtempSync(path.join(os.tmpdir(), 'pm-unit-'))));
afterEach(() => fs.rmSync(dir, { recursive: true, force: true }));

// Runs one command, answering each prompt with the next of `answers`.
async function pm(argv, ...answers) {
  const result = { prompts: [], out: '', err: '' };
  result.code = await run(argv, {
    vaultPath: path.join(dir, 'vault.json'),
    ask: async (prompt) => {
      result.prompts.push(prompt);
      return answers.shift() ?? '';
    },
    out: (text) => (result.out += text),
    err: (text) => (result.err += text),
    onInterrupt: () => {},
  });
  return result;
}

const init = () => pm(['init'], 'correct-horse', 'correct-horse', 'Ipoh');

test('init, add and list, without asking the hometown after init', async () => {
  assert.equal((await init()).code, 0);
  const added = await pm(['add', 'google'], 'correct-horse', 's3cret!');
  const listed = await pm(['list'], 'correct-horse');
  assert.equal(listed.out, 'google\n');
  assert.ok(![...added.prompts, ...listed.prompts].join().includes('hometown'));
});

test('list says when nothing is saved', async () => {
  await init();
  assert.match((await pm(['list'], 'correct-horse')).out, /No accounts saved/);
});

test('mismatched confirmation creates no vault', async () => {
  const result = await pm(['init'], 'a', 'b', 'Ipoh');
  assert.equal(result.code, 1);
  assert.match(result.err, /Master passwords do not match/);
  assert.ok(!fs.existsSync(path.join(dir, 'vault.json')));
});

test('a blank master password is refused', async () => {
  assert.match((await pm(['init'], '', '', 'Ipoh')).err, /Master password cannot be empty/);
});

test('init refuses when a vault exists, before prompting', async () => {
  await init();
  const again = await init();
  assert.match(again.err, /A vault already exists/);
  assert.deepEqual(again.prompts, []);
});

test('commands without a vault say so, before prompting', async () => {
  const result = await pm(['list']);
  assert.equal(result.code, 1);
  assert.match(result.err, /No vault found\. Run pm init/);
  assert.deepEqual(result.prompts, []);
});

test('adding an existing account does not ask for a new password', async () => {
  await init();
  await pm(['add', 'google'], 'correct-horse', 's3cret!');
  const again = await pm(['add', 'Google'], 'correct-horse', 'other');
  assert.match(again.err, /Account already exists/);
  assert.equal(again.prompts.length, 1);
});

test('unknown commands and missing names print usage', async () => {
  for (const argv of [[], ['nope'], ['add'], ['list', 'extra'], ['--bad']]) {
    const result = await pm(argv);
    assert.equal(result.code, 1, argv.join());
    assert.match(result.err, /Usage: pm/);
  }
});
