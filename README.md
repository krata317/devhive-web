# DevHive

**A quieter place to keep up with the work of building software.**

Every developer runs the same loop. Something breaks, you search, you read, you ask, you find the
answer, and eventually you explain it to someone else. Most of that loop is scattered across a dozen
tabs and three different kinds of product, each competing for the same attention.

DevHive brings it into one place.

---

## Why it exists

The developer web has become very good at volume and very bad at judgement. Feeds are ranked to keep
you scrolling, headlines are rewritten to make you click, and the repository you meant to read lives
in a different silo from the paper you saved and the conference you missed.

DevHive is built on the opposite premise: a small number of things, chosen carefully, presented
plainly, and then left alone. There is no ranking deciding what you are allowed to see. The newest
thing is simply the newest thing, and a good thread is still where you left it.

## What it is

Conversation sits beside the day's reporting, the projects and papers people are actually picking up,
the shows worth listening to, and the events worth planning around. Five views of the same field, one
account, one reading habit.

- **Buzz** — questions, explanations and the occasional argument, kept in order.
- **News** — the industry as it is being reported, opening at the publication that wrote it.
- **Trending** — repositories, models, datasets and papers ranked by the attention they have earned.
- **Podcasts** — long-form conversations with the people who build and maintain the tools you use.
- **Events** — hackathons, contests and CTFs, ordered by when they start.

## Who it is for

Developers who read more than they post, and who would rather understand something than be notified
about it. People learning in public, who need a specific question answered by someone who has hit the
same wall. Anyone who ships side projects and wants to find the library, dataset or paper that solves
the problem they are stuck on.

It is also for the people who answer those questions — the ones who have already debugged it once and
would rather not debug it again for every newcomer.

## What it values

**Chronology over engagement.** The feed is ordered by time. Following someone does not reorder it,
and nothing is promoted because it performs well.

**Sources stay sources.** Reporting and episodes open at the publisher. DevHive is a way to find
them, not a place that republishes them.

**Small on purpose.** Five sections, no gamification beyond a vote, no infinite scroll engineered to
prevent you from leaving. A platform for developers should respect the fact that they have work to do.

## Running it locally

The web client needs the backend running first.

1. Start the API and the worker from `devhive-backend` (see its README).
2. Install and start:

```bash
npm install
npm run dev
```

The dev server runs on <http://localhost:3000>. That port is not arbitrary: the backend allowlists
`http://localhost:3000` for CORS and for the origin check on unsafe requests, so the app must be
served from it in development.

No `.env` is needed. The client calls the API on its own origin (`/api/v1`) and the dev server
proxies `/api` to the API process on port 4000. The public address used in share links is read from
the backend's `SITE_URL` at runtime, so the frontend has no domain setting to keep in sync.

Useful commands:

```bash
npm run build      # type-check and build
npm run typecheck  # types only
npm test           # unit tests for the pure helpers
```

## Deploying

The web app is served as static files from the same domain as the API. Build it with
`npm run build` and serve `dist/` from your web server; the backend README has the full production
checklist, including the proxy rules that make shared links unfurl correctly.

## Status

Actively developed. Buzz, News, Trending, Podcasts, Events, profiles, notifications, settings and the
operator console are all functional.
