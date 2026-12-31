import assert from 'node:assert/strict';
import { Given, When, Then } from '@cucumber/cucumber';
import { runPm } from '../support/pm.js';

// Scenarios with no vault still have to type something at the prompt.
const master = (world) => world.master ?? 'correct-horse';
const output = (run) => run.stdout + run.stderr;

Given('Joe has saved {string} with password {string}', async function (account, password) {
  const run = await runPm(this, ['add', account], master(this), password);
  assert.equal(run.code, 0, run.stderr);
});

When('Joe adds {string} with password {string}', async function (account, password) {
  this.result = await runPm(this, ['add', account], master(this), password);
});

When('Joe lists accounts', async function () {
  this.result = await runPm(this, ['list'], master(this));
});

When('Joe lists accounts using master password {string}', async function (password) {
  this.result = await runPm(this, ['list'], password);
});

Then('the command succeeds', async function () {
  await this.result.closed;
  assert.equal(this.result.code, 0, this.result.stderr);
});

Then('the output shows {string}', function (text) {
  assert.ok(output(this.result).includes(text), output(this.result));
});

Then('the output does not show {string}', function (text) {
  assert.ok(!output(this.result).includes(text), output(this.result));
});

Then('Joe is not asked for the hometown', function () {
  assert.ok(!this.result.stderr.includes('hometown'), this.result.stderr);
});

Then('the output of listing accounts does not show {string}', async function (account) {
  const run = await runPm(this, ['list'], master(this));
  assert.equal(run.code, 0, run.stderr);
  assert.ok(!run.stdout.includes(account), run.stdout);
});
