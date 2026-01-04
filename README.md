# Playwright QA Automation Framework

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

## Quick Start

```bash
# Install dependencies
npm install

# Run all tests
npm test

# Run tests with UI mode
npm run test:ui
```

## Running the Demo App

The framework includes a demo TODO app for API + UI testing examples.

```bash
# Terminal 1: Start the demo server
npm run demo:start

# Terminal 2: Run API tests
npm run test:api
```

The demo app will be available at:
- **Web UI**: http://localhost:3000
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

## NPM Scripts

### Running Tests

```bash
npm test                 # Run all tests
npm run test:dev         # Run with dev environment
npm run test:staging     # Run with staging environment
npm run test:prod        # Run with production environment
npm run test:headed      # Run in headed mode (see browser)
npm run test:debug       # Run in debug mode
npm run test:ui          # Run with Playwright UI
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
```

## Project Structure

```
playwright-qa-framework/
├── tests/
│   ├── ui/                    # UI tests
│   │   ├── playwright-site.spec.js
│   │   ├── playwright-with-pom.spec.js
│   │   ├── config-example.spec.js
│   │   ├── example-failure.spec.js
│   │   └── reporting-demo.spec.js
│   ├── api/                   # API tests
│   │   ├── posts.api.spec.js  # CRUD operations
│   │   └── combined.spec.js   # API + UI combined
│   └── data-driven/           # Data-driven tests
│       └── login-data-driven.spec.js
├── test-data/                 # External test data files
│   ├── users.csv              # CSV format test data
│   └── users.json             # JSON format test data
├── pages/                     # Page Object classes
│   ├── PlaywrightHomePage.js
│   └── PlaywrightDocsPage.js
├── utils/
│   ├── helpers.js             # General utilities
│   ├── apiHelpers.js          # API testing utilities
│   └── csvHelper.js           # CSV parsing utilities
├── config/
│   ├── base.config.js         # Shared configuration
│   ├── index.js               # Config loader
│   └── environments/
│       ├── dev.js
│       ├── staging.js
│       └── prod.js
├── demo-app/                  # Demo TODO app
│   ├── server.js              # Express.js API
│   └── public/
│       └── index.html         # Frontend UI
├── playwright.config.js
└── package.json
```

## Environment Configuration

Set the environment before running tests:

```bash
# Windows
set TEST_ENV=staging && npm test

# Mac/Linux
TEST_ENV=staging npm test

# Using npm scripts (cross-platform)
npm run test:staging
```

## License

ISC