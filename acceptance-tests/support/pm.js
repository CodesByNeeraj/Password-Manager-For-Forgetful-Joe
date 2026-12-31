// Drives the real `pm` command. Secrets go to stdin, one line per prompt.
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const BIN = fileURLToPath(new URL('../../bin/pm.js', import.meta.url));

export function start(world, args) {
  const child = spawn(process.execPath, [BIN, ...args], {
    env: { ...process.env, PM_VAULT: world.vaultPath },
  });
  const run = { child, stdout: '', stderr: '', code: null };
  child.stdout.on('data', (chunk) => (run.stdout += chunk));
  child.stderr.on('data', (chunk) => (run.stderr += chunk));
  child.stdin.on('error', () => {}); // the command may exit before reading every line
  run.closed = new Promise((resolve) => {
    child.on('close', (code) => {
      run.code = code;
      resolve(run);
    });
  });
  return run;
}

export function send(run, ...lines) {
  run.child.stdin.write(lines.map((line) => `${line}\n`).join(''));
}

export function runPm(world, args, ...lines) {
  const run = start(world, args);
  send(run, ...lines);
  run.child.stdin.end();
  return run.closed;
}
