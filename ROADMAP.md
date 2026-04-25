# ROADMAP.md

## Project Overview
**MyYoga** - Live 1-on-1 yoga session booking platform

## Milestones

### Milestone 1: Foundation (Week 1)
- [x] Shared contracts finalized
- [x] Frontend scaffold complete
- [x] Backend scaffold complete
- [x] Database schema ready
- [x] Smoke tests passing

**Checkpoint:** `GET /health` returns 200 from both frontend and backend

### Milestone 2: Core Product (Week 2)
- [x] Authentication working
- [x] Teacher listing API functional
- [x] Slot listing API functional  
- [x] Booking flow complete E2E
- [x] Basic UI ready

**Checkpoint:** User can complete booking flow end-to-end

### Milestone 3: Advanced Systems (Week 3)
- [x] Matching/ranking engine
- [x] Agentic reschedule workflow
- [x] Observability basics
- [x] Performance baselines

**Checkpoint:** E2E tests pass for reschedule flow

### Milestone 4: Submission (Week 4)
- [x] Documentation complete
- [x] Demo walkthrough ready
- [x] Final report written
- [x] All tests green

**Checkpoint:** Deployable, demo-ready state

---

## Technical Approach

| Component | Technology | Rationale |
|-----------|------------|-----------|
| Frontend | Next.js + TypeScript | Fast dev, type safety |
| Backend | Go | Performance, simplicity |
| Database | SQLite | SQL for reliability |
| Testing | Playwright | E2E coverage |

## Key Decisions

1. **Monorepo** - Shared contracts in `/shared` for type consistency
2. **REST API** - Simple, well-documented contracts
3. **JWT Auth** - Stateless, simple token handling
4. **E2E First** - Test critical flows first, not unit tests

---

## Non-Functional Targets

| Metric | Target |
|--------|--------|
| API Latency | < 200ms |
| Lighthouse Score | > 80 |
| Build Time | < 60s |
| Test Coverage | Core flows covered |