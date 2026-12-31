# InGames

A social network for gamers: find a squad, host game events and chat with the people you play with.

## Features
- **Accounts:** sign up and log in with hashed passwords (bcrypt) and an httpOnly JWT cookie
- **Profiles:** games, skills, avatar studio, stickers, pinned posts
- **Followers and bonds:** follow requests; two people who follow each other are *bonded*
- **Events:** live lobbies and scheduled games, join requests, invites to bonds
- **Chat:** bonds-only direct messages and groups, voice notes, GIFs, images, voice calls (WebRTC)
- **Feed:** posts, likes, threaded comments with media and @mentions
- **Theme:** pick your own accent gradient

## Tech stack
React 18, Vite, Tailwind CSS, React Router · Node.js, Express, MongoDB (Mongoose) · node:test

## Run it locally
You need Node.js 22 or newer and MongoDB.

```bash
cd backend
npm install
cp .env.example .env      # set JWT_SECRET
npm run seed              # demo data; deletes existing data
npm run dev
```

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

Demo login: `demo@ingames.test` / `demo1234`. Never seed a public deployment.

Generate a secret with `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"`.

| Variable | Purpose |
|---|---|
| `MONGO_URI` | Database connection string |
| `JWT_SECRET` | Signs sessions (32+ characters, required) |
| `CORS_ORIGIN` | Frontend address |
| `GIPHY_API_KEY` | Optional, enables GIF search |

### Demo logins (made by `npm run seed` or `node create-accounts.js`)
| Email | Password |
|---|---|
| demo@ingames.test | demo1234 |
| aarav@ingames.test | aarav@2026 |
| priya@ingames.test | priya@2026 |
| rahul@ingames.test | rahul@2026 |
| neha@ingames.test | neha@2026 |

Upgrading an existing database: back it up, then run `node migrate-split.js` once in `backend/`.

## Tests
```bash
cd backend
npm test
```
The first run downloads a temporary MongoDB, so it needs internet access.

## Structure
```
backend/   models, controllers, routes, middleware, utils, test
frontend/  src/api, components, context, pages, hooks, utils
```

## Known limitations
- A chat loads its whole history at once; there is no paging yet.
- Chat, calls and notifications update by polling.
- Uploads are stored on the server's disk.
