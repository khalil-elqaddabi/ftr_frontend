# FleetTrackPRO — React frontend (Sprint 3)

React/Vite interface for the FleetTrackPRO Express API. The signed-in session remains in React state. The access token expires after 15 minutes and refresh token after 30 days; the UI does not persist or automatically refresh them, so a 401 returns the user to sign-in. React Router v6 handles page URLs; `useState` owns forms and local UI state, and `useEffect` loads URL-backed lists and details.

## Run locally

Requirements: Node.js and npm. Start MongoDB and the backend first (see `../GFTR/README.md`), then:

```bash
cd ftr_frontend
npm install
cp -n .env.example .env
npm run dev
```

Vite runs at `http://localhost:5173`. Set `VITE_API_URL` in `.env` to the backend origin (default `http://localhost:5000`). Do not put backend secrets, passwords, or tokens in this file.

Build and lint:

```bash
npm run build
npm run lint
```

## Backend contract used

Base URL: `http://localhost:5000` by default. The backend CORS configuration allows `http://localhost:5173`. Requests use JSON and protected calls send `Authorization: Bearer <accessToken>`.

| Method | Route | Frontend use | Response fields |
|---|---|---|---|
| POST | `/api/auth/login` | Sign in with `{ email, password }` | `{ user: { id, firstName, lastName, email, role, isActive }, accessToken, refreshToken }` |
| POST | `/api/auth/register` | Public Chauffeur registration `{ firstName, lastName, email, password }` | Same session fields as login |
| POST | `/api/auth/refresh` | API refresh contract `{ refreshToken }` | `{ accessToken }`; available but not automatically called by this UI |
| GET | `/api/users` | Admin user list | `{ users: [{ _id, firstName, lastName, email, role, isActive }] }` |
| POST | `/api/users/chauffeurs` | Admin creates a Chauffeur | `{ user }`; payload has `firstName`, `lastName`, `email`, `password` |
| PATCH | `/api/users/:id/status` | Admin suspends/reactivates a Chauffeur | `{ user }`; payload `{ isActive: boolean }` |
| GET | `/api/users/chauffeurs/count` | Dashboard count of all registered Chauffeurs, including suspended accounts | `{ count }` |
| GET | `/api/camions` | Admin truck list | `{ camions: [...] }` |
| GET | `/api/camions/count` | Dashboard count of non-archived trucks | `{ count }` |
| POST | `/api/camions` | Admin creates a truck | `{ camion }`; `registrationNumber`, `brand`, `model`, `status`, `currentMileage` |
| PUT | `/api/camions/:id` | Admin updates truck | `{ camion }` |
| DELETE | `/api/camions/:id` | Admin permanently deletes truck | Success message |
| GET | `/api/trajets` | Admin dashboard active-trip count | `{ trajets: [...] }` |
| GET | `/api/maintenances` | Admin dashboard open-maintenance count | `{ maintenances: [...] }` |
| GET | `/api/trajets/mes-trajets` | Chauffeur's own trip list | `{ trajets: [...] }` |
| GET | `/api/remorques` | Admin remorque list | `{ remorques: [...] }` |
| GET | `/api/remorques/:id` | Remorque detail | `{ remorque: ... }` |
| POST | `/api/remorques` | Create remorque | `{ remorque }`; required `registrationNumber`, `type` |
| PUT | `/api/remorques/:id` | Edit/archive remorque | `{ remorque }`; archive uses `{ isArchived: true }` |
| GET | `/api/trajets/:id` | Trip detail (Chauffeur ownership checked) | `{ trajet: ... }` |
| POST | `/api/trajets` | Admin create trip and initial assignment | `{ trajet }`; see required fields below |
| PUT | `/api/trajets/:id` | Admin trip edit/reassignment | `{ trajet }`; status cannot be changed here |
| PATCH | `/api/trajets/:id/status` | Chauffeur status transition (Admin also accepted by service) | `{ trajet }`; `{ status }` |

### Error response behavior from backend code inspection

These formats are confirmed from the current handlers, not from a fresh live request.

| Status | Response / behavior |
|---|---|
| 400 | `{ success: false, message }` for validation and invalid request data |
| 401 | `{ success: false, message }` for missing, invalid, or expired credentials and inactive accounts |
| 403 | `{ success: false, message }` for authenticated users without the required role or ownership |
| 404 | `{ success: false, message }` for known resources that are not found; unknown paths have no custom JSON not-found handler |
| 409 | `{ success: false, message }` for duplicate keys and business conflicts |
| 429 | No rate-limit middleware or observed 429 behavior is configured in this project |

Identity and role come from the backend `user` response; the backend signs JWTs with the account ID and role. Protected requests send the access token in the `Authorization: Bearer` header. The access token lasts 15 minutes and the refresh token lasts 30 days. There is no server logout route; logout clears the in-memory frontend session and loaded data. Authentication returns 401 for missing/invalid/expired tokens or inactive users. Admin-only endpoints return 403 for other signed-in roles. The backend checks the current account status and role on protected requests. A 401 removes the frontend session; a 403 keeps it and displays an access error. No refresh attempt is made automatically. Password hashes are excluded from the user list.

The truck DELETE endpoint is a hard delete, not an archive. Truck status supports `available`, `maintenance`, and `active`. User write routes for Admin accounts are not provided; Admins are listed but cannot be created or edited in this interface. Public registration creates Chauffeur accounts only.

## Component structure

```text
App
├── LoginPage / RegisterPage
├── AdminLayout
│   ├── Sidebar / Header
│   └── AdminDashboard / UsersManagement / TrucksManagement
└── DriverLayout
    ├── Sidebar / Header
    └── DriverDashboard / My trips view
```

- `App` owns the session, active view, user/truck/trip lists, selected user/truck IDs, dashboard counts, and loading/error state. It passes data by props and mutations/navigation by callbacks.
- `LoginPage`: `onLogin`, `loading`, `error`, `onShowRegister`; `RegisterPage`: `onRegister`, `loading`, `error`, `onShowLogin`. Both own controlled inputs.
- `AdminLayout` and `DriverLayout`: `user`, `activeView`, `onNavigate`, `onLogout`, and `children`. `Header` receives `title`, `user`, and `onLogout`; `Sidebar` receives `role`, `activeView`, and `onNavigate`.
- `AdminDashboard`: `stats`, `error`, and `onNavigate`.
- `UsersManagement`: `users`, `selectedUser`, `loading`, `error`, `onRefresh`, `onSelectUser`, `onCreate`, and `onStatusChange`.
- `TrucksManagement`: `trucks`, `selectedTruck`, `loading`, `error`, `onRefresh`, `onSelectTruck`, `onSave`, and `onDelete`.
- `DriverDashboard`: authenticated `user` and `onNavigate`. The trips view renders only `/api/trajets/mes-trajets` results.
- `api/api.js` centralizes fetch, base URL, bearer-token handling, and HTTP errors. Service modules map to documented endpoints.

## Manual test plan

Run with a local database containing an Admin, an active Chauffeur, and a suspended Chauffeur. Do not include real credentials in screenshots or documentation. Some earlier Admin dashboard and management tests are reported by the project owner, but were not independently observed during this audit. A test date, anonymized account list, and execution evidence were not supplied. The list/detail selection panels and Truck filter were added during this audit and have not been manually tested. “Not verified” means no observed result is available.

| Scenario | Steps | Expected result | Result |
|---|---|---|---|
| Invalid login | Submit incorrect credentials | Error shown; no protected layout | Not verified |
| Admin login/dashboard | Sign in as Admin; open dashboard, Users and Trucks | Role layout and real API lists appear | Owner-reported pass; not independently observed |
| Chauffeur login | Sign in; open My trips | Only `/mes-trajets` results appear | Not verified |
| Chauffeur Admin-view attempt | Sign in as Chauffeur and try to navigate to Users or Trucks | Admin views are not rendered | Not verified |
| Admin endpoint protection | Call `GET /api/users` with Chauffeur token | Backend returns 403 | Not verified; direct test blocked by sandbox `listen EPERM` |
| Suspended login | Sign in with suspended account | Backend rejects login; no session | Not verified |
| Suspended access | Suspend an authenticated Chauffeur, then use old access token | Protected request returns 401 | Not verified |
| Create Chauffeur | Admin creates valid account and checks list/count | User appears with role/status; no password shown; Drivers count updates | Owner-reported pass; not independently observed |
| Chauffeur suspend/reactivate | Admin toggles account status | API confirms status; Drivers count continues to count all registered Chauffeurs | Owner-reported pass; not independently observed |
| Immediate statistics sync | Complete Truck or Chauffeur mutation | Corresponding dashboard count refreshes without browser reload | Owner-reported pass; not independently observed |
| Admin account display | Open an Admin account in the user list | Admin role is visible; no unsupported Admin writes are offered | Not verified |
| User/truck selection and detail | Select a row in each management list | Matching detail panel appears and updates after successful writes | Not verified; added during this audit |
| Truck filter | Filter by available, active, and maintenance | List shows only matching non-archived trucks | Not verified; added during this audit |
| User validation/conflict | Submit missing fields or duplicate email | Error shown; form values remain | Not verified |
| Truck rejected mutation | Cause a 400, 403, or 409 response | Error is shown; form values remain; no false success | Not verified |
| Truck create/edit | Admin creates and edits truck | API-confirmed truck appears in list; Total Trucks updates after create | Owner-reported pass; not independently observed |
| Truck detail synchronization | Select a truck, then edit it successfully | Detail panel shows the API-confirmed updated values | Not verified; detail panel added during this audit |
| Truck delete | Confirm delete action | API deletes truck; cancellation preserves it; Total Trucks updates after delete | Owner-reported pass; not independently observed |
| 401/403 UI behavior | Use expired token / restricted endpoint | 401 returns to login; 403 shows access denied and keeps session | Not verified |
| Empty state | Use empty collections | Clear empty-state message | Not verified |
| Keyboard/mobile | Tab through controls and use narrow viewport | Visible focus, labels, no page-level horizontal overflow | Not verified |
| Logout/reload | Sign out, then reload while signed in | Protected view removed; reload requires sign-in | Not verified |

Low-fidelity responsive mockups are included in [`docs/mockups/desktop.svg`](docs/mockups/desktop.svg) and [`docs/mockups/mobile.svg`](docs/mockups/mobile.svg). They are not substitutes for screenshots. No application screenshots were captured: headless Chrome exited with `EPERM` in this environment. A direct backend 403 request was also attempted but could not start because the sandbox denied the MongoDB listener (`listen EPERM`). Required screenshots, anonymized verification-account labels, and direct HTTP 403 evidence remain outstanding.

## Automated verification

The frontend has no automated test script. Record these commands separately from the manual scenarios above:

| Command | Result |
|---|---|
| `npm run lint` (frontend) | Passed after Extension implementation |
| `npm run build` (frontend) | Blocked: `react-router-dom` is declared but could not be installed because this environment cannot resolve `registry.npmjs.org`; Vite cannot resolve the import |
| `npm test -- --runInBand` (backend) | Passed: 1 suite, 11 tests (mileage/fuel service) |

These automated checks do not verify browser login flows, authorization, mobile behavior, or mutation handling. The Router dependency must be installed (`npm install`) in a network-enabled environment before the production build can pass.

## Extension Part 01

### Frontend routes

| URL | Access | Page |
|---|---|---|
| `/login` | Public | Login and in-place registration form |
| `/` | All | Redirect to login or role home |
| `/admin` | Admin | Dashboard |
| `/admin/utilisateurs` | Admin | Existing user management |
| `/admin/camions` | Admin | Existing truck management |
| `/admin/remorques` | Admin | Remorque list |
| `/admin/remorques/nouveau` | Admin | Create remorque |
| `/admin/remorques/:id` | Admin | Remorque detail, edit and archive |
| `/admin/trajets` | Admin | Trip list |
| `/admin/trajets/nouveau` | Admin | Create and initially assign trip |
| `/admin/trajets/:id` | Admin | Trip detail and resource reassignment |
| `/chauffeur` | Chauffeur | Driver dashboard |
| `/chauffeur/trajets` | Chauffeur | Own trips |
| `/chauffeur/trajets/:id` | Chauffeur | Owned trip detail and allowed status advance |
| `/403` | Authenticated | Access denied |
| Any other URL | All | 404 |

`BrowserRouter` keeps the in-memory session. Protected routes return unauthenticated users to `/login` with the requested internal location in router state; successful login returns to that location only when it belongs to the confirmed role, otherwise it returns to that role's home. Tokens are sent only in the `Authorization` header. There is no server logout endpoint.

### Remorques contract

Remorque fields are `registrationNumber` and `type` (required on create), `status` (`available`, `maintenance`, or `active`; defaults to `available`), `currentMileage` (defaults to `0`), and `isArchived` (defaults to `false`). Admin list/detail/create/update use `/api/remorques` and `/api/remorques/:id`. Archive is implemented as `PUT` with `{ "isArchived": true }`; `DELETE` is permanent and is not used for archive. List/detail/create/edit/archive requests use real API data. A 404 detail is rendered as Introuvable.

### Trips contract and availability limitation

`POST /api/trajets` requires `chauffeurId`, `camionId`, `remorqueId`, `departureSite`, `arrivalSite`, `merchandise`, `plannedStartDate`, and `plannedEndDate`. `GET /api/trajets`, `GET /api/trajets/:id`, and `PUT /api/trajets/:id` provide Admin list, detail, and update/reassignment. Assignment is part of create/update; there is no separate assignment route. `GET /api/trajets/mes-trajets` derives the driver from the authenticated JWT. Chauffeur detail uses `GET /api/trajets/:id`; ownership is checked by the backend. `PATCH /api/trajets/:id/status` accepts `à faire`, `en cours`, `terminé`; Chauffeur transitions are forward only.

There is no standalone availability endpoint. The resource selectors load real Admin-visible Chauffeurs, trucks and remorques and filter out inactive Chauffeurs, archived resources and resources explicitly marked in maintenance. This is only a candidate list, not an availability assertion: overlap, maintenance-rule, worn-tire, and other backend rules are finally checked on create/update. A 409 displays the backend `message` and leaves entered form values intact. Error responses use `{ success: false, message }`; the shared backend handler does not return structured `details`.

### Extension component map

`App` / `RoutedApp` → route guards → `AdminLayout` or `DriverLayout` (`Outlet`) → dashboard, existing Users/Camions pages, remorque pages and trip pages. `fleetService.js` contains the new remorque/trip adapters and uses the existing `apiRequest` helper. Lists and details load in effects with abort/stale-response protection. Mutations are event driven and only update visible success state after a positive API response.

### Extension verification

The manual checklist is in [`docs/extension-manual-test-plan.md`](docs/extension-manual-test-plan.md). Source inspection is not runtime evidence. Record actual response status/body, role, and URL after testing against the local backend. Resource availability conflicts, direct-route reloads, 403 ownership, role separation, and responsive browser behavior still require runtime/manual verification. The Vite development server supports SPA routes; a production static host must be configured to serve `index.html` for application paths.
