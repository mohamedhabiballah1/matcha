# CLAUDE.md — Matcha

> Dating web app. 42 / 1337 school project.
> Tagline: *"Because love, too, can be industrialized."*

This file is the source of truth for Claude Code. Read it fully before writing code.
When something here conflicts with a quick idea, this file wins.

---

## 0. How we work together (important)

- **Teaching mode is ON.** The human is building this to *learn*. For every step:
  explain *what* we're doing, *why*, and *what the alternatives were*, then write the
  code. Never dump a large block silently.
- **Small steps.** One feature / one file / one concept at a time. Wait for confirmation
  before moving to the next phase.
- **No magic.** Prefer explicit, readable code over clever one-liners. This is a learning
  project and evaluators will ask the human to explain any line.
- **Ask before assuming.** If a requirement is ambiguous, ask rather than guess.

---

## 1. Stack (fixed)

- **Frontend:** React (Vite), plain CSS or CSS-in-JS, Framer Motion for animation.
- **Backend:** Node.js + Express (Express is an allowed "micro-framework").
- **Database:** PostgreSQL, accessed with the raw `pg` driver only.
- **Realtime:** Socket.IO (chat + notifications).
- **Email:** Nodemailer (Mailtrap or Gmail app-password in dev).
- **Dev env:** Docker Compose (postgres + backend + frontend) — makes evaluation clean.

---

## 2. HARD CONSTRAINTS — breaking these fails the defense

These come straight from the subject. Treat them as non-negotiable.

- ❌ **No ORM.** No Prisma, Sequelize, TypeORM, Knex's query builder as an ORM, etc.
  Write **every** query by hand as **parameterized SQL** (`$1, $2, ...`). We may build
  our *own* thin query helper, but it must not be an ORM.
- ❌ **No User Account Manager.** No Passport.js or similar. Auth (register, login,
  sessions, hashing, verification, reset) is written by us manually.
- ❌ **No validator libraries** (safe interpretation). No Joi / Zod / express-validator
  on the backend. We write our own validation middleware. (Frontend convenience libs are
  less risky but we still hand-roll to be safe.)
- ✅ Micro-framework = router + optional templating, but NOT ORM / validators / account
  manager. Express qualifies.
- 🔒 **Security = pass/fail.** Any breach scores **0**. Mandatory minimums:
  - Passwords hashed (bcrypt/argon2) — never plaintext.
  - Parameterized queries everywhere — no string-concatenated SQL (blocks SQL injection).
  - Escape/validate all output — no HTML/JS injection (never use `dangerouslySetInnerHTML`).
  - Validate every form input AND every file upload (MIME + magic bytes + size).
- 🔑 **Secrets:** all credentials/API keys/env vars live in `.env`, which is **gitignored**.
  Commit only `.env.example`. Committing real secrets can fail the whole project.
- 🐛 **Zero unhandled errors**, server-side or in the browser console. Legit errors return
  proper HTTP status codes and are handled gracefully (no stack traces to the client, no
  broken UI).
- 🌍 Must work on latest Firefox and Chrome.
- 📱 Must be mobile-friendly (header / main / footer layout on every page).
- 🗃️ Database must contain **≥ 500 distinct profiles** for evaluation (seed script).

---

## 3. Mandatory features (checklist — test each before defense)

### 3.1 Registration & sign-in
- [ ] Register with: email, username, last name, first name, secure password.
- [ ] Reject common dictionary-word passwords (any language) — check against a wordlist file.
- [ ] Send email with a unique link to verify the account. Unverified users cannot log in.
- [ ] Log in with username + password.
- [ ] Request password-reset email if forgotten.
- [ ] Log out with a single click from any page.

### 3.2 User profile
- [ ] After login, complete profile: gender, sexual preferences, biography, interest tags
      (e.g. #vegan #geek — **tags must be reusable** across users), up to **5 pictures**
      with **one** designated profile picture.
- [ ] Edit all of the above any time + edit last name, first name, email.
- [ ] See who viewed your profile.
- [ ] See who "liked" you.
- [ ] Public **fame rating** (we define it — must be consistent; see §5).
- [ ] Location via GPS (with explicit consent) down to neighborhood; if user opts out,
      manual city/neighborhood entry is required. Location editable any time.

### 3.3 Browsing (suggestions)
- [ ] Suggest "interesting" profiles matched to orientation. Heterosexual woman sees men,
      etc. Handle bisexuality. **Unspecified orientation → treat as bisexual.**
- [ ] Smart match score using: proximity, shared-tag count, fame rating. Multiple criteria.
- [ ] Priority to users in the same geographical area.
- [ ] List sortable by age, location, fame, common tags.
- [ ] List filterable by age, location, fame, common tags.

### 3.4 Research (advanced search)
- [ ] Search by: age range, fame-rating range, location, one/more interest tags.
- [ ] Results sortable + filterable by age, location, fame, tags.

### 3.5 Profile view
- [ ] View other profiles — show everything **except** email and password.
- [ ] Viewing a profile is recorded in visit history.
- [ ] Like a profile picture — **blocked if current user has no profile picture**.
- [ ] Mutual like ⇒ **"connected"** ⇒ chat unlocked.
- [ ] Unlike ⇒ stops notifications from that user + disables chat between them.
- [ ] See another user's fame rating.
- [ ] See online status; if offline, show last-connection date/time.
- [ ] Report a user as a fake account.
- [ ] Block a user — blocked users vanish from search, generate no notifications, can't chat.
- [ ] Clearly show "this profile liked you" / "you are connected", with unlike/disconnect option.

### 3.6 Chat
- [ ] Real-time chat between connected users (max 10s delay).
- [ ] New-message indicator visible from **any** page.

### 3.7 Notifications (real-time, max 10s delay)
- [ ] On: received a like, profile viewed, received a message, a like was reciprocated,
      a connected user unliked you.
- [ ] Unread-notification indicator visible from **any** page.

---

## 4. Project structure

```
matcha/
├── docker-compose.yml
├── .env.example              # committed
├── .env                      # gitignored
├── .gitignore
├── CLAUDE.md
├── backend/
│   ├── server.js             # Express app + Socket.IO attach
│   ├── config/db.js          # pg Pool
│   ├── sql/
│   │   ├── schema.sql
│   │   └── seed.js           # 500+ fake profiles
│   ├── middleware/
│   │   ├── auth.js           # verify session/JWT
│   │   ├── validate.js       # hand-written validators
│   │   └── upload.js         # multer + MIME/magic-byte checks
│   ├── routes/
│   ├── controllers/
│   ├── models/               # raw SQL query functions per entity
│   ├── sockets/index.js      # chat, notifications, online tracking
│   └── utils/
│       ├── mailer.js
│       ├── fame.js
│       ├── geo.js            # haversine, IP fallback
│       └── password.js       # bcrypt + dictionary check
└── frontend/
    └── src/
        ├── api/
        ├── context/          # Auth, Socket, Notifications
        ├── components/       # design system: Button, Input, ... (see §7)
        ├── pages/
        ├── styles/           # theme tokens, fonts
        └── App.jsx
```

---

## 5. Database (raw SQL, parameterized)

Core tables (min):
- **users** — id, email, username, first_name, last_name, password_hash, is_verified,
  verification_token, reset_token, reset_expires, gender, sexual_pref, bio, birth_date,
  fame_rating, latitude, longitude, city, last_seen, is_online, created_at.
- **tags** (id, name UNIQUE) + **user_tags** (user_id, tag_id) — reusable tags.
- **pictures** — id, user_id, url/path, is_profile (only one true per user), max 5 enforced.
- **likes** — liker_id, liked_id, UNIQUE(liker_id, liked_id).
- **visits** — visitor_id, visited_id, visited_at.
- **blocks** — blocker_id, blocked_id.
- **reports** — reporter_id, reported_id, reason.
- **messages** — id, sender_id, receiver_id, body, sent_at, is_read.
- **notifications** — id, user_id, type, from_user_id, is_read, created_at.

**Fame rating definition (pick one, keep consistent):** weighted score, e.g.
`fame = (likes_received * 3) + (matches * 5) + (profile_visits * 1)`, optionally
normalized 0–100. Recompute on relevant events. Document the final formula in `utils/fame.js`.

**Matching/orientation rules:** filter candidates by mutual orientation compatibility,
exclude blocked (both directions) and already-reported, then rank by
`distance ASC, shared_tags DESC, fame DESC` — same geo area first.

---

## 6. Build order (phases — do in order, confirm between each)

1. **Setup** — Docker + Postgres + Express skeleton + `schema.sql` + `pg` Pool connection.
   React app served with header/main/footer layout.
2. **Auth** — register + validation + dictionary check, bcrypt, email verification,
   login, logout, password reset. (JWT in httpOnly cookie is cleanest.)
3. **Profile** — complete/edit profile, tags, picture upload (validated), location + consent.
4. **Browsing** — orientation filter + match scoring + sort + filter (one careful SQL query).
5. **Search** — advanced search reusing the browse query with extra WHERE clauses.
6. **Profile view + interactions** — visits, like/unlike, match detection, block, report,
   online/last-seen, fame recompute, relationship indicators.
7. **Chat + notifications** — Socket.IO: userId→socket map, chat (matched only), 5 notif
   types, global unread badges, last_seen on disconnect.
8. **Seed + polish** — 500+ profiles (faker), then hunt: console errors, HTTP codes,
   responsiveness, validation on every field, manual SQLi/XSS tests.

Bonus only counts if mandatory is *perfect*. Ignore bonus until then.

---

## 7. Design & UI vision

Goal: a polished, **animated and motion-rich** UI with its own identity — not a template.

- **Brand:** name "Matcha". Industrial-yet-intimate irony from the tagline. Custom **logo**
  (geometric/faceted mark echoing the subject cover works well). Define it as an SVG component.
- **Theme:** own color palette + own typography. Proposal to refine together — dark,
  modern base with one warm accent (a matcha-green or a warm rose) so it reads "dating"
  without cliché hearts. Define **design tokens** (colors, spacing, radius, shadows,
  font sizes) in one `styles/theme` file and use them everywhere.
- **Font:** one distinctive display font for headings + one clean readable font for body.
- **Motion:** Framer Motion for page transitions, card hover/tilt, like animation,
  modal/toast entrances, notification badge pulses. Keep it smooth, never janky; respect
  `prefers-reduced-motion`.
- **Component library (build these reusable pieces first, before pages):**
  Button (variants: primary/ghost/danger, loading state), Input / TextArea (with label,
  error, validation state), TagInput, Select, Checkbox/Toggle, Card (ProfileCard),
  Avatar, Modal, Toast/Notification, Badge, Spinner/Loader, Header, Footer, Layout.
- All interactive components accessible (labels, focus states, keyboard).

*(We'll finalize exact palette, fonts, and logo when we reach the frontend — §6 phases 1
onward for backend first. Capture decisions back into this file as they're made.)*

---

## 8. Conventions

- Parameterized SQL only. No string concatenation into queries — ever.
- Every route: validate input → do work → return correct HTTP status → handle errors.
- Never leak stack traces or internal errors to the client.
- Escape/encode all user-generated content on render.
- Keep `.env` out of Git; update `.env.example` whenever a new var is introduced.
- Commit in small, meaningful chunks.
- Update this file when a decision is made (fame formula, palette, fonts, schema changes).