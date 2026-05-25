<div align="center">

# WanderLust

**Discover and share places to stay across India** — a full-stack web app for browsing travel listings, posting your own stays with photos, and leaving reviews.

[![Node.js](https://img.shields.io/badge/Node.js-24-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Express](https://img.shields.io/badge/Express-5-000000?style=for-the-badge&logo=express&logoColor=white)](https://expressjs.com/)
[![MongoDB](https://img.shields.io/badge/MongoDB-Atlas-47A248?style=for-the-badge&logo=mongodb&logoColor=white)](https://www.mongodb.com/)
[![License](https://img.shields.io/badge/License-ISC-blue?style=for-the-badge)](#license)

</div>

---

## Overview

WanderLust is a **stay-listing platform** built with **Express** and **server-rendered EJS views**. Users can sign up, log in, create listings with **Cloudinary-hosted images**, edit or delete their own listings, and add **star ratings & reviews** on any listing. Sessions are stored in **MongoDB** so logins persist reliably across restarts.

```mermaid
flowchart LR
  subgraph client [Browser]
    UI[EJS + Bootstrap UI]
  end
  subgraph server [Express]
    R[Routes / Controllers]
    M[Middleware: Auth, Joi, Ownership]
  end
  subgraph data [Data & Media]
    DB[(MongoDB Atlas)]
    CDN[Cloudinary]
  end
  UI --> R --> M --> DB
  R --> CDN
```

---

## Features

| Area | What you get |
|------|----------------|
| **Listings** | Browse all stays; view detail pages with owner info |
| **CRUD** | Create, read, update, delete listings *(create/edit/delete require login; only the owner can modify)* |
| **Images** | Upload listing photos via **Multer** → **Cloudinary** (`png`, `jpg`, `jpeg`) |
| **Reviews** | Logged-in users can post 1–5 star reviews with comments; authors can delete their own reviews |
| **Auth** | **Passport.js** local strategy (`username` + `password`); **passport-local-mongoose** for secure password hashing |
| **Sessions** | **express-session** with **connect-mongo** — sessions live in the same MongoDB cluster |
| **UX** | **connect-flash** success/error messages; redirect back to the page you wanted after login |
| **Validation** | **Joi** schemas for listings and reviews on the server |

---

## Tech Stack

- **Runtime:** Node.js `24.x` (see `engines` in `package.json`)
- **Framework:** Express 5
- **Database:** MongoDB (Atlas) via Mongoose
- **Views:** EJS with **ejs-mate** layouts (`views/layouts/boilerplate.ejs`)
- **UI:** Bootstrap 5, Font Awesome, custom CSS (`public/css/`)
- **Auth:** Passport (local), sessions in MongoDB
- **Uploads:** Multer + Cloudinary storage

---

## Project Structure

```
WanderLust/
├── app.js                 # App entry: DB, session, passport, routes, error handling
├── cloudConfig.js         # Cloudinary + Multer storage config
├── middleware.js          # isLoggedIn, isOwner, validateListing/Review, isReviewAuthor
├── schema.js              # Joi validation for listings & reviews
├── models/                # User, Listing, Review (Mongoose)
├── controllers/           # Route logic (listings, users, reviews)
├── routes/                # listing, user, review routers
├── views/                 # EJS pages & partials (navbar, flash, footer)
├── public/                # Static assets (CSS, JS)
├── utils/                 # ExpressError, wrapAsync
└── init/                  # Optional local seed script (see below)
```

---

## Prerequisites

- [Node.js](https://nodejs.org/) **24.x** (recommended; matches `package.json` engines)
- A [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) cluster (connection string for the app)
- A [Cloudinary](https://cloudinary.com/) account (cloud name + API key + API secret)

---

## Environment Variables

Create a **`.env`** file in the project root. In **non-production**, `dotenv` loads it automatically (`app.js`).

| Variable | Purpose |
|----------|---------|
| `ATLASDB_URL` | MongoDB connection string (same DB used for app data and session store) |
| `SECRET` | Session secret (also used by `connect-mongo` crypto) — use a long random string |
| `CLOUD_NAME` | Cloudinary cloud name |
| `CLOUD_API_KEY` | Cloudinary API key |
| `CLOUD_API_SECRET` | Cloudinary API secret |

**Production:** set these in your host’s environment; do not commit `.env`.

---

## Installation

```bash
git clone <your-repo-url>
cd WanderLust
npm install
```

---

## Running the App

From the project root:

```bash
node app.js
```

The server listens on **port `8080`**. Open [http://localhost:8080/listings](http://localhost:8080/listings) — the main listing index is under `/listings`.

For development with auto-restart (already a dependency):

```bash
npx nodemon app.js
```

---

## Routes (Quick Reference)

| Method | Path | Notes |
|--------|------|--------|
| GET | `/listings` | All listings |
| GET | `/listings/new` | New listing form *(login required)* |
| POST | `/listings` | Create listing *(login + validation + image upload)* |
| GET | `/listings/:id` | Listing detail + reviews |
| GET | `/listings/:id/edit` | Edit form *(owner only)* |
| PUT | `/listings/:id` | Update *(owner only)* |
| DELETE | `/listings/:id` | Delete *(owner only)* |
| POST | `/listings/:id/reviews` | Add review *(login)* |
| DELETE | `/listings/:id/reviews/:reviewId` | Delete review *(author only)* |
| GET/POST | `/signup`, `/login` | Registration and login |
| GET | `/logout` | Log out |

Unmatched routes return a simple **404**; thrown errors render `views/error.ejs`.

---

## Optional: Sample Data (`init/`)

The `init/` folder contains a script that seeds listings from `init/data.js`. It is meant for **local MongoDB** (`mongodb://127.0.0.1:27017/wonderlust`) and assigns a fixed `owner` id — **adjust that id and connection string** before running if you use it. It is **not** wired into `npm` scripts by default.

```bash
node init/index.js
```

Use only if you understand your local DB setup and owner user id.

---

## Security Notes

- Passwords are hashed via **passport-local-mongoose**; never store plain passwords.
- Keep `SECRET` and Cloudinary credentials private.
- Session cookies are configured with `httpOnly` and a **7-day** `maxAge` in `app.js`.

---

## Author

**Vansh-Kady**

---

## License

This project is licensed under the **ISC** License — see `package.json`.
