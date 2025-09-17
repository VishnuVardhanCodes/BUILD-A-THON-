# Student Portal (Static Demo)

A responsive, multi-page student portal with a modern UI. Includes a landing page, courses, assignments, login, and a protected dashboard. Uses localStorage for demo authentication.

## Features
- Landing page with hero and feature highlights
- Courses catalog grid
- Assignments table with statuses
- Login with client-side validation
- Dashboard with protected access and user greeting
- Shared modern CSS; works great on mobile

## Getting Started
Open `index.html` directly in your browser. No server needed.

For best results on Windows:
- Right-click `index.html` → Open with → your browser

## Auth (Demo)
- Use any email; password length ≥ 4
- On success, you are redirected to `dashboard.html`
- Logout from the dashboard or top-right Login/Logout button

## Customize
- Colors and spacing in `assets/css/styles.css`
- Sample data in `assets/js/app.js` (courses, assignments)
- Pages: `index.html`, `courses.html`, `assignments.html`, `login.html`, `dashboard.html`

## Notes
- This is a static demo. To connect a backend later, replace the localStorage logic in `assets/js/app.js` with real API calls.
  
## Backend (Optional, Adds Dynamic Features)

An Express API is included under `server/` with JWT auth and file-based storage.

### Setup
- Install Node.js 18+
- In a terminal:
  - `cd server`
  - `npm install`
  - (optional) create `.env` with `PORT=4000` and `JWT_SECRET=your-secret`
  - `npm run start`

API runs at `http://localhost:4000`.

### Endpoints
- `POST /auth/signup` { name, email, password }
- `POST /auth/login` { email, password } → returns `{ token, user }`
- `GET /courses` → public list
- `POST /courses/enroll/:courseId` → auth required
- `GET /courses/mine` → auth required
- `GET /assignments` → auth required
- `POST /assignments/submit/:assignmentId` { url, notes } → auth required

### Frontend Integration
- When backend is running, the portal automatically uses it (via `assets/js/app.js`).
- Login will auto-signup if the user does not exist, then log in.
