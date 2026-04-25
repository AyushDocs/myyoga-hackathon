# shared/API_OVERVIEW.md

# Initial API Surface

Base URL:

```txt
/api/v1
```

---

# Public Routes

## Health

```txt
GET /health
```

Returns service status.

## Login

```txt
POST /auth/login
```

Authenticates user and returns token.

---

# Protected Routes

Require bearer token.

## Teachers

```txt
GET /teachers
GET /teachers/{id}
```

## Slots

```txt
GET /teachers/{id}/slots
```

## Bookings

```txt
POST /bookings
GET /bookings/{id}
DELETE /bookings/{id}
POST /bookings/{id}/reschedule
```

---

# Example Booking Request

```json
{
  "teacherId": "t_001",
  "slotId": "s_1001"
}
```

---

# Example Success Response

```json
{
  "bookingId": "b_9001",
  "status": "confirmed"
}
```

---

# Example Error Response

```json
{
  "code": "SLOT_CONFLICT",
  "message": "slot already booked",
  "traceId": "req-123"
}
```

---

# Planned Future Routes

* /payments
* /matching/recommendations
* /agent/reschedule
* /metrics

---

# Contract Rules

* Stable response shapes
* Explicit status codes
* Validation before execution
* Trace IDs on failures
* Backward-compatible additions only

