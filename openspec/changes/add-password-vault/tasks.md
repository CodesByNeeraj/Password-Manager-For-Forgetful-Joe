## 1. First-time setup

- [x] 1.1 Confirm `stack: javascript` in `openspec/config.yaml`
- [x] 1.2 Set up the application skeleton (`package.json`, `pm` entry point, `npm test` using `node:test`)
- [x] 1.3 Create `acceptance-tests/` as an independent JavaScript project that drives the real CLI with a temporary `PM_VAULT` per scenario
- [x] 1.4 Copy the acceptance-test-authoring skill's JavaScript reference files verbatim into `acceptance-tests/`, per its setup guide
- [x] 1.5 Make the test command always write an HTML report under `acceptance-tests/reports/`
- [x] 1.6 Add the spec-lint command and gitignore `acceptance-tests/.extracted/` and `acceptance-tests/reports/`
- [x] 1.7 Write `acceptance-tests/README.md` with how to run the suite and where the report is

## 2. Step definitions

Each task: write the step definition, see it fail for the right reason, build it with unit-level TDD, see the step pass, commit.

Setup and access:
- [x] 2.1 `no vault exists`
- [x] 2.2 `Joe sets up a vault with master password {string} and hometown {string}`
- [x] 2.3 `a vault is created` / `no vault is created`
- [x] 2.4 `Joe has a vault with master password {string} and hometown {string}`
- [x] 2.5 `Joe is told {string}`
- [x] 2.6 `the vault opens with master password {string}`
- [x] 2.7 `Joe sets up a vault and confirms the master password differently`

Add and list:
- [x] 2.8 `Joe has saved {string} with password {string}`
- [x] 2.9 `Joe lists accounts`
- [x] 2.10 `the output shows {string}`
- [x] 2.11 `Joe lists accounts using master password {string}`
- [x] 2.12 `the output does not show {string}`
- [x] 2.13 `Joe adds {string} with password {string}`
- [x] 2.14 `the command succeeds`
- [x] 2.15 `Joe is not asked for the hometown`
- [x] 2.16 `the output of listing accounts does not show {string}`

Encryption at rest:
- [x] 2.17 `someone reads the vault file`
- [x] 2.18 `it does not contain {string}`

View, update, delete:
- [x] 2.19 `viewing {string} shows {string}`
- [x] 2.20 `Joe views {string} answering {string}`
- [x] 2.21 `the command waits for Enter`
- [x] 2.22 `Joe presses Enter`
- [x] 2.23 `{string} is no longer on screen`
- [x] 2.24 `Joe interrupts the command`
- [x] 2.25 `Joe updates {string} to {string} answering {string}`
- [x] 2.26 `Joe deletes {string} answering {string}`
- [x] 2.27 `Joe tries to view/update/delete {string}`

## 3. Completion

- [x] 3.1 Run the full suite: every scenario passes, zero pending or undefined steps, HTML report generated
- [ ] 3.2 Check by hand that typed secrets are not echoed, and a viewed password is gone from screen and scrollback after Enter and after Ctrl-C