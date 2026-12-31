#!/usr/bin/env node
// Connects the commands to the terminal. Typed input is never echoed.
const os = require('node:os');
const path = require('node:path');
const readline = require('node:readline');
const { Writable } = require('node:stream');
const { run } = require('../src/cli.js');

const terminal = Boolean(process.stdin.isTTY);
const muted = new Writable({ write: (chunk, encoding, done) => done() });
let input;
let lines;
let cleanUp = () => {};

function interrupt() {
  cleanUp();
  process.stdout.write('', () => process.exit(130));
}
process.on('SIGINT', interrupt);
process.on('SIGTERM', interrupt);

// Opened at the first prompt, so commands that never prompt do not wait on stdin.
function openInput() {
  // No history, or the Up arrow would fill a hidden prompt with an earlier secret.
  input = readline.createInterface({ input: process.stdin, output: muted, terminal, historySize: 0 });
  // On a terminal, Ctrl-C arrives here as a key press and not as a signal.
  input.on('SIGINT', interrupt);
  // Ignore Ctrl-Z, which would suspend with a password still showing.
  input.on('SIGTSTP', () => {});
  lines = input[Symbol.asyncIterator]();
}

const io = {
  vaultPath: process.env.PM_VAULT || path.join(os.homedir(), '.forgetful-joe', 'vault.json'),
  async ask(prompt) {
    if (!input) openInput();
    process.stderr.write(prompt);
    const { value } = await lines.next();
    process.stderr.write('\n');
    return value ?? '';
  },
  out: (text) => process.stdout.write(text),
  err: (text) => process.stderr.write(text),
  onInterrupt: (handler) => (cleanUp = handler),
};

run(process.argv.slice(2), io).then((code) => {
  process.exitCode = code;
  input?.close();
});
