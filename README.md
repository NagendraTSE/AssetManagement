# IT Asset Management Web App

A full-stack application for tracking company IT assets such as laptops, servers, storage, firewalls, and other inventory. The backend exposes a REST API backed by SQLite and Express, while the frontend is a React (Vite) SPA for day-to-day asset operations.

## Tech Stack
- **Backend:** Node.js, Express 5, better-sqlite3
- **Frontend:** React 19 with Vite, modern CSS
- **Database:** SQLite (auto-created in `server/data/assets.db`)

## Project Structure
```
workspace/
├── server/      # Express API & SQLite layer
├── client/      # Vite + React frontend
└── README.md
```

## Quick Start
1. **Backend**
   ```bash
   cd server
   npm install
   npm run dev
   ```
   The API listens on `http://localhost:4000`. On first run, a seed dataset is inserted if the table is empty.

2. **Frontend**
   ```bash
   cd client
   npm install
   npm run dev
   ```
   The Vite dev server (http://localhost:5173) proxies `/api` calls to the backend.

3. **Environment Variables**
   - Frontend: copy `.env.example` to `.env` to override `VITE_API_BASE_URL` when deploying.
   - Backend: default port is `4000` (`PORT` env overrides). SQLite DB lives in `server/data/assets.db`.

4. **Production build**
   ```bash
   cd client && npm run build
   cd ../server && npm start
   ```
   When `client/dist` exists, the Express server serves the compiled frontend.

## API Reference
Base URL: `http://localhost:4000/api`

| Method | Endpoint            | Description                         |
|--------|---------------------|-------------------------------------|
| GET    | `/assets`           | List assets (supports `type`, `status`, `search` filters)
| GET    | `/assets/summary`   | Aggregate totals by status/type
| GET    | `/assets/meta`      | Lists allowed asset types/statuses
| GET    | `/assets/:id`       | Fetch a single asset
| POST   | `/assets`           | Create a new asset (validated)
| PUT    | `/assets/:id`       | Update an asset
| DELETE | `/assets/:id`       | Delete an asset

Payload fields: `name`, `type`, `serialNumber`, `owner`, `location`, `status`, `purchaseDate`, `warrantyExpiry`, `notes`.

## Testing & Linting
- Backend placeholder test: `cd server && npm test` (extend with real tests as needed).
- Frontend linting: `cd client && npm run lint`.

## Future Enhancements
- Authentication & role-based access
- Bulk import/export (CSV)
- Automated lifecycle reminders for expiring warranties
- Asset assignment & history tracking
