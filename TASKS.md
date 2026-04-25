# TASKS.md

# Execution Board

## Status Legend

* [ ] Not Started
* [~] In Progress
* [x] Done
* [!] Blocked

---

# Milestone 1: Foundation

**Checkpoint:** `GET /health` returns 200 from both frontend and backend

## Shared Contracts

* [x] Define OpenAPI base spec
* [x] Define DTOs
* [x] Define error schema
* [x] Define auth model

## Repository

* [x] Add .gitignore

## Frontend Foundation

* [x] Initialize Next.js + TypeScript
* [x] Setup API client
* [x] Health endpoint
* [x] Build passes
* [x] Setup styling system
* [x] Setup routing
* [x] Setup state management

## Backend Foundation

* [x] Initialize Go module
* [x] Add HTTP router
* [x] Add health endpoint
* [x] Add config loader
* [x] Add JWT auth
* [x] Protected endpoints
* [x] Add DB connection layer

## Database

* [x] Initial schema
* [x] Users table
* [x] Teachers table
* [x] Slots table
* [x] Bookings table

## Automation Foundation

* [x] Initialize Playwright
* [x] Add smoke tests
* [x] Add API test harness
* [x] Add CI workflow

---

# Milestone 2: Core Product

**Checkpoint:** User can complete booking flow end-to-end

## Authentication

* [x] Login endpoint
* [x] JWT issuance
* [x] Route protection
* [x] Frontend auth flow

## Booking Flow

* [x] Teacher listing API
* [x] Slot listing API
* [x] Booking create API
* [x] Booking page UI
* [x] Booking confirmation UI
* [x] Booking E2E tests

## Error Handling

* [x] Standard error responses
* [x] Validation errors
* [x] Logging strategy

---

# Milestone 3: Advanced Systems

**Checkpoint:** E2E tests pass for reschedule flow

## Matching Engine

* [x] Ranking rules
* [x] Preference filters
* [x] Matching endpoint

## Agentic Workflows

* [x] Tool definitions
* [x] Reschedule agent
* [x] Cancellation agent
* [x] Recovery strategy

## Observability

* [x] Metrics endpoint
* [x] Request tracing
* [x] DB metrics
* [x] Dashboard config

## Performance

* [x] Lighthouse baseline
* [x] Bundle analysis
* [x] Optimization pass

---

# Milestone 4: Submission

**Checkpoint:** Deployable, demo-ready state

## Documentation

* [x] Final README
* [x] Architecture diagram
* [x] API docs
* [x] Setup guide

## Demo

* [x] Record walkthrough
* [x] Validate scripts
* [x] Final runthrough

## Report

* [x] Design decisions
* [x] Tradeoffs
* [x] Metrics
* [x] Future scaling notes

---

# Immediate Next Actions

1. [x] Create shared contracts (contracts.ts, openapi.yaml)
2. [x] Create .gitignore
3. [x] Initialize frontend scaffold
4. [x] Initialize backend scaffold
5. [x] Setup tests

