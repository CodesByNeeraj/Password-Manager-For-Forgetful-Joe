# vault-access Specification

## Purpose
Creating the vault, unlocking it with the master password, and keeping its contents encrypted on disk.

## Requirements

### Requirement: Vault setup
The system SHALL create a vault from a master password, entered twice, and an answer to the question "Tell me the name of your mother's hometown". Neither value may be blank. The system MUST NOT overwrite an existing vault.

#### Scenario: First setup

```gherkin
Given no vault exists
When Joe sets up a vault with master password "correct-horse" and hometown "Ipoh"
Then a vault is created
```

#### Scenario: A vault already exists

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
When Joe sets up a vault with master password "other-pass" and hometown "Penang"
Then Joe is told "A vault already exists"
And the vault opens with master password "correct-horse"
```

#### Scenario: Master password confirmation does not match

```gherkin
Given no vault exists
When Joe sets up a vault and confirms the master password differently
Then Joe is told "Master passwords do not match"
And no vault is created
```

#### Scenario Outline: Blank value at setup

```gherkin
Given no vault exists
When Joe sets up a vault with master password "<password>" and hometown "<hometown>"
Then Joe is told "<message>"
And no vault is created

Examples:
  | password      | hometown | message                          |
  |               | Ipoh     | Master password cannot be empty  |
  | correct-horse |          | Hometown cannot be empty         |
```

### Requirement: Master password required
Every command other than `init` SHALL ask for the master password and MUST NOT show or change any entry unless it is correct.

#### Scenario: Correct master password

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe lists accounts
Then the output shows "google"
```

#### Scenario: Wrong master password

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe lists accounts using master password "wrong-horse"
Then Joe is told "Wrong master password"
And the output does not show "google"
```

#### Scenario: No vault yet

```gherkin
Given no vault exists
When Joe lists accounts
Then Joe is told "No vault found. Run pm init"
```

### Requirement: Encryption at rest
The vault file MUST NOT contain account names, passwords or the hometown answer in readable form. This rule has no refused action, so it has a single scenario.

#### Scenario: Reading the vault file directly

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When someone reads the vault file
Then it does not contain "google"
And it does not contain "s3cret!"
And it does not contain "Ipoh"
```
