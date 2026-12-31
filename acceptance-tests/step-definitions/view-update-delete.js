import assert from 'node:assert/strict';
import { After, When, Then } from '@cucumber/cucumber';
import { runPm, send, start } from '../support/pm.js';

const HIDE_PROMPT = 'Press Enter to hide';
const ENTER_SCREEN = '\x1b[?1049h';
const LEAVE_SCREEN = '\x1b[?1049l';

// Resolves once the command asks for Enter, or has ended without asking.
function shownOrEnded(run) {
  const asked = () => run.stderr.includes(HIDE_PROMPT);
  return Promise.race([
    run.closed,
    new Promise((resolve) => {
      const check = () => asked() && resolve(run);
      run.child.stderr.on('data', check);
      check();
    }),
  ]);
}

async function view(world, account, answer) {
  const run = start(world, ['view', account]);
  send(run, world.master, answer);
  return shownOrEnded(run);
}

async function pressEnter(run) {
  send(run, '');
  run.child.stdin.end();
  return run.closed;
}

After(async function () {
  if (this.result?.code === null) {
    this.result.child.kill();
    await this.result.closed;
  }
});

Then('viewing {string} shows {string}', async function (account, password) {
  const run = await view(this, account, 'Ipoh');
  await pressEnter(run);
  assert.equal(run.code, 0, run.stderr);
  assert.ok(run.stdout.includes(password), run.stdout);
});

When('Joe views {string} answering {string}', async function (account, answer) {
  this.result = await view(this, account, answer);
});

Then('the command waits for Enter', function () {
  assert.ok(this.result.stderr.includes(HIDE_PROMPT), this.result.stderr);
  assert.equal(this.result.code, null);
});

When('Joe presses Enter', async function () {
  await pressEnter(this.result);
});

When('Joe interrupts the command', async function () {
  this.result.child.kill('SIGINT');
  await this.result.closed;
});

// Off screen means every copy was printed between entering and leaving the alternate screen.
Then('{string} is no longer on screen', function (secret) {
  const { stdout } = this.result;
  const entered = stdout.indexOf(ENTER_SCREEN);
  const shown = stdout.indexOf(secret);
  const left = stdout.indexOf(LEAVE_SCREEN);
  assert.ok(entered >= 0 && entered < shown && shown < left, JSON.stringify(stdout));
  assert.equal(stdout.indexOf(secret, left), -1);
});

When('Joe updates {string} to {string} answering {string}', async function (account, password, answer) {
  this.result = await runPm(this, ['update', account], this.master, answer, password);
});

When('Joe deletes {string} answering {string}', async function (account, answer) {
  this.result = await runPm(this, ['delete', account], this.master, answer);
});

for (const action of ['view', 'update', 'delete']) {
  When(`Joe tries to ${action} {string}`, async function (account) {
    this.result = await runPm(this, [action, account], this.master);
  });
}
