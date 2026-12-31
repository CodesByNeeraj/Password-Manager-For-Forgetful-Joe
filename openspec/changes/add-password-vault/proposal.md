## Why

Joe needs one place to keep account passwords that can be used from a terminal. Reading or changing a stored password should take more than access to an open shell.

## What Changes

- A command line tool, `pm`, that stores one password per account name (for example `google`, `facebook`).
- `pm init` creates the vault and sets the master password and the answer to "Tell me the name of your mother's hometown".
- `pm add`, `pm list`, `pm view`, `pm update` and `pm delete` manage the entries.
- The vault file is encrypted with the master password, which every command after `init` asks for.
- `view`, `update` and `delete` also ask the hometown question.
- `view` shows the password until you press Enter, then removes it from the screen.

## Capabilities

### New Capabilities
- `vault-access`: vault setup, master password, and encryption at rest
- `password-entries`: create, read, update and delete entries, and the hometown question

### Modified Capabilities

None.

## Impact

- The first application code in the repo, plus the `acceptance-tests/` project.
- Node.js 22 or later. No runtime dependencies.
