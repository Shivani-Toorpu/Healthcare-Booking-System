# HealthBook

Patients can search by doctor or specialty, request a time and reschedule a visit. Doctors set weekly hours and block exceptions. Administrators review profiles and manage access.

[![HealthBook checks](https://github.com/Shivani-Toorpu/Healthcare-Booking-System/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/Shivani-Toorpu/Healthcare-Booking-System/actions/workflows/ci.yml)

![HealthBook landing page with specialty filters](docs/screenshots/landing.png)

[Mobile view](docs/screenshots/mobile.png) · [Patient and doctor registration](docs/screenshots/register.png)

## How a booking works

1. React requests a doctor's availability for one date. Express validates the request with Zod. The scheduler generates slots from weekly hours in India Standard Time using date-fns, then filters breaks, individual blocks, days off and active reservations.
2. When a patient selects a time, the server checks it again inside a MongoDB transaction. Calendar edits and bookings write to the same doctor document so concurrent changes can be retried against a fresh snapshot.
3. A partial unique index permits one active reservation per doctor, date and start time. A separate check compares the entire appointment interval with that patient’s pending and confirmed visits across all doctors. Concurrent requests write to the same patient record, so a conflicting transaction retries against the latest reservations. A conflict returns HTTP 409. Rescheduling updates the original appointment in the transaction, so a failed move leaves the original time reserved.
4. The doctor confirms or cancels the request. The server checks the signed JWT, current account status, role and appointment ownership before permitting a change. Admin summaries exclude consultation notes.

**Stack** · TypeScript, React, Vite, Node.js, Express, Mongoose, MongoDB, bcrypt, JWT, Zod, date-fns, Vitest, Supertest and GitHub Actions.

This portfolio app is for fictional data. It has no public deployment yet.

## Run locally with MongoDB Atlas

Use Node.js 24. From the project root, install dependencies once.

```powershell
npm ci --prefix backend
npm ci --prefix frontend
```

Configure the database before starting either server.

1. Use a MongoDB replica set or Atlas cluster supporting transactions and partial indexes with $in (MongoDB 6+). A standalone mongod cannot run booking transactions.
2. If you do not already have backend/.env, copy backend/.env.example to that path. Set MONGO_URI including the database name and a private random JWT_SECRET. Keep the file out of Git.
3. In two terminals at the project root, run `npm run dev --prefix backend` and `npm run dev --prefix frontend`. Open [HealthBook](http://localhost:5173/) once the API reports readiness. Vite proxies /api to localhost:5000. For separate hosts, set VITE_API_URL including /api at frontend build time and FRONTEND_ORIGIN on the backend.
4. To create an administrator, set ADMIN_EMAIL and ADMIN_PASSWORD temporarily in the backend shell and run `npm run admin`. Use a unique email and a password of at least 12 characters and at most 72 UTF-8 bytes. Clear those variables afterwards. There is no public admin registration endpoint.
5. Register a doctor and complete the profile before scheduling. Admins review completed profiles. Pending doctors may prepare hours, but only approved, active doctors appear to patients. Suspending an account invalidates existing tokens and preserves appointment history.
6. For a production-style local build run `npm run build` in each folder, then `npm start` in backend and `npm run preview` in frontend.

### Atlas DNS troubleshooting

If the local DNS resolver refuses or times out on Atlas SRV lookups, set `MONGO_DNS_FALLBACK=8.8.8.8,8.8.4.4` in `backend/.env` and restart the backend. HealthBook first tries the system resolver. On a resolver failure it uses the configured DNS servers for Node DNS record queries in that process only. These example addresses belong to Google Public DNS. Leave the variable empty to disable the fallback. For a missing hostname, check the cluster status and connection string in Atlas.

### Existing installations

Back up the database and test on a copy first. Startup creates a unique doctor profile index per user and a unique active appointment index per doctor, date and time. Resolve duplicates before startup. Review existing admin accounts and normalize legacy email addresses to lowercase. Sign in again after upgrading. Legacy manually listed slots in YYYY-MM-DD and HH:mm format remain readable until the first recurring schedule is saved. Active appointments determine occupancy. Reconcile any legacy flags that disagree with appointments before switching.

## Sign-in and registration limits

Each API process allows 10 failed login attempts and 30 registration requests per client IP per 15 minutes. These limits are independent. A blocked request returns HTTP 429 with a Retry-After header. The counters reset on restart. Before running behind a proxy, configure trusted proxy addresses for the actual network so clients do not share one limit. Multiple API processes would need shared counters.

## Booking rules

- A weekly schedule uses selected weekdays, one working window, a fixed consultation length of 5–180 minutes and an optional break. The server computes times for the requested IST date. A candidate must fit fully inside the working window and must not overlap the break. Times in the past, active reservations and date-specific blocks are excluded.
- Blocking a day preserves individual blocks. Existing upcoming visits prevent conflicting schedule edits and blocks. Reopen a day before removing its individual blocks. Shorter consultations require clearing upcoming reservations and future time-specific blocks first.
- Each booking records its length in minutes. Back-to-back appointments are allowed. Patients cannot book or move a visit into a time that overlaps another active appointment. The picker hides those times and the API checks again when saving. For older visits without a recorded length, the app uses the doctor's current consultation length or 30 minutes for a manual calendar. Before a schedule edit, it records that length on upcoming active visits. Check older data if the original duration differed.
- Doctors must wait until an ongoing active appointment ends to edit weekly hours. A schedule change does not change the length of an existing booking. Rescheduling uses the new slot's length.
- A booking starts pending. Its doctor can confirm it, cancel it or complete a confirmed visit once it starts. Patients can cancel or move their own upcoming active appointments. A move keeps the same doctor and returns the visit to pending for confirmation.
- Booking, moving, editing hours and blocking serialize on a doctor document inside MongoDB transactions. A partial unique index on doctor, date and time protects pending and confirmed appointments. A failed move rolls back. Cancellation frees availability by changing status, with no separate slot flag to reset.
- Changing specialization returns a doctor to pending approval. The doctor is hidden from search and cannot access appointments until approved again. Existing visits are retained. Fee, contact and capitalization changes alone do not require a new review. Admin decisions must include the specialization shown at review time.
- Administrators can review profiles, suspend or reactivate access and see counts and appointment summaries. Summaries omit patient notes. Suspension does not automatically reassign existing visits.

## Verification

Run `npm test` in backend. The concurrent booking test expects exactly one HTTP 201 and nine HTTP 409 responses for ten requests competing for the same appointment. Tests download a local MongoDB binary on first use and run separately from Atlas. Vitest and Supertest exercise an isolated MongoDB replica set, including ten competing requests for one slot, booking against a simultaneous block, ownership checks, cancellation, failed moves, account suspension and completion. Additional tests cover overlaps across doctors, adjacent visits, in-progress visits, legacy durations, specialization changes and rate limits. The concurrency test checks correctness under contention, not throughput.

Run `npm run lint` in frontend. GitHub Actions builds both packages, runs frontend lint and executes backend tests on pushes and pull requests.

See [slot calculations](backend/scheduling.ts), [transactional booking routes](backend/routes/booking.ts), [schemas and indexes](backend/models/index.ts) and [tests](backend/booking.test.ts).
