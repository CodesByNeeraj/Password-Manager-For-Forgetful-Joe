// Each scenario gets its own vault file, so scenarios cannot affect each other.
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { After, Before } from '@cucumber/cucumber';

Before(async function () {
  this.dir = await mkdtemp(join(tmpdir(), 'pm-'));
  this.vaultPath = join(this.dir, 'vault.json');
});

After(async function () {
  await rm(this.dir, { recursive: true, force: true });
});
