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

// Opened at the first prompt, so commands that never prompt do not wait on stdin.
function openInput() {
  input = readline.createInterface({ input: process.stdin, output: muted, terminal });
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
  onInterrupt: () => {},
};

run(process.argv.slice(2), io).then((code) => {
  process.exitCode = code;
  input?.close();
});
