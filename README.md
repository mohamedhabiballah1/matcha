# Matcha

> Dating web app. 42 / 1337 school project.
> Tagline: *"Because love, too, can be industrialized."*

## Quick Start

```bash
# Copy environment file (if not already done)
cp .env.example .env

# Start all services
docker compose up

# Access:
# - Frontend: http://localhost:5173
# - Backend API: http://localhost:3000/api/health
# - Database: localhost:5432
```

## Build Phases

1. **Setup** — Docker + Postgres + Express skeleton + schema.sql + pg Pool connection
2. **Auth** — Register, login, logout, email verification, password reset
3. **Profile** — Complete/edit profile, tags, picture upload, location
4. **Browsing** — Orientation filter + match scoring + sort + filter
5. **Search** — Advanced search with multiple criteria
6. **Profile view + interactions** — Visits, likes, matches, blocks, reports
7. **Chat + notifications** — Socket.IO real-time chat and notifications
8. **Seed + polish** — 500+ profiles, error hunting, responsiveness

## Tech Stack

- **Frontend:** React (Vite), Framer Motion
- **Backend:** Node.js + Express
- **Database:** PostgreSQL (raw pg driver, no ORM)
- **Realtime:** Socket.IO

## Project Structure

```
matcha/
├── docker-compose.yml
├── .env.example
├── backend/
│   ├── server.js
│   ├── config/db.js
│   ├── sql/
│   ├── middleware/
│   ├── routes/
│   ├── controllers/
│   ├── models/
│   ├── sockets/
│   └── utils/
└── frontend/
    └── src/
        ├── api/
        ├── context/
        ├── components/
        ├── pages/
        └── styles/
```
