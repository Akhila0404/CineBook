# CineBook

CineBook is a full-stack MEAN (MongoDB, Express.js, Angular, Node.js) cinema seat reservation web application. It allows moviegoers to browse daily film repertoires, select a screening time, pick seats from an interactive cinema hall layout, and complete a reservation. It also provides an employee reservation lookup view and an admin panel for managing movies, screening rooms, and seances.

---

## Features

- **Daily Repertoire (`/`):** Browse scheduled seances across a 7-day window, view movie titles and screening times.
- **Interactive Seat Selection:** View the cinema hall screen and row/column grid, distinguish available vs. already-reserved seats, and select multiple seats.
- **Reservation Checkout:** Submit customer details (`firstName`, `lastName`, `phoneNumber`, `email`) with validation and server-side double-booking prevention.
- **Check Reservations (`/reservations`):** Look up existing reservations by phone number, displaying customer name, movie title, screening time, and reserved seat coordinates.
- **Admin Panel (`/admin`):**
  - Add and delete movies (deleting a movie also removes its associated seances).
  - Add and delete cinema rooms (configuring room number, rows, and columns).
  - Schedule seances by selecting a movie, room, and multiple date/time slots, and delete seances (cleaning up associated seats).
- **User Authentication API (`/users/*`):** Backend endpoints for user registration, JWT-based authentication, and protected profile retrieval using `bcryptjs` and `passport-jwt`.

---

## Technology Stack

- **Frontend:** Angular 7 (`~7.0.0`), RxJS (`~6.3.3`), Bootstrap 4 (`^4.1.3`), `ngx-bootstrap` (`^3.0.1`), TypeScript (`~3.1.1`)
- **Backend:** Node.js, Express.js (`^4.16.3`), Mongoose (`^5.2.12`), Passport (`^0.4.0`), `passport-jwt` (`^4.0.0`), `jsonwebtoken` (`^8.3.0`), `bcryptjs` (`^2.4.3`), `dotenv` (`^16.4.5`)
- **Database:** MongoDB
- **Testing:** Node.js built-in test runner (`node --test`) + `mongodb-memory-server` for backend API integration tests; Karma + Jasmine for Angular unit tests

---

## Project Architecture & Folder Structure

```text
CineBook/
├── config/
│   ├── database.js          # MongoDB URI and JWT secret configuration (reads from env)
│   └── passport.js          # Passport JWT strategy
├── models/
│   ├── movie.js             # Movie schema & helpers
│   ├── reservation.js       # Reservation schema & phone lookup with populate()
│   ├── room.js              # Room schema (number, rows, columns)
│   ├── seance.js            # Seance schema (dates, movie, room, seats)
│   ├── seat.js              # Seat schema (date, row, column, isReserved)
│   └── user.js              # User schema & bcryptjs password hashing
├── routes/
│   ├── movies.js            # /movie/* endpoints
│   ├── reservations.js      # /reservation/* endpoints
│   ├── rooms.js             # /room/* endpoints
│   ├── seances.js           # /seance/* endpoints
│   ├── seats.js             # /seats/* endpoints (including /reserve)
│   └── users.js             # /users/* auth endpoints
├── test/
│   └── api.test.js          # Backend API integration tests (in-memory MongoDB)
├── frontCineBook/            # Angular 7 frontend application
│   ├── node24-shim.js       # Node.js 17+/24 compatibility shim for Angular 7 CLI
│   ├── run-ng.js            # Cross-platform Angular CLI wrapper
│   └── src/app/
│       ├── classes/         # TypeScript models (Movie, Room, Seance, Seat)
│       ├── components/      # Home, AdminPanel, CheckReservations, SeanceSeatsInfo,
│       │                    # ReservationPersonInfo, Success, Navbar, Footer
│       └── services/        # DBConnectionService, MovieService, RoomService, SeanceService
├── .env.example             # Example environment variables
├── index.js                 # Express server entry point
└── package.json             # Backend dependencies and scripts
```

---

## Prerequisites

- **Node.js** (v10+ or modern LTS such as v20/v24 — `frontCineBook/run-ng.js` handles Node 17+ OpenSSL and `http_parser` compatibility automatically)
- **npm**
- **MongoDB** (a local `mongod` instance or a remote MongoDB Atlas connection string)

---

## Installation & Setup

### 1. Clone the repository

```bash
git clone https://github.com/Akhila0404/CineBook.git
cd CineBook
```

### 2. Configure Environment Variables

Copy `.env.example` to `.env` in the repository root and update the values as needed:

```bash
cp .env.example .env
```

| Variable      | Default                        | Description                                |
|---------------|--------------------------------|--------------------------------------------|
| `PORT`        | `8080`                         | Port the Express backend listens on        |
| `MONGODB_URI` | `mongodb://localhost:27017/CineBook` | MongoDB connection string             |
| `JWT_SECRET`  | `pojaponskujakotako`           | Secret key used to sign JWT tokens         |
| `CORS_ORIGIN` | `http://localhost:4200`        | Comma-separated allowed frontend origin(s) |

### 3. Database Configuration

Ensure a MongoDB instance is running and reachable at the `MONGODB_URI` configured in `.env`. Collections (`movies`, `rooms`, `seances`, `seats`, `reservations`, `users`) are created automatically by Mongoose on first write.

### 4. Backend Setup

From the repository root:

```bash
npm install
npm start
```

The backend API server starts on `http://localhost:8080` (or the `PORT` specified in `.env`).

### 5. Frontend Setup

From `frontCineBook/`:

```bash
cd frontTCinema
npm install --legacy-peer-deps
npm start
```

The Angular development server starts on `http://localhost:4200`.

> **Note for Node.js 17+ / 24+:** `frontCineBook/package.json` scripts invoke `node run-ng.js`, which automatically sets `--openssl-legacy-provider` and loads `node24-shim.js` so Angular 7 CLI runs cleanly without manual environment variable setup.

---

## API Endpoints

Base URL: `http://localhost:8080`

### Health
- `GET /` — Returns `{ "status": "ok", "message": "CineBook API is running" }`.

### Movies (`/movie`)
- `GET /movie/all` — List all movies.
- `POST /movie/add` — Add a movie (`{ title, productionYear, director }`).
- `DELETE /movie/remove` — Delete a movie (`{ id }`).

### Rooms (`/room`)
- `GET /room/getRooms` — List all rooms.
- `POST /room/getRoom` — Get a single room (`{ roomID }`).
- `POST /room/add` — Add a room (`{ number, rows, columns }`).
- `DELETE /room/remove` — Delete a room (`{ number }`).

### Seances (`/seance`)
- `GET /seance/all` — List all seances.
- `POST /seance/add` — Create a seance and generate its seats (`{ room: { id, rows, columns }, movie: { id }, dates: [...] }`).
- `POST /seance/remove` — Delete a single seance and its seats (`{ seanceId }`).
- `DELETE /seance/remove` — Delete multiple seances and their seats (`{ seances: [id, ...] }`).

### Seats & Reservations (`/seats`, `/reservation`)
- `GET /seats/all` — List all seats.
- `POST /seats/getseats` — Fetch specific seats by IDs (`{ seats: [id, ...] }`).
- `POST /seats/reserve` — Reserve seats and create a reservation (`{ seance, seats: [id, ...], personInfo: { firstName, lastName, phoneNumber, email } }`). Rejects already-reserved seats.
- `GET /reservation/all` — List all reservations.
- `POST /reservation/get` — Look up reservations by phone number (`{ phoneNumber }`), populated with seance, movie, and seats.

### Users (`/users`)
- `POST /users/register` — Register a user (`{ firstName, lastName, email, phoneNumber, password }`).
- `POST /users/authenticate` — Authenticate and receive a JWT (`{ email, password }`).
- `GET /users/profile` — Get the authenticated user's profile (requires `Authorization: bearer <token>` header).

---

## Running Tests

### Backend Integration Tests
Runs against an isolated in-memory MongoDB instance (`mongodb-memory-server`) — no external MongoDB required:

```bash
npm test
```

### Frontend Build & Unit Tests
From `frontCineBook/`:

```bash
npm run build
npm test
```

---

## Deployment

1. **Build the frontend:**
   ```bash
   cd frontTCinema
   npm run build
   ```
   This outputs production assets to `frontCineBook/dist/frontCineBook/`.
2. **Configure production environment:**
   Set `PORT`, `MONGODB_URI` (e.g., MongoDB Atlas), `JWT_SECRET`, and `CORS_ORIGIN` on your hosting platform.
3. **Run the backend:**
   ```bash
   npm start
   ```
   Serve the built Angular `dist/frontCineBook/` static files via a web server (Nginx, CDN, or Express static middleware) pointing API requests to the backend URL.
