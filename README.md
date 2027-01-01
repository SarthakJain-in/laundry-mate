# Laundry Mate

Laundry booking app: React + Vite frontend, Express + MongoDB backend.

## Requirements

- Node.js 20.19+ or 22.12+
- MongoDB running on `127.0.0.1:27017`

## First-time setup

```
cd backend
npm install
```

Copy `backend/.env.example` to `backend/.env` and set `JWT_SECRET` (the file shows how to generate one).

```
cd frontend
npm install
```

## Run

Use two terminals:

```
cd backend
npm run dev
```

```
cd frontend
npm run dev
```

Open http://localhost:5173. The services and chatbot answers are added to the database on first start.

- Log in: http://localhost:5173/login. The owner gets the admin dashboard, customers get the customer app.
- New customers: http://localhost:5173/signup
- First-time owner setup: http://localhost:5173/owner/setup (works once, until an owner exists)

## Other commands

| Folder | Command | What it does |
|---|---|---|
| backend | `npm run seed:demo` | Adds or resets test accounts and orders (logins are in `TEST_LOGINS.md`) |
| backend | `npm test` | API tests, on a separate `laundry_mate_test` database that is deleted afterwards |
| frontend | `npm run build` | Production build in `dist/` |
| frontend | `npm run lint` | Code checks |

## Structure

```
backend/src
  routes/       API endpoints
  models/       MongoDB schemas
  middleware/   Login checks and rate limits
  db.js         Connection and starting data
frontend/src
  pages/        Screens (owner/ for the owner dashboard)
  components/   Layout, chatbot, shared UI
  context/      Logged-in user and owner
```

## Before using it for real customers

- UPI, card and wallet top-ups are demo only. No payment gateway is connected.
- Create the owner account before the site is public, because the first visitor to `/owner/setup` can claim it.
- Serve it over HTTPS with `NODE_ENV=production`, and send `/api` to the backend from the same domain as the frontend.
