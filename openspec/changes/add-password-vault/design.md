## Context

The repo is a template with no application code. `openspec/config.yaml` sets the stack to JavaScript. Node.js 22 is available.

## Goals / Non-Goals

**Goals:**
- The six commands in the proposal, on one machine, for one user.
- A copied vault file is unreadable without the master password.

**Non-Goals:**
- Changing or recovering the master password or hometown answer.
- Lockout or rate limiting, sessions that remember the master password, clipboard support, password generation, sync.
- Protection from malware running as the user.

## Decisions

- **Node built-ins only.** `node:crypto` (scrypt, AES-256-GCM), `node:util` `parseArgs`, `node:readline`, `node:test` for unit tests. A CLI framework or crypto library would add supply chain risk for little gain.
- **Encryption.** A key is derived from the master password with scrypt (N=2^17, r=8, p=1, random 16 byte salt). The whole vault is encrypted with AES-256-GCM using a new random IV on every write. A failed authentication tag is reported as a wrong master password. The file holds only a format version, KDF settings, salt, IV, tag and ciphertext.
- **The hometown question is a check, not a key.** The normalised answer is stored inside the encrypted data. It guards against someone using an unlocked shell, but anyone who knows the master password and writes their own decryption code can skip it. Using the answer as part of the key was rejected: it adds little strength and a mistyped answer would look like a wrong master password.
- **Secrets are prompted, never passed as arguments**, so they stay out of shell history and process lists. Only the account name is an argument. On a terminal, input is not echoed. When stdin is piped, one line is read per prompt, which lets acceptance tests drive the real CLI.
- **Prompt order:** master password, then account check, then hometown question, then new password.
- **`view` uses the terminal's alternate screen** (`ESC[?1049h`, then `ESC[?1049l`). The password is printed there with a "Press Enter to hide" prompt. Leaving it restores the previous screen and keeps the password out of scrollback. It is left on Enter, Ctrl-C and SIGTERM. The same bytes are written when stdout is piped, so acceptance tests can check that the password sits between the two sequences. Erasing lines was rejected because wrapped passwords and terminal differences make it unreliable.
- **Storage:** `~/.forgetful-joe/vault.json`, overridden by `PM_VAULT`. Mode 0600. Writes go to a temporary file that is then renamed over the vault.
- **Output:** results on stdout, prompts and errors on stderr. Failures exit non-zero.

## Test Seams

| Interface | Catches | Misses |
| --- | --- | --- |
| Vault module: create, open, save | Encryption round trip, wrong password, tampering, plaintext leaks, file mode, no overwrite | Prompting and command wiring |
| Entries module: add, list, get, update, delete, answer check | Name and answer matching, duplicates, blanks, not found | Persistence |
| Command runner: arguments plus injected prompt and output | Prompt order, question only on view/update/delete, leaving the alternate screen, exit codes | Real terminal echo and screen behaviour |

Hidden input and the alternate screen on a real terminal are covered by neither suite. Check them by hand.

## Risks / Trade-offs

- [Forgotten master password means all entries are lost] -> State this during `pm init`. No recovery in this change.
- [The hometown answer is guessable] -> It is only a second check. Encryption rests on the master password.
- [A weak master password can be brute forced from a copied file] -> scrypt slows each guess. No strength rule is enforced.
- [A terminal without alternate screen support keeps the password visible] -> Check by hand in the terminals Joe uses.
- [`view` redirected to a file writes the password there] -> Not a supported use.
- [Killing the process with SIGKILL leaves the password showing] -> Accepted.
