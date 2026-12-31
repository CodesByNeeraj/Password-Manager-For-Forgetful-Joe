# Password Manager for Forgetful Joe

## About

`pm` is a password manager that runs in the terminal. It saves one password per account name, such as `google` or `facebook`.

- Your passwords are stored in one encrypted file, `~/.forgetful-joe/vault.json`.
- Every command asks for your master password.
- To view, change or delete a password, you must also answer: "Tell me the name of your mother's hometown".

Good to know before you trust it with real passwords:

- You cannot change the master password or hometown answer yet.
- The hometown question is a second check for someone at your unlocked computer. The master password is what encrypts the file.
- There is no limit on wrong guesses, so pick a long master password.

## How to use

You need [Node.js](https://nodejs.org) 22 or later.

```bash
git clone https://github.com/CodesByNeeraj/Password-Manager-For-Forgetful-Joe.git
cd Password-Manager-For-Forgetful-Joe
npm link   # once, so that `pm` works from any folder
pm init    # once, to set your master password and hometown
```

| To | Run |
| --- | --- |
| Save a password | `pm add google` |
| List your accounts | `pm list` |
| View a password | `pm view google`, then press Enter to hide it |
| Change a password | `pm update google` |
| Delete a password | `pm delete google` |

Nothing shows while you type at a prompt, not even dots. Account names and the hometown answer ignore capital letters.

To try it without touching your real vault, point `PM_VAULT` at another file:

```bash
export PM_VAULT=/tmp/pm-trial.json
```

## How to make it your own

### Set up

Besides Node.js, you need:

| Tool | Why |
| --- | --- |
| [Claude Code](https://claude.com/claude-code) | Builds features with you |
| [OpenSpec](https://github.com/Fission-AI/OpenSpec) | Manages specs and changes |
| [Betterleaks](https://github.com/betterleaks/betterleaks) | Stops secrets being committed |
| [Opengrep](https://github.com/opengrep/opengrep) | Scans code for security problems |
| [jq](https://jqlang.org) | Used by the guard that keeps spec and code edits apart |

Then turn on the Git hooks, once in every clone:

```bash
git config core.hooksPath .githooks
```

### Find your way around

| Path | What is in it |
| --- | --- |
| `bin/pm.js` | Connects the commands to the terminal |
| `src/cli.js` | The commands and the hometown question |
| `src/entries.js` | Adding, finding, changing and removing passwords |
| `src/vault.js` | Encryption and saving the file |
| `test/` | Unit tests |
| `acceptance-tests/` | Runs the scenarios against the real command |
| `openspec/` | What the app should do, written as scenarios |

### Add or change a feature

Write the spec first, then the code:

1. `/openspec-propose "describe your feature"`
2. Review the plan and commit it.
3. `/openspec-apply-change`
4. `/openspec-archive-change`

The project rules Claude follows are in `CLAUDE.md`.

### Run the tests

```bash
npm test                      # unit tests
cd acceptance-tests
npm install                   # once
npm test                      # scenarios
```

The scenario report is written to `acceptance-tests/reports/cucumber-report.html`. Open it in a web browser.

## Built using

This project was built from the [SDD-BDD-TDD Harness](https://github.com/CodesByNeeraj/SDD-BDD-TDD-Harness) template, which covers how the workflow and its checks work.

It is under the MIT license. See `LICENSE`.
