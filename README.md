# DevHive Web

The web client for **DevHive** — a fast, chronological developer community for discussions, tech news, trending open source, podcasts, and upcoming events.

---

## Sections

- **Buzz** — Chronological engineering discussions, Q&A, replies, votes, and reposts.
- **News** — Curated tech reporting from leading publications, opening directly at the source.
- **Trending** — Popular GitHub repositories, Hugging Face models & datasets, research papers, and videos.
- **Podcasts** — Engineering shows from builders and maintainers.
- **Events** — Upcoming hackathons, coding contests, and CTF competitions in your local timezone.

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
```

---

## Deployment

Build the static bundle with `npm run build` and serve `dist/` from the same domain as the API. Route `/api/*` and `/posts/*` to the backend process so API calls and link previews work seamlessly.
