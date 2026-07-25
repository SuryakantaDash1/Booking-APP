# Mini Slot-Booking App

A small booking app for a travel-experience platform. A host offers an experience
(**Sunset Kayaking**) that has time **slots**, each with a limited number of **seats**.
Guests book one seat on a slot, and the app makes sure a slot can never be overbooked.

**Stack:** React (Vite) · Node/Express · MongoDB (Atlas)

---

## Features

- List slots with date/time, total seats, and seats remaining.
- Book a seat with name + email.
- Seat count updates on the page after a successful booking.
- **Overbooking is impossible** — enforced server-side, even under concurrent requests.
- The **same email can't book the same slot twice**.
- Loading, error, empty, and full-slot states are all handled in the UI.

---

## Project structure

```
Booking-app/
  backend/          Express API + MongoDB
    src/
      config/db.js
      models/       Experience, Slot, Booking
      routes/       slots.js, bookings.js
      app.js
    seed.js         creates sample data
    server.js
  frontend/         React + Vite
    src/
      components/   SlotCard, BookingForm
      api.js        talks to the backend
      App.jsx       slot list + page states
```

---

## Setup

You need **Node.js 18+** and a **MongoDB Atlas** connection string
(free tier is fine: create a cluster → *Connect* → *Drivers* → copy the URI).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # Windows: copy .env.example .env
```

Open `.env` and set your connection string:

```
MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/slotbooking
PORT=5000
```

Seed the database (creates one experience with 6 slots, one already full):

```bash
npm run seed
```

Start the API:

```bash
npm run dev
```

The API runs at `http://localhost:5000`.

### 2. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the URL Vite prints (usually `http://localhost:5173`).

> If your backend uses a different port, copy `frontend/.env.example` to
> `frontend/.env` and set `VITE_API_URL`.

---

## API

### `GET /api/slots`
Returns all slots, sorted by time:

```json
[
  { "id": "...", "startTime": "...", "totalSeats": 6, "seatsLeft": 4, "experienceTitle": "Sunset Kayaking" }
]
```

### `POST /api/bookings`
Body: `{ "slotId": "...", "name": "...", "email": "..." }`

- `201` — booking confirmed, returns the updated `seatsLeft`.
- `400` — missing/invalid name, email, or slotId.
- `404` — slot not found.
- `409` — slot is full, or this email already booked this slot.

---

## How overbooking is prevented

The seat count is **never** read-then-written. Instead a booking takes a seat with a
single atomic MongoDB update that only succeeds if a seat is actually left:

```js
Slot.findOneAndUpdate(
  { _id: slotId, seatsLeft: { $gt: 0 } },
  { $inc: { seatsLeft: -1 } },
  { new: true }
);
```

If it returns `null`, the slot was full → the API responds `409`. Because the check
(`seatsLeft > 0`) and the decrement happen in one atomic document operation, two people
racing for the **last seat** can never both succeed, and `seatsLeft` can never go below 0.

**No double booking:** a unique index on `Booking { slot, email }` is the source of truth.
There's also a friendly early check for a nicer message; if two duplicate requests race,
the unique index rejects the second insert (`E11000`) and the seat it took is given back.

---

## Testing the important paths

- **Full slot (direct API):** the seed makes one slot full. `POST /api/bookings` to it
  (e.g. from Postman) returns `409` — the UI also disables it.
- **Duplicate:** book a slot with an email, then book the same slot with the same email
  again → `409`.
- **Concurrency:** fire several `POST /api/bookings` at a slot with 1 seat left at once —
  only one succeeds, `seatsLeft` never goes negative.
- **Error state:** stop the backend and reload the page → the UI shows an error with a
  **Retry** button.

---

## Assumptions

- One booking = one seat (no quantity selection) — confirmed with the reviewer.
- The same email may not book the same slot twice — confirmed with the reviewer.
- MongoDB Atlas is the database.
- No auth/payments (out of scope per the brief).
- Times are shown in the viewer's local timezone.

---

## What I'd improve with more time

- Use a MongoDB **transaction** to wrap the seat decrement + booking insert into one unit
  (Atlas supports it) instead of the current compensating rollback.
- A waitlist for full slots.
- Optimistic UI updates instead of a full re-fetch after booking.
- Automated tests for the booking rules, including a real concurrency test.
- A host view to create experiences/slots.

---

## Where AI helped and how I verified it

I used an AI assistant to scaffold boilerplate (Express/Vite setup, CSS) and to help
phrase parts of this README. I understand every line and reviewed all of it. I verified
the behavior by:

- Running the seed and confirming 6 slots appear with one already full.
- Booking from the UI and watching the seat count drop.
- Hitting the full slot directly in Postman and confirming `409`.
- Booking the same slot twice with one email and confirming `409`.
- Firing concurrent requests at a 1-seat slot and confirming seats never went negative.
- Stopping the backend to confirm the loading/error states behave sensibly.
