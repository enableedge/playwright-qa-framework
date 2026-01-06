# Playwright QA Automation Framework

[![Playwright Tests](https://github.com/YOUR_USERNAME/playwright-qa-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/YOUR_USERNAME/playwright-qa-framework/actions/workflows/playwright.yml)

A production-quality test automation framework built with Playwright and JavaScript.

## YouTube Playlist

Follow along with our tutorial series:
[Playwright Automation Framework - YouTube Playlist](https://www.youtube.com/playlist?list=PLnoG99uFhQHkV4M7lqV5wa6CJywvAKbOp)

## What's Covered

| Day | Topic | Description |
|-----|-------|-------------|
| 1 | Project Setup | Initialize project, install Playwright, write first test |
| 2 | Page Object Model | Organize tests with reusable page classes |
| 3 | Configuration Management | Environment-based configs (dev/staging/prod) |
| 4 | Test Reporting | Screenshots, videos, traces, HTML reports |
| 5 | API Testing | REST API testing, combined API + UI tests |
| 6 | Data-Driven Testing | CSV/JSON test data, parameterized tests |
| 7 | CI/CD Integration | GitHub Actions, automated test runs, PR comments |

## Quick Start

```bash
# Install dependencies
npm install

# Install Playwright browsers
npx playwright install

# Run all tests
npm test

# Run tests with UI mode
npm run test:ui
```

## CI/CD Integration (Day 7)

### GitHub Actions Setup

Tests run automatically on:
- **Push to main**: Every commit triggers a full test run
- **Pull Requests**: Tests must pass before merging
- **Manual Trigger**: Run tests on-demand from GitHub UI

### How It Works

```
Developer pushes code
        ↓
GitHub Actions triggered
        ↓
Install dependencies (cached)
        ↓
Demo app starts automatically  ← webServer config handles this!
        ↓
Playwright tests run
        ↓
Results posted to PR + artifacts uploaded
```

### Key Feature: Local App in CI

The demo app runs locally on port 3000. In CI, Playwright's `webServer` config automatically:

1. Starts the server before tests (`npm run demo:start`)
2. Waits for `http://localhost:3000` to be available
3. Runs all tests
4. Shuts down server when done

```javascript
// playwright.config.js
webServer: {
  command: 'npm run demo:start',
  url: 'http://localhost:3000',
  reuseExistingServer: !process.env.CI,  // Reuse locally, fresh in CI
}
```

### Setting Up GitHub Secrets

For sensitive data (optional):

1. Go to **Settings** > **Secrets and variables** > **Actions**
2. Add these secrets:
   - `TEST_USER`: Test account email
   - `TEST_PASSWORD`: Test account password

### Viewing Results

| Location | What You'll Find |
|----------|------------------|
| **Actions Tab** | Overall pass/fail status, run logs |
| **PR Comments** | Automatic summary table with results |
| **Artifacts** | Downloadable HTML report, traces for debugging |

### Status Badge

Add to your README (replace YOUR_USERNAME):

```markdown
[![Playwright Tests](https://github.com/YOUR_USERNAME/playwright-qa-framework/actions/workflows/playwright.yml/badge.svg)](https://github.com/YOUR_USERNAME/playwright-qa-framework/actions/workflows/playwright.yml)
```

## Running the Demo App

The framework includes a demo TODO app for API + UI testing examples.

```bash
# Option 1: Manual start (for development)
npm run demo:start
# Then in another terminal:
npm run test:dev

# Option 2: Auto start (recommended for CI)
npm run test:ci
# Server starts automatically, runs tests, then stops
```

The demo app will be available at:
- **Web UI**: http://localhost:3000
- **Login Page**: http://localhost:3000/login
- **API**: http://localhost:3000/api/todos

### Demo App API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/todos | List all todos |
| GET | /api/todos/:id | Get single todo |
| POST | /api/todos | Create todo |
| PUT | /api/todos/:id | Update todo (full) |
| PATCH | /api/todos/:id | Update todo (partial) |
| DELETE | /api/todos/:id | Delete todo |
| POST | /api/todos/reset | Reset to initial state |
| POST | /api/auth/login | User authentication |

## NPM Scripts

### Running Tests

```bash
npm test                 # Run all tests
npm run test:dev         # Run with dev environment
npm run test:staging     # Run with staging environment
npm run test:prod        # Run with production environment
npm run test:ci          # Run with CI environment (auto-starts server)
npm run test:headed      # Run in headed mode (see browser)
npm run test:debug       # Run in debug mode
npm run test:ui          # Run with Playwright UI
```

### CI-Specific Scripts

```bash
npm run test:ci          # Run tests with CI config
npm run test:ci:report   # Run tests and open HTML report
npm run config:ci        # Check CI configuration
```

### API Tests

```bash
npm run test:api           # Run all API tests
npm run test:api:posts     # Run CRUD API tests only
npm run test:api:combined  # Run API + UI combined tests
```

### Reports

```bash
npm run report         # Open HTML report
npm run show:trace     # Open trace viewer
npm run test:report    # Run tests and open report
```

### Data-Driven Tests

```bash
npm run test:data-driven   # Run data-driven tests
npm run test:day6          # Same as above
```

### Day-specific Tests

```bash
npm run test:day4      # Run Day 4 (reporting) tests
npm run test:day5      # Run Day 5 (API) tests
npm run test:day6      # Run Day 6 (data-driven) tests
npm run test:day7      # Run Day 7 (CI) tests
```

## Project Structure

```
playwright-qa-framework/
├── .github/
│   └── workflows/
│       └── playwright.yml      # GitHub Actions CI/CD
├── tests/
│   ├── ui/                     # UI tests
│   │   ├── playwright-site.spec.js
│   │   ├── playwright-with-pom.spec.js
│   │   ├── config-example.spec.js
│   │   ├── example-failure.spec.js
│   │   └── reporting-demo.spec.js
│   ├── api/                    # API tests
│   │   ├── posts.api.spec.js   # CRUD operations
│   │   └── combined.spec.js    # API + UI combined
│   └── data-driven/            # Data-driven tests
│       └── login-data-driven.spec.js
├── test-data/                  # External test data files
│   ├── users.csv               # CSV format test data
│   └── users.json              # JSON format test data
├── pages/                      # Page Object classes
│   ├── PlaywrightHomePage.js
│   └── PlaywrightDocsPage.js
├── utils/
│   ├── helpers.js              # General utilities
│   ├── apiHelpers.js           # API testing utilities
│   └── csvHelper.js            # CSV parsing utilities
├── config/
│   ├── base.config.js          # Shared configuration
│   ├── index.js                # Config loader with CI detection
│   └── environments/
│       ├── dev.js              # Development config
│       ├── staging.js          # Staging config
│       ├── prod.js             # Production config
│       └── ci.js               # CI/CD config
├── demo-app/                   # Demo TODO app
│   ├── server.js               # Express.js API
│   └── public/
│       ├── index.html          # Todo app UI
│       └── login.html          # Login page
├── playwright.config.js
└── package.json
```

## Environment Configuration

The framework supports 4 environments with automatic CI detection:

| Environment | Trigger | Characteristics |
|-------------|---------|-----------------|
| **dev** | Default, `npm run test:dev` | Headed, slow, verbose |
| **staging** | `npm run test:staging` | Headless, parallel |
| **prod** | `npm run test:prod` | Headless, strict timeouts |
| **ci** | Auto-detected in CI, `npm run test:ci` | Headless, retries, full reporting |

### CI Auto-Detection

```javascript
// GitHub Actions sets CI=true automatically
// Framework detects this and uses CI config
if (process.env.CI === 'true') {
  // Uses config/environments/ci.js
}
```

### Manual Environment Selection

```bash
# Windows
set TEST_ENV=staging && npm test

# Mac/Linux
TEST_ENV=staging npm test

# Using npm scripts (cross-platform)
npm run test:staging
```

## GitHub Actions Output Example

### Successful Run
```
Run npm run test:ci

[Config] Loaded environment: CI

Running 15 tests using 2 workers

  ✓ login.spec.js:12 › should login with valid credentials (2.1s)
  ✓ api.spec.js:15 › GET /api/todos should return all todos (0.5s)
  ...

  15 passed (25.3s)
```

### PR Comment (Auto-Posted)
```
## 🟢 Playwright Test Results: PASSED

| Metric | Count |
|--------|-------|
| ✅ Passed | 15 |
| ❌ Failed | 0 |
| 🔄 Flaky | 0 |

**Duration:** 25.3s
📊 View Full Report
```

## Troubleshooting

### Tests pass locally but fail in CI

1. **Timing**: CI servers are slower. The CI config has longer timeouts.
2. **Headless mode**: CI always runs headless. Test locally with `npm run test:ci`.
3. **Dependencies**: Run `npm ci` locally to match exact CI versions.

### Server doesn't start in CI

1. Verify `npm run demo:start` works locally
2. Check `webServer.timeout` in playwright.config.js (default 30s)
3. Look at CI logs for startup errors

### Flaky tests

1. CI config has 2 automatic retries
2. Use `await expect(locator).toBeVisible()` instead of `.click()` directly
3. Use `await page.waitForLoadState('networkidle')` for dynamic content

## Teaching Points

> "Manual testing dies here. Automation without CI/CD is just manual with extra steps."

> "Every push = tests run. No one forgets. No 'it worked on my machine'."

> "From 20 years of experience: Frameworks that survive have CI/CD. Ones that fail don't."

## License

ISC
