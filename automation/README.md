# MyYoga Automation Suite

Playwright tests, API contracts, and CI/CD for MyYoga platform.

## Structure

```
automation/
├── config/              # Test configuration
│   ├── playwright.config.ts
│   ├── tsconfig.json
│   └── .env.test
├── tests/
│   ├── api/            # API integration tests
│   ├── contract/       # API contract tests
│   ├── e2e/            # End-to-end browser tests
│   └── fixtures/       # Shared test fixtures
├── .github/workflows/  # CI workflows
└── reports/            # Test output
```

## Quick Start

```bash
cd automation
cp config/.env.test .env  # Configure test environment
npm install
npm test                   # Run all tests
```

## Test Commands

| Command | Description |
|---------|-------------|
| `npm test` | Run all tests |
| `npm run test:api` | API integration tests |
| `npm run test:contract` | Contract validation tests |
| `npm run test:e2e` | E2E browser tests |
| `npm run test:report` | View HTML report |

## Environment Variables

See `config/.env.test` for available options:

- `BASE_URL` - API base URL (default: http://localhost:8080/api/v1)
- `FRONTEND_URL` - Frontend URL (default: http://localhost:8080)
- `TEST_USER_EMAIL` / `TEST_USER_PASSWORD` - Test credentials

## CI

GitHub Actions workflow runs on push/PR to `main`/`develop`:
- API contract tests
- API integration tests  
- E2E tests (chromium, firefox, webkit)
- Test report generation
