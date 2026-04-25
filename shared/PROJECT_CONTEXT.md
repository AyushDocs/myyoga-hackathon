# shared/PROJECT_CONTEXT.md

# Product Domain Context

## Business Model

Users book live 1-on-1 yoga sessions with teachers globally.

The platform must support:

* Discovery
* Scheduling
* Booking
* Payments
* Session management
* Notifications
* Quality assurance

---

# Primary Actors

## Student

Books sessions, manages schedule, preferences, payments.

## Teacher

Publishes availability, accepts bookings, conducts sessions.

## Admin

Manages users, quality, disputes, metrics.

## Automated Agent

Executes bounded backend tasks using approved tools.

---

# Core Entities

## User

Identity and authentication record.

## TeacherProfile

Experience, specialties, languages, ratings, timezone.

## SessionSlot

Time-bound available slot.

## Booking

Confirmed reservation linking user, teacher, and slot.

## Payment

Transaction metadata and status.

## Review

Post-session feedback.

---

# Critical Constraints

## Concurrency

Two users must not successfully book the same slot.

## Timezone Correctness

Display local time while storing canonical UTC values.

## Reliability

Failures must return deterministic errors.

## Security

Protected endpoints require valid authentication.

## Testability

All critical flows must be automatable.

---

# Non-Functional Targets

* Low latency APIs
* Accessible UI
* Clean contracts
* Structured logs
* Maintainable modules
* CI reliability

---

# Agentic System Boundaries

Allowed:

* Read booking data
* Propose alternatives
* Trigger reschedule workflows
* Generate structured summaries

Not Allowed:

* Unbounded code execution
* Arbitrary DB writes
* Silent destructive actions
* Hidden side effects

---

# Definition of MVP Done

* User can book slot
* Backend persists booking
* Conflict prevention works
* UI reflects status
* Tests validate flow
* Docs explain setup

