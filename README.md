# Nivaas

A room rental website for India, where tenants book rooms, PGs, flats and houses directly from their owners, without brokerage.

Built with React, Express and MongoDB.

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

**Behind the scenes**

- Two people cannot book the same dates, even if they ask at the same moment
- Prices are always calculated on the server
- Repeated failed logins are limited
- Automated tests cover bookings, accounts and listings

## Tech stack

| Part | Tools |
| --- | --- |
| Frontend | React 19, Vite, React Router, Axios, Tailwind CSS |
| Backend | Node.js, Express 5, Mongoose, JWT, Multer |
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

**2. Frontend**, in a second terminal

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

```bash
cd backend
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

frontend/src/
  api/              calls to the backend
  components/       grouped by feature: auth, booking, dashboard, payment, property...
  constants/        dropdown options and labels
  context/          the signed-in user
  hooks/            shared React state
  pages/            one file per page
  styles/
  utils/
```

## Not finished yet

- **Payments are simulated.** No money moves. A real gateway such as Razorpay is planned.
- Some buttons show "coming soon", such as messaging and two-factor login.
