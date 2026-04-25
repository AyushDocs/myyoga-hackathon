# AI-Assisted QA Workflow: MyYoga Platform

This document outlines how AI (Antigravity) was systematically integrated into the QA automation process for the MyYoga platform.

## 1. Test Case Generation & Expansion

AI was used to move beyond "happy path" testing by analyzing the API and UI structures to identify potential failure points.

- **Edge Case Identification**: AI identified that booking flows are susceptible to race conditions. This led to the creation of the `negative: cannot book the same slot twice` test case in `booking-flow.spec.ts`.
- **Boundary Condition Analysis**: AI suggested testing the API with missing mandatory fields and invalid credentials, leading to robust error contract validation in `api.spec.ts`.
- **Search Robustness**: AI suggested testing the search functionality with non-existent queries to verify the "No Results" UI state.

## 2. Automated Script Generation

The Playwright test suite was generated using AI with a focus on:
- **Maintainability**: AI implemented the Page Object Model (POM) across all E2E tests, ensuring that UI changes only require updates in one place.
- **Contract Testing**: AI suggested using `ajv` for JSON schema validation to catch backend breaking changes (contract breaks) before they reach production.
- **Unified Harness**: AI developed the `APITestHarness` to centralize authentication and request logic, reducing boilerplate in API tests.

## 3. Debugging and Coverage Improvement

- **Flaky Test Mitigation**: During initial runs, AI identified that `networkidle` is sometimes too aggressive and suggested adding more specific locators or waiting for specific selectors (e.g., `waitForTeachersLoad` in `TeachersPage`).
- **Data-Driven Thinking**: AI recommended using environment variables for credentials and URLs to make the test suite portable across environments (local, staging, CI).

## 4. Before/After Examples

### Before AI Intervention (Manual Approach)
- Basic test that clicks "Login" and checks if "Logout" is visible.
- No schema validation; only checking status codes.
- Ad-hoc locators in test scripts (no POM).

### After AI Intervention
- **10+ Meaninful Tests**: Covering complex flows like booking, cancellation, and search filters.
- **Contract Validation**: Every API response is validated against a strict JSON schema.
- **Modular Architecture**: Clean separation between Page Objects, Test Fixtures, and Specs.
- **Error Handling**: Explicit verification of error codes (e.g., `INVALID_CREDENTIALS`, `INVALID_REQUEST`).

---
*Note: This workflow demonstrates a shift from manual verification to an automation-first, AI-augmented engineering culture.*
