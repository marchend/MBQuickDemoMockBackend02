# MBQuickDemoMockBackend02

Mock Backend for Acme Bank's `MockBankingQuickDemo02` steering-committee
demo slice — the HTTP service the iOS client (`MBQuickDemoiOSClient`,
separate repo) talks to.

## Quick start (clone to running in under 5 minutes)

```bash
npm install
npm start
```

The server listens on `http://localhost:3000` (override with `PORT`).

Verify it's up:

```bash
curl http://localhost:3000/health
# {"status":"ok","service":"MBQuickDemoMockBackend02"}
```

## Running tests

```bash
npm install
npm test
```

Tests use Jest + supertest and drive the exported Express app in-process
(no network/port involved) — see `src/app.js` / `test/app.test.js`.

## Status

This is a **bootstrap scaffold**: it proves the Node/Express/Jest toolchain
works end-to-end with one trivial `/health` route. The real contract
(`POST /api/login`, `GET /api/home`, fixture data, `openapi.yaml`) is
future work — see `docs/bootstrap.md` for the full brief and
`bootstrap_plan.md` for what shipped vs. what's deferred.

See `CLAUDE.md` / `AGENT.md` for architecture notes and the branch
workflow.
