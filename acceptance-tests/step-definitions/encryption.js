import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { When, Then } from '@cucumber/cucumber';

When('someone reads the vault file', async function () {
  this.contents = await readFile(this.vaultPath, 'utf8');
});

Then('it does not contain {string}', function (secret) {
  assert.ok(!this.contents.toLowerCase().includes(secret.toLowerCase()), secret);
});
