# Event Booking API

A modular TypeScript, Express, and MongoDB API for creating events and booking seats.
Seat reservations run inside MongoDB transactions, so use a MongoDB replica set
(including for a local development database).

## Requirements

- Node.js 20+
- MongoDB replica set, or a MongoDB Atlas connection string

## Run locally

1. Install dependencies: `npm install`
2. Copy `.env.example` to `.env` and set `MONGODB_URI` and optionally `PORT`.
3. Start the API: `npm run dev`

Build with `npm run build`; run tests with `npm test`.

## Endpoints

- `POST /api/events` — JSON `{ "title": "Tech Summit", "date": "2030-01-01T10:00:00.000Z", "totalSeats": 100 }`
- `GET /api/events` — list events
- `POST /api/events/:id/book` — JSON `{ "name": "Sam", "email": "sam@example.com" }`

Invalid input returns `400`, a missing event returns `404`, and duplicate or
sold-out bookings return `409`.
