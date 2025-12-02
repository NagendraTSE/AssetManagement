# Asset Management Frontend

Vite-powered React SPA that consumes the Asset Management API to present dashboards, filters, and CRUD tooling for IT equipment.

## Available Scripts
- `npm run dev` – start Vite dev server (proxies `/api` to `http://localhost:4000`)
- `npm run build` – build production assets into `dist`
- `npm run preview` – preview the production build
- `npm run lint` – run ESLint

## Environment Variables
Copy `.env.example` to `.env` and adjust:
```
VITE_API_BASE_URL=http://localhost:4000/api
```

## Deploying
1. Build the frontend: `npm run build`
2. Copy the `dist` folder next to the Express server (already served automatically when it exists).
