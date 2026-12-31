import assert from 'node:assert/strict';
import { existsSync } from 'node:fs';
import { Given, When, Then } from '@cucumber/cucumber';
import { runPm } from '../support/pm.js';

Given('no vault exists', function () {
  assert.equal(existsSync(this.vaultPath), false);
});

Given('Joe has a vault with master password {string} and hometown {string}', async function (password, hometown) {
  const run = await runPm(this, ['init'], password, password, hometown);
  assert.equal(run.code, 0, run.stderr);
  this.master = password;
});

When('Joe sets up a vault with master password {string} and hometown {string}', async function (password, hometown) {
  this.result = await runPm(this, ['init'], password, password, hometown);
});

When('Joe sets up a vault and confirms the master password differently', async function () {
  this.result = await runPm(this, ['init'], 'correct-horse', 'correct-hoarse', 'Ipoh');
});

Then('a vault is created', function () {
  assert.equal(existsSync(this.vaultPath), true, this.result.stderr);
});

Then('no vault is created', function () {
  assert.equal(existsSync(this.vaultPath), false);
});

Then('the vault opens with master password {string}', async function (password) {
  const run = await runPm(this, ['list'], password);
  assert.equal(run.code, 0, run.stderr);
});

Then('Joe is told {string}', function (message) {
  const output = this.result.stdout + this.result.stderr;
  assert.ok(output.includes(message), output);
});
