# LinkNet — Gamer Profile Network

A MERN social platform for gamer profiles, pivoted from an earlier professional-network layout.
A profile shows your name, a one-line tag (e.g. "Valorant · 3 yr"), an uploaded profile photo with
an optional **decorative frame** (static or animated), **multiple cycling banner images**, a row of
small game icons, a **Games** log (each game you play, your level, and a screenshot), your
**gaming skills**, a **network graph** visualizing who follows you and who you follow, **all your
posts**, and **Competitions & Leagues** / **Achievements** you've logged (Education was removed).
There's also a **Status/Story** feature — WhatsApp-style text or photo statuses that disappear
after 24 hours, shown in an Instagram-style story tray at the top of the feed and as a tappable
ring around someone's profile photo. Also covers **Jobs** — now two very different posting types,
**Call Freely** (need players right now or later today/tomorrow) and **Bootcamp/Tournament** (a
proper event posting) — **Feed** (with image/GIF comments), a full-page **Discord-style Chat**
(photo/video/audio/file attachments, voice
recording, live camera capture, emoji, @mentions, replies, per-chat custom backgrounds, group
chats, message requests, block, delete/clear, and voice calls), **People search**, **Follow** (with
viewable followers/following lists), and a **Settings** page with a light/dark theme switch. Still
no authentication — everything runs as one mock "logged in" user until that's added later.

## Design

The UI moved off a literal LinkedIn look intentionally. The whole visual language is built from a
few shared primitives, so this was a styling pass over `Card`/`Button`/`Navbar`/`index.css` — no
page logic changed.

- **Shape signature**: every panel (`Card`) is a sharp, unrounded rectangle with a bold 4px
  colored left edge instead of a soft all-around-rounded card — a HUD/scoreboard panel instead of
  a corporate one. Buttons match with sharp corners and a tactile hover-lift. Badges stay fully
  pill-shaped on purpose, as a deliberate contrast: sharp = structure, pill = status/tag.
  A first pass at this used `clip-path` to cut a corner off every card, which turned out to be a
  real bug, not just a subtle look: `clip-path` clips *everything* inside the element, including
  non-portal dropdowns and popovers rendered inside it — it silently broke things like a post's
  "⋯" edit/delete menu. The fix was to drop `clip-path` entirely in favor of the border-based
  signature above (which can't clip anything), and to make `StoryViewer` render through a React
  portal (`createPortal`, same pattern `Modal` already used) since it's a full-screen overlay that
  should never be nested inside a clipped or `overflow`-constrained ancestor in the first place.
- **Texture**: a faint dot-grid sits behind the whole page (a radial-gradient repeated every 22px,
  6% opacity) — a blueprint/graph-paper texture instead of flat corporate grey, subtle enough to
  never compete with content.
- **Type**: `Chakra Petch` (angular, technical) for every heading, `Inter` for body copy (stays
  quiet and legible across dense screens like chat and forms), `IBM Plex Mono` for stat numbers,
  timestamps, and ids — reinforcing the scoreboard feel wherever data shows up.
- **Color**: the existing `canvas`/`paper`/`ink`/`brand` tokens (see below) are joined by one new
  accent, `signal` — a teal reserved *only* for "this is live right now" (an active voice channel,
  a story ring, a recording indicator), never used decoratively. Color carries meaning instead of
  just matching a palette.
- **Navigation**: the top bar became a persistent icon rail on the left (desktop) / bottom tab bar
  (mobile) — both fixed, both reading off the same `NAV_ITEMS` list in `Navbar.jsx`, both with a
  bold 4px brand-colored edge and a solid-fill active state (not a subtle underline) so the current
  section is unmistakable at a glance. A persistent icon dock is about as far from a LinkedIn top
  bar as a nav can get while staying just as usable.

## Stack

- **MongoDB** + **Mongoose** — plain schemas, no ORM abstraction on top
- **Express** + **Node.js** — plain JavaScript, no TypeScript
- **React** + **Vite** — plain JavaScript, `useState`/`useEffect` for data fetching (no state library)
- **Tailwind CSS** for styling

## Project structure

```
linkedin-mern/
├── backend/
│   ├── models/       User, Post, Job, Application, MessageRequest, Conversation, CallSignal, Status
│   ├── controllers/  one file per resource
│   ├── routes/       one file per resource
│   ├── middleware/   mockAuth, errorHandler, upload (multer)
│   ├── seed.js        creates 20 users, 50 jobs, 100 posts, a follow graph, a few sample chats
│   └── server.js
└── frontend/
    └── src/
        ├── api/          plain axios functions, one file per resource
        ├── components/   common/, profile/, jobs/, feed/, people/, chat/, status/
        ├── pages/        FeedPage, JobsPage, JobDetailsPage, ProfilePage, ChatPage, PeoplePage, SettingsPage
        ├── context/      OwnProfileContext (loads the mock user once, shares it)
        └── layouts/       MainLayout (padded column) + ChatLayout (full-bleed, for /chat)
```

A few things kept intentionally simple:

- **Profile sections are embedded, not separate collections.** Games, education, skills,
  projects, certifications, and languages only ever get read/written together with the profile, so
  they live as sub-documents on the `User` model instead of their own tables with joins.
- **The profile pivoted from "professional" to "gamer."** What used to be a work-experience list
  (company/role/dates) is now a `games` log: game name, skill level (Beginner → Professional), an
  optional screenshot, and free-text notes. The headline is just a free-text field, but seeded data
  follows a "`{Game} · {X} yr`" convention (e.g. "Valorant · 3 yr") to match the intended profile
  style. The small square icons next to the avatar reuse each logged game's screenshot as its
  "icon" rather than hot-linking real game logos, which would be a licensing/reliability risk for a
  demo app. Education was dropped entirely, replaced with **Competitions & Leagues** (tournaments/
  leagues played, placement, organizer) and **Achievements** (titles/awards/milestones) — both
  embedded sub-documents on `User`, same pattern as everything else on the profile. Visiting any
  profile — your own or someone else's — also shows every post that person has made, via the same
  `PostsSection` component used by both the profile page and Settings' "Your posts."
- **Jobs became gaming-recruitment posts, not job listings.** The old professional fields
  (company, salary, employment type) are gone; every posting now has a `category` of either
  `quick-call` ("I need N players, right now or later today/tomorrow — 24-hour clock, your choice
  of time") or `event` (a bootcamp/tournament/championship — sponsor, online/offline venue,
  eligibility). Both categories require at least one language and allow an optional description —
  languages are enforced both client-side (can't submit without one) and server-side (a Mongoose
  validator plus an explicit check in the controller). The "Easy Apply"/"Message Request" actions
  from the original job-board design still exist underneath, just relabeled and reshaped per
  category: quick-calls get a lightweight "Join Now" (no resume field, just an optional note),
  events get a fuller "Register" (resume stays optional, since not every tournament needs one).
  Every job now also tracks `postedBy`, so cards/detail pages link back to whoever posted it —
  the original schema had no ownership concept at all.
- **The network graph is a plain radial SVG layout, not a physics simulation.** The profile owner
  sits in the center; up to 30 followers/following are placed evenly around them in a circle, with
  a line color/style per relationship (solid brand = you follow them, dashed muted = they follow
  you, thicker brand = mutual). This intentionally skips a force-directed layout (e.g. d3-force) —
  it would look "more like a real graph" but adds a dependency and a physics tick loop for a profile
  page widget that just needs to communicate who's connected to whom.
- **Comments and likes live on the `Post` document**, and **chat messages live on the
  `Conversation` document** — same reasoning: they're never read or written independently of their
  parent, so there's no separate `Comment`/`Like`/`Message` collection to look up.
- **Chat has no websockets.** The open conversation polls the API every few seconds for new
  messages — simple and good enough for a demo, without adding Socket.IO.
- **Chat got a full rich-messaging pass**, all built on the same embedded-message pattern:
  - **Attachments are any file type** (photos, GIFs, video, audio, generic files) via a
    dedicated `/api/uploads/file` endpoint — unlike the image-only `/api/uploads/image` used
    for posts/comments/game screenshots, this one is capped only by size (50MB), and the server
    derives a coarse `image`/`video`/`audio`/`file` kind from the mimetype so the bubble knows how
    to render it (`<img>`, `<video>`, `<audio>`, or a generic file chip with a download link).
  - **Voice notes and live camera photos** reuse that same upload endpoint — a voice note is just
    a `MediaRecorder`-captured `audio/webm` blob, and a camera photo is a canvas snapshot from
    `getUserMedia` turned into a `File` — both get uploaded and attached exactly like a picked file.
  - **Emoji picker** is a small curated grid (no external library/dependency), organized into a
    few categories including a gaming-flavored one.
  - **Replies** store just the replied-to message's own `_id` on the new message (`replyTo`) —
    since messages are subdocuments, not a separate collection, resolving that into a quoted
    preview means scanning the same conversation's message array, not a query. That resolution
    happens against the *full* history (before the "clear chat" filter), so a reply still shows
    context even if you'd cleared the original message from your own view.
  - **@mentions** are click-to-insert from a small autocomplete (typing `@` filters the current
    conversation's other participants) rather than free-text parsing — the composer tracks which
    user ids got inserted and sends them alongside the message, so highlighting mentioned names in
    the rendered bubble doesn't need any text parsing either.
  - **Timestamps are always visible** under each bubble; there's deliberately **no read/seen
    indicator** anywhere, per how this was specified.
  - **Chat backgrounds are a personal, local preference** — saved to `localStorage` per
    conversation id, not synced to the server. It's a per-device display preference, not data the
    other participant needs to see, so it didn't need a backend field or an API call.
- **Chat is a full page, not a card embedded in the normal layout.** It gets its own `ChatLayout`
  (no max-width, no padding, fixed to the viewport height minus the navbar) instead of the padded,
  centered `MainLayout` every other route uses — the conversation list is a fixed-width left
  column and the message pane fills the rest, both scrolling independently, Discord-style.
- **Statuses are a separate, self-expiring collection, not embedded on `User`.** Unlike every other
  profile section (games, skills, competitions...), a status is genuinely temporary, so it lives in
  its own `Status` collection with a 24-hour TTL index — MongoDB deletes expired ones on its own,
  no cron job. The feed's story tray covers yourself plus everyone you follow; opening someone's
  profile fetches just their statuses on demand, which is also what powers the tappable gradient
  ring around their photo — the status is genuinely only visible "whenever we click on their
  profile" (or their story-tray entry), never pushed anywhere else.
- **Profile photo and banners are real uploads now, multiple banners cycle automatically.** Both
  went from a pasted URL to the same `uploadsApi.uploadImage` flow used elsewhere. Banners are now
  `bannerUrls: [String]` instead of a single URL — with more than one, the profile header
  auto-advances between them every 4 seconds with small dot indicators, Telegram's multi-wallpaper
  idea without needing a whole wallpaper editor.
- **Avatar frames are CSS decorations, not uploaded assets.** `avatarFrame` is just an enum
  (`gold`/`gradient`/`spin`/`pulse`) rendered by a small `AvatarFrame` component — "spin" layers a
  rotating conic-gradient ring *behind* a static avatar (so the ring rotates, never the photo
  itself), "pulse" is a CSS glow animation, "gold"/"gradient" are static rings. No frame images to
  store or manage, and new frames are just a new CSS treatment away.
- **New 1:1 chats are message requests, like Instagram/LinkedIn.** Messaging someone for the first
  time creates a `pending` conversation; the recipient has to Accept or Decline before they can
  reply, though the person who started it can keep messaging while it's pending. Declining deletes
  the conversation outright — there's nothing worth keeping around once it's rejected. Groups skip
  this entirely: being added to a group is the "acceptance", no request step.
- **Delete vs. clear are different operations, per-user.** Deleting a chat only hides it from *your*
  list (`deletedFor`) — the other participant(s) still have it, and if they message you again it
  quietly reappears in your inbox, the same way most chat apps behave. Clearing a chat
  (`clearedFor`) keeps the conversation but hides messages from before you cleared it, only for you
  — nothing is actually deleted from the document, so it doesn't affect anyone else's view.
- **Blocking is one-directional**, same shape as follow: it lives in a `blockedUsers` array on the
  blocker's own user document. A block in either direction stops both people from messaging each
  other or starting a new chat, and hides the blocker from the blockee's search/suggestions (but not
  the other way around — you can still find and unblock someone you've blocked).
- **Voice calls are real WebRTC, not a simulation** — but signaling (who's calling whom, the
  SDP offers/answers and ICE candidates two browsers need to open a direct audio connection) is
  relayed through polling our own REST API (`CallSignal`, a short-lived queue with a 5-minute TTL
  index) instead of a websocket, consistent with how chat messages work here. It's a full mesh for
  group calls — every participant connects directly to every other participant, fine for a handful
  of people, not built to scale to large calls. There's a public STUN server but **no TURN server**,
  so calls between two very restrictive networks (some corporate/mobile NATs) may not connect; a
  production deployment would add one.
- **Group chats have a persistent, joinable voice channel, not just a personal call toggle.** The
  conversation's `call` state (who's currently in it) already came back on every poll of the
  conversation, so a group member sees a "Voice channel active — Alice, Bob [Join]" banner the
  moment someone starts one, even if they never opened the call panel themselves — matching the
  "anybody can join" behavior of a Discord voice channel. 1:1 chats keep the simpler "Call" toggle
  since there's only ever one other person to ring.
- **Follow is one-way, not a mutual "connection."** Following someone doesn't need their approval —
  it just pushes their id onto your `following` array and yours onto their `followers` array. No
  request/accept/decline flow, no connection-degree logic. Liking and commenting on a post were
  already open to anyone regardless of follow status, so nothing changed there — follow only adds
  the follower/following counts and the Follow button itself.
- **Post and comment images/GIFs are real file uploads**, not pasted URLs. A generic
  `POST /api/uploads/image` endpoint (used by both the post composer and the comment composer)
  accepts JPG/PNG/GIF up to 8MB, saves it to local disk (same pattern as Easy Apply's resume
  upload), and hands back a URL that gets stored in the post/comment's `images` array — the rest of
  the app just treats that URL like any other image link. A comment's text is optional as long as
  it has at least one attached image, since an images-only comment is valid. Unlike post images
  (which render at their own aspect ratio), comment images render as small, fixed 64×64 cropped
  squares in a wrapping row — TikTok-style small thumbnails rather than full-size media, so a
  comment with photos never balloons in height; clicking one still opens the original at full size
  in a new tab.
- **Followers/following lists are read straight off the array on the `User` document**, sliced for
  pagination server-side rather than added as a separate collection — there's no need for anything
  fancier at this scale, and it means follow/unfollow doesn't have to keep a second collection in
  sync.
- **Settings doubles as an account hub, not just toggles.** It reuses existing pieces — the same
  `PostCard` used in the feed shows "Your posts" (edit/delete work identically there), and the same
  followers/following data backs both the profile page's popup and Settings' inline tabs — rather
  than building parallel one-off views for each.
- **Deleting your account is a real cascade, not just marking a flag.** It removes the user's posts,
  pulls their id out of every other post's likes/comments, their own applications and message
  requests, any 1:1 chats they were part of, and their id from everyone's
  following/followers/blockedUsers arrays and every group's participant list — then deletes the user
  document itself. Because there's no login screen in this base layer, "deleting your account" just
  hands the mock session to a different seeded user afterward (see `mockAuth.resetMockUserCache`) —
  a real deployment would instead log the person out.
- **No React Query, Redux, or similar.** Each page fetches what it needs with `useEffect` and keeps
  it in `useState`. The only shared state is the mock logged-in user's profile (`OwnProfileContext`),
  which is loaded once and reused by the navbar, sidebar, and post composer.
- **Light/dark theming is four CSS variables, not per-component `dark:` classes.** `canvas` (page
  background), `paper` (card/surface background), `ink` (text/borders/icons — dark in light mode,
  light in dark mode, used at every opacity like `text-ink/60`), and `brand-*` (the brown accent)
  are defined as CSS custom properties in `index.css`, once for `:root` and once for `.dark`, and
  wired into Tailwind as colors in `tailwind.config.js`. Every component just uses `bg-canvas`,
  `text-ink/70`, `bg-brand-500`, etc. — toggling the `dark` class on `<html>` (via `ThemeContext`)
  re-themes the entire app at once. The one exception is a couple of genuinely fixed-black overlays
  (the modal backdrop, the "remove image" button on photo thumbnails) — those sit on top of
  arbitrary photo content or dim the whole screen, so they stay literal black in both themes on
  purpose. Theme choice is saved to `localStorage` and read by an inline script in `index.html`
  before React mounts, so there's no flash of the wrong theme on reload.

## Setup

### 1. Prerequisites

- Node.js 18+
- MongoDB running locally (`mongod`) or a free MongoDB Atlas cluster — a plain standalone MongoDB
  works fine here (no replica set needed, unlike some ORMs).

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env        # edit MONGO_URI if not using the local default
npm run seed                 # creates 20 users, 50 jobs, 100 posts
npm run dev                  # starts the API on http://localhost:5000
```

The seed script prints the id of the first user it creates — that user is treated as the mock
"logged in" user everywhere the app would normally require auth (there's no login/signup in this
base layer). The backend picks this up automatically; no extra config needed.

### 3. Frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev                  # starts the app on http://localhost:5173
```

Vite proxies `/api` and `/uploads` to `http://localhost:5000`, so no CORS setup is needed in dev.

Open `http://localhost:5173`.

## API reference

```
GET    /api/profile                        own profile
PUT    /api/profile                        update own profile
DELETE /api/profile                        delete your own account (cascades everywhere, see below)
GET    /api/profile/:id                    another user's profile
POST   /api/profile/:id/follow             toggle following that user (one-way, no approval needed)
POST   /api/profile/:id/block              toggle blocking that user (stops messaging both ways)
GET    /api/profile/:id/followers          paginated list of that user's followers
GET    /api/profile/:id/following          paginated list of who that user follows
GET    /api/profile/:id/graph              follow/following network graph data (center + nodes + edges)
GET    /api/profile/blocked                your own blocked-accounts list

POST   /api/profile/games                  + PUT/DELETE /:itemId — game, level, screenshot, notes
POST   /api/profile/competitions           + PUT/DELETE /:itemId — name, type, game, placement, date, organizer
POST   /api/profile/achievements           + PUT/DELETE /:itemId — title, date, notes
POST   /api/profile/skills                 + DELETE /:name
POST   /api/profile/projects               + DELETE /:itemId
POST   /api/profile/certifications         + DELETE /:itemId
POST   /api/profile/languages              + DELETE /:itemId

GET    /api/jobs?category=&q=&page=&pageSize=   list/search (category is "quick-call" or "event")
GET    /api/jobs/:id                       job details
POST   /api/jobs                           post a "quick-call" or "event" (see fields below)
POST   /api/apply                          Join Now / Register (multipart: optional resume file + fields)
POST   /api/message-request                Message Request tied to a job listing (separate from Chat)

# POST /api/jobs body shape:
#   common:     category ("quick-call"|"event"), game, gameIcon?, languages[] (required), description?
#   quick-call: playersNeeded?, gameLink?, timingType ("immediate"|"scheduled"),
#               scheduledDay ("today"|"tomorrow"|"day-after"), scheduledTime ("HH:MM", 24-hour)
#   event:      eventType (Bootcamp|Tournament|Championship|Scrim|Other), sponsor?,
#               venueType ("Online"|"Offline"), venueLocation?, eligibility?, eventDate?

GET    /api/posts?authorId=                feed, paginated — filter to one author's posts (used by Settings)
POST   /api/posts                          create post
PUT    /api/posts/:id                      edit own post
DELETE /api/posts/:id                      delete own post
POST   /api/posts/:id/like                 toggle like
POST   /api/posts/:id/comments             add a comment — { content, images } — images/GIFs are uploaded first

GET    /api/chats                          list the mock user's conversations (not deleted-for-them)
GET    /api/chats/:id                      one conversation with full message history
POST   /api/chats/start                    { userId } — get or create a 1:1 conversation (pending until accepted)
POST   /api/chats/:id/messages             { content?, attachments?, replyTo?, mentions? } — needs content or an attachment
POST   /api/chats/:id/accept               accept a pending message request
POST   /api/chats/:id/decline              decline a pending message request (deletes it)
DELETE /api/chats/:id                      delete the chat from your own list only
POST   /api/chats/:id/clear                clear message history from your own view only
POST   /api/chats/group                    { name, memberIds } — create a group chat
POST   /api/chats/:id/leave                leave a group chat

GET    /api/calls/:conversationId          current voice call state (who's in it)
POST   /api/calls/:conversationId/join     join the voice call for this conversation
POST   /api/calls/:conversationId/leave    leave the voice call
POST   /api/calls/:conversationId/signals  relay a WebRTC offer/answer/ICE candidate to another participant
GET    /api/calls/:conversationId/signals  poll for (and consume) signals addressed to you

GET    /api/people?q=&page=&pageSize=      search/browse other users by name, headline, location, or skill
GET    /api/people/suggested?limit=        a small random sample, used by the "People you may know" sidebar

POST   /api/uploads/image                  multipart upload (field: image) — JPG/PNG/GIF, max 8MB — returns { url }
POST   /api/uploads/file                   multipart upload (field: file) — any type, max 50MB — returns { url, name, mimeType, type }

GET    /api/status/feed                    your active statuses + everyone you follow, grouped by user
GET    /api/status/user/:id                one person's active statuses (used by the profile status ring)
POST   /api/status                         { type: "image"|"text", content, backgroundColor? } — expires in 24h
DELETE /api/status/:id                     delete your own status early
```

Every author, commenter, and chat participant name/avatar in the UI links to `/profile/:id`, and the
`/people` page lets you search everyone directly. Every profile also shows its own id and a "Share"
button that copies a direct link to it — an easy way to hand your own or someone else's profile to
someone else.

## What's intentionally not here

Authentication, notifications, groups (in the LinkedIn-page sense — group *chats* do exist),
learning, company pages, premium, recruiter tools, events, analytics, search (beyond job and people
search), an admin panel, and any AI features — left for future iterations. Chat is real-time-ish
(polling) with no read receipts or typing indicators. Group chats have no admin roles or per-member
add/remove after creation — leaving is the only membership change supported. Voice calls have no
video, no TURN server (see above), and no push notifications for incoming calls — you have to
already be looking at the conversation to join one. The Message Request feature on a job listing is
intentionally kept separate from Chat message requests — it's a one-time note to a recruiter, not
the start of a conversation.
