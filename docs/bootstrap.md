# Bootstrap — MockBankingQuickDemo02

## What we're building

One demonstrable slice of Acme Bank's rebuilt retail mobile app, for a steering-committee session: a customer signs in and lands on a screen showing their accounts and recent activity. It must be a real app talking to a real HTTP service — not a clickable prototype.

Two deliverables in two separate repositories, built in parallel against the contract pinned in brief §5:

| # | Deliverable | Repository | Stack |
| --- | --- | --- | --- |
| 1 | Mock Backend — the HTTP service the app talks to | `MBQuickDemoMockBackend` | Node.js 20 LTS, Express 4, plain CommonJS JavaScript |
| 2 | iOS Client — the customer-facing app | `MBQuickDemoiOSClient` | Swift 5.9+, SwiftUI, iOS 16+ |

Exactly two screens: **Login** and **Landing**. One hard-coded demo customer, `cust-1002` / Bankuser One.

The screens carry Okta branding because that is what the end state will look like, but **nothing in this slice talks to Okta**. The identity procurement is unfinished; the app signs in against a stand-in service we control.

## Stack decisions and why

These are constraints from brief §6, not preferences. They exist because the slice has to be reproducible on a laptop in a boardroom.

**Mock Backend**

- **Express 4 on Node 20 LTS, plain CommonJS.** No TypeScript, no build step, no transpiler — `npm install && npm start` must be the whole story.
- **No database, no ORM, no cache, no external service.** All fixture data lives in **one module**, so a single file is the source of truth for the demo data. Routes look data up; they never return a literal response body. This is what lets us change a balance in the service during the demo and show it changing in the app.
- **No identity provider, no password hashing, no session store.** The token is an opaque fixed string — no JWT, no expiry, no refresh.
- **The app is exported without calling `listen`**, so Jest + supertest drive it in-process. A thin entry point does the listening.
- `npm start` serves on `PORT`, defaulting to `3000`.

**iOS Client**

- **SwiftUI, iOS 16+, iPhone, portrait only.** No dark mode, no iPad, no landscape.
- **MVVM**: a view, and a view model as an `ObservableObject` on the main actor. Services behind a protocol so they can be stubbed in tests.
- **`URLSession` with async/await. Zero third-party packages** — no Okta SDK, no networking library, no Keychain wrapper. Fewer moving parts to fail on a borrowed laptop.
- **XcodeGen.** The project is generated from a checked-in `project.yml`; `.xcodeproj` is gitignored and `project.pbxproj` is never hand-edited. A fresh clone comes up with `xcodegen generate`, and the README says so in its first three lines.
- **XCTest unit tests only.** No UI tests in this slice.
- **The session lives in memory.** "Keep me signed in" is a cosmetic toggle with no persistence (confirmed with Acme). Log out is purely client-side — discard the token; there is no logout endpoint.

**Both repos:** a README that gets a new developer from clone to running in under five minutes, and a CI workflow that runs the tests.

## The contract (pinned — raise before changing)

Base URL in the demo environment is `http://localhost:3000`, but **the app reads it from configuration, never from a literal in the source** — it will be pointed at a hosted copy for the committee session. JSON, camelCase keys, money as JSON numbers, errors shaped `{ "error": "<message>" }`.

- `POST /api/login` → 200 `{ token, customerId, firstName }`; 401 `Incorrect username or password.`; 400 `Username and password are required.` Username matched case-insensitively and trimmed; password matched exactly.
- `GET /api/home` with `Authorization: Bearer mock-token-cust-1002` → 200 `{ customer, accounts[4], recentTransactions[5] }`; 401 `Unauthorized` for a missing, malformed or unknown token. Both arrays are returned and rendered in the order given. `postedDate` is date-only `yyyy-MM-dd` — not a timestamp.

The service publishes this as an **OpenAPI 3.0 document at `openapi.yaml` in the repository root**, covering both endpoints, so the app side can generate against it rather than hand-writing types.

## Design constraints

Palette is **navy, white and greys only**: navy `#16223C`, background `#F3F4F6`, surface `#FFFFFF`, textPrimary `#111827`, textSecondary `#6B7280`, border `#E5E7EB`. The single exception is a soft green tick in the "Authenticated via Okta" pill on Landing.

**Money is never coloured** — a negative balance and a positive one are the same near-black. Negative amounts use a true minus sign `−` (U+2212), not a hyphen; transaction amounts carry an explicit `+` or `−`; dates read `May 20, 2024`.

Both logos — the Acme hexagon and the Okta mark — are **drawn in code as vector shapes**. Acme is supplying no image assets and wants none.

The username placeholder is explicitly `#8A8F98`. More generally: **no acceptance criterion in this project is satisfied by "use the platform default"**. A default varies by OS version and cannot be verified. If a colour, size or spacing matters, the brief states it as a value and the implementation sets it.

## First runnable shell

**`MBQuickDemoMockBackend`** — `npm start` serves on port 3000; the fixture module holds the customer, four accounts and five transactions; `POST /api/login` answers 200/400/401 correctly against `curl`; Jest + supertest drive the exported app in-process; README and CI in place.

**`MBQuickDemoiOSClient`** — a fresh clone runs `xcodegen generate`, builds for the simulator and launches without a crash; base URL read from configuration; the eight colour tokens defined in one place; the hexagon and Okta marks rendering as code-drawn shapes; a `BankingService` protocol with a `URLSession` implementation that distinguishes transport failure, 401 and other failure; Codable models that decode the §5 sample payloads.

Build order follows brief §2: the Login API has nothing in front of it. Because the contract is pinned, the app side does not wait for the service side.

## How a story earns "done"

This is two tiers that only have value when connected, and it is the part of the brief most likely to be skipped. A screen that passes unit tests against a stub written by the same author, from the same assumption, has demonstrated nothing.

- **No story at the app/service boundary is done until it has been exercised against the real counterpart tier running for real** — the actual Mock Backend process on `PORT`, not a stub, not a fixture, not a mock `URLProtocol`. Unit tests are necessary and not sufficient.
- **The evidence is a screenshot of the real screen showing real data that came over the wire**, attached to the PR. "Tests pass" is not evidence of integration.
- **Both failure paths must be demonstrated**, not just the happy path — stop the service and confirm the specified message appears.
- **Exercise the screen the way a customer will.** Launch the app, type with the keyboard, tap the button. A view model driven directly from a test never touches the text fields, so no unit test here can catch a field that looks filled but is empty, or a button that never enables.
- **When a story depends on an endpoint from another story, name it and say whether it is live.** If it isn't, build against the pinned contract, say integration is outstanding, and leave the story open. Never call it done because the unit tests are green.
- The integration check runs **against the merged state**, not the story branch in isolation.

## Ship gates (not story acceptance criteria)

Ready for the committee when, on a clean machine: both repos build and test from their README alone; the backend answers both endpoints including 400 and 401 against `curl`; the app builds and launches; **the end-to-end walkthrough works** (sign in with the demo credentials, see four accounts and five transactions at the §5.2 figures, log out to empty fields, sign in again); with only the password filled the button is disabled *and* the hint explains why, driven from the on-screen keyboard; an empty field is visibly distinguishable from a filled one; a wrong password shows the inline grey message; a stopped backend shows the reach-the-server message rather than hanging; and both screens are recognisably the mockups with no stray colour.

**The end-to-end walkthrough is the demo. If anything else slips, that one does not.**

## Deferred / explicitly out of scope

Do not build these; ask Acme first if one seems necessary.

- Real Okta or OIDC, JWTs, refresh tokens, password hashing, account lockout, rate limiting.
- More than one customer; sign-up, password reset, profile editing.
- Account detail screens, transaction detail screens, transfers, payments, pull-to-refresh, search, notifications.
- Pagination or per-account transaction endpoints.
- A logout endpoint on the service.
- Session persistence across app relaunch; Keychain; biometric sign-in.
- Dark mode, iPad or landscape layouts, accessibility audit, localisation.
- Any database, ORM, cache or external service.
- UI tests.