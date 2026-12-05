# Bootstrap Plan — MBQuickDemoMockBackend02

This repository is the **Mock Backend** half of the two-repo
MockBankingQuickDemo02 slice (the iOS client lives in a separate repo,
`MBQuickDemoiOSClient`). This PR ships only the runnable Hello-World shell
for the Express service — not the full login/home contract.

## In scope (this PR)

**Tech stack:**
- Node.js 20 LTS, Express 4, plain CommonJS JavaScript (no TypeScript, no
  build step) — per brief §6.
- Test framework: Jest + supertest, driving the exported Express `app`
  in-process (no `listen()` in the app module — a thin `bin/server.js`
  entry point does the listening). This is a hard requirement from the
  spec ("the app is exported without calling `listen`").
- `npm start` serves on `process.env.PORT`, defaulting to `3000`.

**Directory structure:**

```
.
├── docs/
│   └── bootstrap.md
├── src/
│   └── app.js          # Express app factory — exported, no listen()
├── bin/
│   └── server.js        # thin entry point: requires src/app, calls listen()
├── test/
│   └── app.test.js      # one trivial test via supertest
├── package.json
├── .gitignore
├── README.md
├── CLAUDE.md
├── AGENT.md
└── .github/workflows/ci.yml   # already present — generic Node test runner
```

**Files this PR creates:**
- `src/app.js` — Express app with ONE trivial route: `GET /health` returning
  `200 { status: "ok", service: "MBQuickDemoMockBackend02" }`. Exported
  without calling `.listen()`.
- `bin/server.js` — requires `src/app.js`, calls `.listen(process.env.PORT
  || 3000)`, logs a startup message.
- `test/app.test.js` — one Jest + supertest test hitting `GET /health` and
  asserting 200 + body shape. Proves the test runner + in-process app
  pattern works.
- `package.json` — `start` script → `node bin/server.js`; `test` script →
  `jest`; deps: `express`; devDeps: `jest`, `supertest`.
- `.gitignore` — `node_modules/`, standard Node ignores.
- `README.md` — clone-to-running in under 5 minutes.
- `CLAUDE.md` / `AGENT.md` — project context + planned architecture +
  deferred work + Git Workflow section.

**How to run locally:**
```
npm install
npm start      # serves on http://localhost:3000
curl http://localhost:3000/health
```

**How to run tests:**
```
npm install
npm test
```

**Definition of Hello World:** `npm start` boots an Express server on
`PORT` (default 3000); `GET /health` returns `200 { status: "ok", service:
"MBQuickDemoMockBackend02" }`; `npm test` runs one Jest+supertest test
against the in-process app and passes.

## Out of scope — deferred to future work

- `POST /api/login` (200/400/401 contract, case-insensitive username
  match, opaque `mock-token-<customerId>` token) — future PR.
- `GET /api/home` (Authorization bearer check, customer/accounts/
  recentTransactions fixture payload, date-only `postedDate`) — future PR.
- The single fixture-data module (1 customer, 4 accounts, 5 transactions)
  — future PR.
- `openapi.yaml` contract document at repo root — future PR (the pinned
  contract itself lives in `docs/bootstrap.md` §"The contract" until then).
- Any identity-provider / Okta integration — explicitly out of scope per
  brief, not just deferred.
- The iOS client (separate repository `MBQuickDemoiOSClient`) — not part
  of this repo at all.
- Integration/E2E walkthrough evidence (screenshots against the real
  counterpart tier) — future PR, once both the login/home endpoints and
  the iOS client exist.
