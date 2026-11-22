# SaveTheSeat

Platform for wedding and celebration invitation websites with online RSVP.

## Tech stack
- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: FastAPI, SQLAlchemy, Pydantic
- Database: PostgreSQL (Docker)

## Run locally
1. Start the database: `docker compose up -d`
2. Start the API:
   cd apps/api
   python -m uv run uvicorn app.main:app --reload
3. Start the frontend:
   cd apps/web
   npm run dev
4. Open http://localhost:3000

## Status
- [x] Milestone 1: project skeleton (frontend ↔ API ↔ database)
- [ ] Milestone 2: first invitation template
- [ ] Milestone 3: authentication
- [ ] Milestone 4: invitations, RSVPs and guest list