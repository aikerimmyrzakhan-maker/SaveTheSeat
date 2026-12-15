# SaveTheSeat

Platform where couples order wedding and celebration invitation websites with online RSVP. They can pick a ready-made template or request a custom design.

## Features
- Homepage, About, How it works, Pricing and FAQ pages
- Register and login with user and admin roles
- Templates gallery with wishlist and cart
- Order form with the couple's wedding details
- Profile page with "My orders" and change requests
- Invitation template "Midnight Satin" with a public link per couple
- Guest list and RSVP tracking
- Admin dashboard for orders, order details and FAQ questions

## Tech stack
- Frontend: Next.js, React, TypeScript, Tailwind CSS
- Backend: FastAPI, SQLAlchemy, Pydantic
- Database: PostgreSQL (Docker)

## Run locally
1. Start the database: `docker compose up -d`
2. Start the API:
   cd apps/api
   python -m uv run uvicorn app.main:app --reload
3. (First time) seed data:
   python -m uv run python create_admin.py
   python -m uv run python seed_templates.py
4. Start the frontend:
   cd apps/web
   npm run dev
5. Open http://localhost:3000

## Status
- [x] Milestone 1: project skeleton (frontend ↔ API ↔ database)
- [x] Milestone 2: first invitation template (Midnight Satin)
- [x] Milestone 3: authentication (user and admin roles)
- [x] Milestone 4: orders, invitations, RSVPs and guest list
- [x] Milestone 5: admin dashboard
- [ ] Milestone 6: more invitation templates
- [ ] Milestone 7: online payments
- [ ] Milestone 8: deployment