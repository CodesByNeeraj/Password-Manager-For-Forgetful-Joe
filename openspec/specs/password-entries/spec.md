# password-entries Specification

## Purpose
Saving, listing, viewing, changing and deleting one password per account name, with the hometown question before a password is shown, changed or deleted.

## Requirements

### Requirement: Add an entry
The system SHALL save a password under a new account name. It MUST refuse a blank password and an account name that already exists. Account names are matched ignoring case and surrounding spaces. Adding does not ask the hometown question.

#### Scenario: Add a new account

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
When Joe adds "google" with password "s3cret!"
Then the command succeeds
And Joe is not asked for the hometown
And viewing "google" shows "s3cret!"
```

#### Scenario: Account already exists

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe adds "Google" with password "different"
Then Joe is told "Account already exists"
And viewing "google" shows "s3cret!"
```

#### Scenario: Blank password

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
When Joe adds "google" with password ""
Then Joe is told "Password cannot be empty"
And the output of listing accounts does not show "google"
```

### Requirement: List accounts
The system SHALL list account names without passwords and without asking the hometown question.

#### Scenario: List saved accounts

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
And Joe has saved "facebook" with password "pa55word"
When Joe lists accounts
Then the output shows "google"
And the output shows "facebook"
And the output does not show "s3cret!"
And Joe is not asked for the hometown
```

#### Scenario: Nothing saved yet

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
When Joe lists accounts
Then Joe is told "No accounts saved"
```

### Requirement: View a password
The system SHALL show a password only after the hometown question is answered correctly. The answer is matched ignoring case and surrounding spaces, and one wrong answer ends the command. These matching and single-attempt rules apply to every command that asks the question. The password SHALL stay on screen until Enter is pressed, and MUST be removed from the screen and scrollback when the command ends, including when it is interrupted.

#### Scenario Outline: Correct answer

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe views "google" answering "<answer>"
Then the output shows "s3cret!"

Examples:
  | answer |
  | Ipoh   |
  | ipoh   |
```

#### Scenario: Password is hidden after Enter

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe views "google" answering "Ipoh"
Then the command waits for Enter
When Joe presses Enter
Then "s3cret!" is no longer on screen
And the command succeeds
```

#### Scenario: Interrupted while the password is showing

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe views "google" answering "Ipoh"
And Joe interrupts the command
Then "s3cret!" is no longer on screen
```

#### Scenario: Wrong answer

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe views "google" answering "Penang"
Then Joe is told "Wrong answer"
And the output does not show "s3cret!"
```

### Requirement: Update a password
The system SHALL replace a password only after the hometown question is answered correctly, and MUST refuse a blank replacement.

#### Scenario: Correct answer

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe updates "google" to "n3w-pass" answering "Ipoh"
Then the command succeeds
And viewing "google" shows "n3w-pass"
```

#### Scenario: Wrong answer

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe updates "google" to "n3w-pass" answering "Penang"
Then Joe is told "Wrong answer"
And viewing "google" shows "s3cret!"
```

#### Scenario: Blank replacement

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe updates "google" to "" answering "Ipoh"
Then Joe is told "Password cannot be empty"
And viewing "google" shows "s3cret!"
```

### Requirement: Delete an entry
The system SHALL delete an entry only after the hometown question is answered correctly.

#### Scenario: Correct answer

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe deletes "google" answering "Ipoh"
Then the command succeeds
And the output of listing accounts does not show "google"
```

#### Scenario: Wrong answer

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
And Joe has saved "google" with password "s3cret!"
When Joe deletes "google" answering "Penang"
Then Joe is told "Wrong answer"
And viewing "google" shows "s3cret!"
```

### Requirement: Unknown account
When asked to view, update or delete an account that is not saved, the system SHALL say so without asking the hometown question. A saved account is the success case, covered above.

#### Scenario Outline: Account not saved

```gherkin
Given Joe has a vault with master password "correct-horse" and hometown "Ipoh"
When Joe tries to <action> "twitter"
Then Joe is told "Account not found"
And Joe is not asked for the hometown

Examples:
  | action |
  | view   |
  | update |
  | delete |
```
