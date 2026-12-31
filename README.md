# InGames

**A social network for gamers.** Find a squad, host game lobbies, and chat with players who follow you back.

![Node.js](https://img.shields.io/badge/Node.js-22+-339933?logo=nodedotjs&logoColor=white)
![React](https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black)
![Express](https://img.shields.io/badge/Express-API-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-Mongoose-47A248?logo=mongodb&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-styling-06B6D4?logo=tailwindcss&logoColor=white)

---

## Features

### Profiles
- Games, skills, languages and certifications
- Avatar studio that turns your avatar into a sticker set
- Pinned posts and a two-column profile layout

### Social
- Followers and following, with follow requests
- **Bonds:** two players who follow each other are bonded, shown by a gradient ring around their picture
- Block users and get notifications

### Feed
- Posts with up to 10 photos or videos, shown in a swipeable frame without cropping
- Likes and threaded comments with @mentions, stickers, GIFs, images and voice notes

### Game events
- Live lobbies and scheduled games
- Join requests approved by the host
- Direct invitations to your bonds

### Chat and calls (bonds only)
- Direct messages and group chats
- Emojis, stickers, GIFs, images and voice messages
- Pin, clear and delete chats
- Voice calls using WebRTC

### Personalisation
- Controller-shaped interface
- Your own accent gradient, including rainbow

---

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite, Tailwind CSS, React Router |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | bcrypt, JSON Web Tokens in httpOnly cookies |
| Uploads | Multer, with file content checks for images and videos |
| Calls | WebRTC |
| Testing | `node:test`, mongodb-memory-server |

## Architecture

```
React (Vite)  ──HTTP──▶  Express API  ──Mongoose──▶  MongoDB
      │                       │
      │                       └──▶  local uploads folder
      └────────── WebRTC audio (peer to peer) ──────────▶  other players
```

---

## Getting started

### Requirements
- Node.js 22 or newer
- MongoDB, installed locally or on MongoDB Atlas

### 1. Clone
```bash
git clone https://github.com/JahnviPaliwal/InGame.git
cd InGame
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env    # then fill in the values below
npm run seed            # demo data. This DELETES existing data in the database
npm run dev
```

### 3. Frontend (in a second terminal)
```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

### Environment variables (`backend/.env`)

| Variable | Required | Purpose |
|---|---|---|
| `MONGO_URI` | Yes | Database connection string |
| `JWT_SECRET` | Yes | Signs login sessions (32 or more characters) |
| `DEMO_PASSWORD` | For demo data | Password for the demo accounts (8 or more characters) |
| `PORT` | No | API port, default 5000 |
| `CORS_ORIGIN` | No | Frontend address |
| `GIPHY_API_KEY` | No | Enables GIF search |

Generate a secret:
```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### Demo accounts
Seeding creates `demo`, `aarav`, `priya`, `rahul` and `neha` (all `@ingames.test`). They use the password you set in `DEMO_PASSWORD`. Log in as two of them in different browsers to try chat and calls.

---

## Scripts (run inside `backend/`)

| Command | What it does |
|---|---|
| `npm run dev` | Starts the API with auto-reload |
| `npm test` | Runs the API tests |
| `npm run seed` | Replaces all data with demo data |
| `node create-accounts.js` | Adds the demo accounts without deleting data |
| `node add-bonds.js` | Adds demo bonds to existing data |
| `node set-password.js <email> <password>` | Sets an account's password |
| `node migrate-split.js` | Upgrades an older database. Back it up first |

The first `npm test` run downloads a temporary MongoDB, so it needs internet access.

## Project structure

```
backend/
  controllers/   request logic
  middleware/    authentication, uploads, errors
  models/        database schemas
  routes/        API endpoints
  test/          API tests
frontend/
  src/
    api/         calls to the backend
    components/  reusable interface parts
    context/     shared state
    pages/       screens
```

## Security
- Passwords are stored as bcrypt hashes
- Sessions use httpOnly, SameSite cookies
- Sign-up and login are rate limited
- Bond rules are checked on the server
- Secrets stay in `.env`, which is not committed

## Limitations and roadmap
- [ ] Replace polling with Socket.IO for real-time chat
- [ ] Add message pagination
- [ ] Move uploads to cloud storage
- [ ] Add a TURN server for reliable calls
- [ ] Add frontend tests and CI

## AI assistance

I built InGames and used AI tools to help with parts of it, including interface changes, security fixes, tests and the data migration.

## Trademarks and affiliation

InGames is an independent, non-commercial student project. It is not affiliated with, endorsed by or sponsored by any game publisher, developer or platform. All game names, logos and artwork are trademarks or property of their respective owners and are used only to identify the games.

## Author

**Jahnvi Paliwal** · [GitHub](https://github.com/JahnviPaliwal)