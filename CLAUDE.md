# CLAUDE.md — MBQuickDemoMockBackend02

## Project overview

Mock Backend for Acme Bank's `MockBankingQuickDemo02` steering-committee
demo: a customer signs in and sees their accounts and recent activity in a
companion iOS app (`MBQuickDemoiOSClient`, separate repo). This repo is the
plain Express HTTP service the app talks to — no database, no identity
provider, all demo data lives in one fixture module so it can be edited
live during the demo.

## Tech stack

- Node.js 20 LTS, Express 4, plain CommonJS JavaScript — no TypeScript, no
  build step. `npm install && npm start` is the whole story.
- Jest + supertest, driving the exported Express app **in-process** (the
  app module never calls `.listen()`; only `bin/server.js` does).

## How to run locally

```bash
npm install
npm start           # serves on http://localhost:3000 (PORT env overrides)
curl http://localhost:3000/health
```

## How to run tests

```bash
npm install
npm test
```

## Key directory structure

```
src/app.js        # Express app factory (exported, no listen()) — add routes here
bin/server.js     # thin entry point: requires src/app, calls listen()
test/             # Jest + supertest tests, drive app in-process
docs/bootstrap.md # original brief — source of truth for scope
```

Planned (not yet present): `src/fixtures/` (the single demo-data module:
1 customer, 4 accounts, 5 transactions), `src/routes/` (`login.js`,
`home.js`), `openapi.yaml` at repo root.

## Planned architecture (from the spec)

- **`POST /api/login`** (implemented in this PR: no — deferred) — 200
  `{ token, customerId, firstName }`; 401 `Incorrect username or
  password.`; 400 `Username and password are required.` Username matched
  case-insensitively and trimmed.
- **`GET /api/home`** (deferred — future PR) — `Authorization: Bearer
  mock-token-cust-1002` → 200 `{ customer, accounts[4],
  recentTransactions[5] }`; 401 for missing/malformed/unknown token.
  `postedDate` is date-only `yyyy-MM-dd`.
- **Single fixture-data module** (deferred — future PR) — one file holding
  the demo customer, 4 accounts, 5 transactions; routes look data up, never
  return literal bodies, so balances can be edited live during the demo.
- **Opaque fixed-string token** (deferred — future PR) — no JWT, no
  expiry, no refresh, no password hashing, no session store.
- **`openapi.yaml` at repo root** (deferred — future PR) — OpenAPI 3.0
  document covering both endpoints; pinned contract for the iOS side to
  generate against.
- **`GET /health`** (implemented in this PR) — trivial smoke-test route
  proving the Express + Jest + supertest toolchain works.

## Deferred work

- `/api/login` and `/api/home` endpoints and their fixture data.
- `openapi.yaml` contract document.
- Real Okta/OIDC, JWTs, refresh tokens, password hashing, account
  lockout, rate limiting — explicitly out of scope per the brief, not
  just deferred.
- More than one customer; sign-up, password reset, profile editing.
- Account/transaction detail screens' backing endpoints, transfers,
  payments, pagination, per-account transaction endpoints.
- A logout endpoint (none planned — logout is purely client-side).
- Any database, ORM, cache or external service.
- The iOS client itself (`MBQuickDemoiOSClient`, separate repository).
- Integration-evidence screenshots against the real counterpart tier.

## Git Workflow

> **Default PR target branch: `develop`.** Every feature/refactor/docs PR
> opens against `develop`. PRs are only opened against `qa`, `uat`, or
> `main` for explicit promotion PRs.

**Branch model (`develop` → `qa` → `uat` → `main`):**

| Branch  | Role                                 | Receives PRs from              | Promotes to |
|---------|--------------------------------------|---------------------------------|-------------|
| develop | Default integration branch           | feature branches                | qa          |
| qa      | First quality gate                   | develop (promotion PR)          | uat         |
| uat     | Pre-prod acceptance                  | qa (promotion PR)               | main        |
| main    | Production / release tags            | uat (promotion PR)              | tagged only |

All feature PRs MUST target `develop`. Never open a feature PR against
`qa`, `uat`, or `main`. Promotions happen via dedicated promotion PRs.
