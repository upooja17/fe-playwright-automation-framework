# SmartEnergy Portal UI Automation Assignment

This repository contains the SmartEnergy Portal automation framework built with Playwright and Cucumber BDD. It runs automated tests against the local HTML application in `app/` and generates accessible reports in `test-results/`.

## Project Overview

The test project is structured like a real-world automation repository, including:
- Cucumber feature files for behavior-driven scenarios
- TypeScript step definitions and hooks
- Playwright for browser automation
- HTML and JSON test reports

## Project Structure

```
Assignment/
├── app/                # Local HTML application pages and test assets
│   ├── login.html
│   ├── dashboard.html
│   ├── styles.css
│   └── device_logs/
├── config/             # Cucumber test configuration
│   └── cucumber.json
├── tests/              # Automation project folder
│   ├── features/       # Gherkin feature files
│   ├── steps/          # Step definition implementations
│   ├── hooks/          # Playwright lifecycle hooks
│   └── helper/         # Initialization and reporting helpers
├── test-results/       # Generated reports and rerun metadata
├── package.json        # npm scripts and dependencies
├── tsconfig.json       # TypeScript configuration
├── README.md           # Project documentation
└── PROBLEM_STATEMENT.md # Assignment requirements
```

## Installation

### Prerequisites
- Node.js 16+ (Node 18+ recommended)
- npm

### Install dependencies

```bash
npm install
```

> This project includes a `postinstall` script that runs `npx playwright install` to download Playwright browser binaries automatically.

## How the Project Works

- `config/cucumber.json` configures Cucumber to load feature files from `tests/features/`, require step definitions and hooks, and generate reports.
- `tests/hooks/hooks.ts` launches a Chromium browser once before all scenarios and creates a fresh Playwright context and page for each scenario.
- `tests/steps/assignment_steps.ts` implements the Gherkin steps using Playwright APIs and assertions.
- `tests/helper/init.ts` runs before the test suite starts, and `tests/helper/report.ts` generates final HTML reports after execution.
- The local HTML application is loaded with `file://` URLs, so no web server is required.

## Test Scenarios

Implemented scenarios include:
- Login flow validation (valid and invalid credentials)
- Device search and validation
- Download logs and file download checks
- Page synchronization handling
- Logout flow
- Sorting and pagination
- Filtering and column visibility
- Concurrent sessions
- Cross-browser and mobile viewport testing

## Running Tests

### Run all tests

```bash
npm test
```

### Run assignment tests

```bash
npm run test:assignment
```

### Rerun failed tests

```bash
npm run test:assignment:failed
```

### Run a specific feature file

```bash
npx cucumber-js -c config/cucumber.json tests/features/login_flow.feature
```

### Run tests by tag

```bash
npx cucumber-js -c config/cucumber.json --tags "@tagName"
```

## npm Scripts

- `npm install` - installs dependencies and Playwright browser binaries
- `npm test` - executes the full Cucumber suite
- `npm run test:assignment` - alias for the main test command
- `npm run test:assignment:failed` - reruns failed scenarios
- `npm run prettier` - formats code with Prettier
- `npm run lint:check` - runs ESLint and fails on warnings
- `npm run lint:fix` - automatically fixes lint issues

## Reporting

After tests run, report files appear in `test-results/`:
- `cucumber-report.html`
- `cucumber-report.json`
- `@rerun.txt`

## Notes

- The framework currently launches Chromium in headed mode.
- Local HTML pages in `app/` are used as the application under test.
- For additional browser installs, run `npx playwright install firefox webkit`.
- Run `npm run lint:check` and `npm run prettier` before submitting to ensure code quality.
