# DevHive Web

The web app for **DevHive** — a quieter place to keep up with the work of building software.

---

## Sections

- **Buzz** — Conversations, questions and answers from people who build.
- **Discover** — Hackathons, coding contests, CTFs, trending videos, open-source projects, models, datasets and podcasts.
- **Technology** — Reporting, developer communities and the Indian tech press.
- **Development** — Architecture, platform releases, AI engineering and research.
- **Security** — Breaches, threat intelligence and official advisories.

---

## Local Development

The web app requires the backend API (`devhive-backend`) to be running first.

1. Start the API and worker in `devhive-backend` (see its `README.md`).
2. Install dependencies and start the Vite dev server:

```bash
npm install
npm run dev
```

The dev server runs at <http://localhost:3000>, which is allowlisted by the backend for CORS and CSRF checks. It automatically proxies `/api` requests to the API on port `4000`, so no `.env` file is required locally.

### Useful Commands

```bash
npm run build      # Type-check and build production bundle into dist/
npm run typecheck  # Run TypeScript type checking
npm run lint       # Run ESLint
npm test           # Run unit tests
npm run test:e2e   # Run the browser journeys
```

### Browser tests

`npm run test:e2e` drives a real Chrome through five journeys: reading as a guest, being sent to
sign in when a guest votes, signing in, publishing a post, and replying and voting. It starts both
servers itself — the API on 4000 and this app on 3000 — so both ports must be free.

The API runs against a separate database, `devhive_e2e`, which the suite prepares and seeds on
every run. Create it once:

```bash
createdb -h localhost -U devhive -O devhive devhive_e2e
```

The connection string is taken from `devhive-backend/.env` with the database name swapped, so no
credentials live in the test config. Set `E2E_DATABASE_URL` to override it.

---

## Deployment

Build the static bundle with `npm run build` and serve `dist/` from the same domain as the API. Route `/api/*` and `/posts/*` to the backend process so API calls and link previews work seamlessly.
