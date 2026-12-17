# Nivaas

A room rental website for India, where tenants book rooms, PGs, flats and houses directly from their owners, without brokerage.

Built with React, Express, Socket.IO and MongoDB.

| Home | Listing |
| --- | --- |
| ![Home page](docs/home.jpg) | ![Listing page](docs/listing.jpg) |
| **Owner dashboard** | **Booking** |
| ![Owner dashboard](docs/dashboard.jpg) | ![Booking page](docs/booking.jpg) |

## Features

**Tenants**

- Search and filter listings by city, type, price and amenities
- Request a booking, with booked dates and the owner's minimum and maximum stay checked
- Follow a booking from request to check-out, cancel it, and review the stay
- Save listings to a wishlist

**Owners**

- List a property with photos, house rules, pricing and nearby places
- Edit or delete listings, and choose which photos to keep
- Accept or reject requests, and mark stays as completed
- See earnings and billing, and download receipts as PDF

**Live, without refreshing the page**

- Owners see a booking request the moment it is sent, and tenants see the answer the moment it is given
- Tenants and owners can chat about a listing, with unread counts and "Seen"

**Behind the scenes**

- Two people cannot book the same dates, even if they ask at the same moment
- Prices are always calculated on the server
- Repeated failed logins are limited
- Automated tests cover bookings, accounts, listings, notifications and chat

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express 5, Mongoose, JWT, Multer |
| Realtime | Node.js, Socket.IO (WebSockets), Mongoose, JWT |
| Services | MongoDB, Cloudinary (photos), OpenStreetMap (locations) |

## Run it on your computer

You need [Node.js](https://nodejs.org) 22 or newer and [MongoDB](https://www.mongodb.com/try/download/community) running locally. Photo uploads also need a free [Cloudinary](https://cloudinary.com) account.

**1. Backend**

```bash
cd backend
npm install
cp .env.example .env    # then fill in the values
npm run seed            # optional: adds demo accounts and listings
npm run dev
```

**2. Realtime app**, in a second terminal

```bash
cd realtime
npm install
cp .env.example .env    # then fill in the values
npm run dev
```

`ACCESS_TOKEN_SECRET` and `REALTIME_SECRET` must be the same here and in `backend/.env`. Without this app the site still works, but chat is off and notifications wait for the next page load.

**3. Frontend**, in a third terminal

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Open http://localhost:5173. If Vite picks another port, set `CORS_ORIGIN` in `backend/.env` to match.

### Demo accounts

Added by `npm run seed`, all with the password `demo12345`. Use them only on your own computer. `npm run seed:remove` deletes them.

| Username | Role |
| --- | --- |
| `demo_owner` | Owner |
| `demo_owner2` | Owner |
| `demo_tenant` | Tenant |

## Tests

Run these in `backend/` and again in `realtime/`:

```bash
npm test
```

The tests need MongoDB running. They use their own databases and leave your data alone.

## Project structure

```
backend/
  src/
    controllers/    what each API route does
    middlewares/    login check, uploads, rate limits, errors
    models/         MongoDB schemas
    routes/         API addresses
    utils/          dates, availability, Cloudinary, geocoding
  scripts/seed.js   demo data
  test/

realtime/
  src/
    app.js          WebSocket sign-in, and pushing notifications
    chat.js         conversations and messages
    models.js
  test/

frontend/src/
  api/              calls to the backend
  components/       grouped by feature: auth, booking, dashboard, payment, property...
  constants/        dropdown options and labels
  context/          the signed-in user, notifications and chats
  hooks/            shared React state
  pages/            one file per page
  styles/
  utils/
```

### How live updates work

1. A booking changes. The backend saves a notification for the other person, then tells the realtime app.
2. The realtime app sends it over a WebSocket to every tab that person has open.
3. The page shows a pop-up and reloads its bookings.

Chat messages go straight to the realtime app, which saves them and sends them to both people. After a lost connection, the page reconnects and fetches what it missed.

## Not finished yet

- **Payments are simulated.** No money moves. A real gateway such as Razorpay is planned.
- Some buttons show "coming soon", such as two-factor login.
