# Acceptance tests

Runs the Gherkin scenarios in `openspec/` against the real `pm` command. Each scenario uses a temporary vault.

```bash
cd acceptance-tests
npm install     # once
npm test        # all scenarios
npm run lint:specs
```

The HTML report is written to `reports/cucumber-report.html`.
