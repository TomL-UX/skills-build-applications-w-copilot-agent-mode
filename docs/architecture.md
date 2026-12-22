# OctoFit Tracker architecture

OctoFit Tracker is a three-tier application for a school fitness program. The starter code includes API contracts and intentionally incomplete implementation points so you can use GitHub Copilot agent mode in a test-driven loop.

![Three-tier OctoFit architecture](../.github/images/octofit-architecture.svg)

## Tier boundaries

- **Presentation tier**: React 19, Vite, React Router, Bootstrap, and a shared API client in `octofit-tracker/frontend/src`.
- **Logic tier**: Express and TypeScript routes/services in `octofit-tracker/backend/src` expose `/api/*` behavior on port `8000`.
- **Data tier**: Mongoose models and seed data in `octofit-tracker/backend/src/models` and `src/scripts/seed.ts` persist to MongoDB on port `27017`.

## Ports and environment rules

- MongoDB: `27017`
- Express API: `8000`
- Vite frontend: `5173`
- The browser calls relative `/api` paths. Vite proxies them to `http://localhost:8000`, so the unauthenticated API port stays private in Codespaces. `VITE_API_BASE_URL` can override the base URL.

## API contract

| Capability | Method and path | Expected behavior |
| --- | --- | --- |
| Activity tracking | `GET /api/activities`, `POST /api/activities` | List and create valid activity records. POST accepts `userId`, `teamId`, `type`, and `minutes`; `userId` and `teamId` must be well-formed IDs for an existing user and team; otherwise respond with a deliberate 4xx (never a 500 from a cast error). A created activity stores the submitted `user`, `team`, `type`, and `minutes` plus computed `points` and `occurredAt`. |
| Teams | `GET /api/teams`, `POST /api/teams` | List and create teams with members. Created and listed teams keep the submitted `name` and `mascot`. Reject a team without a name with `400`. |
| Leaderboard | `GET /api/leaderboard` | Return teams ordered by the sum of their activity points, highest first. Each entry has `teamName`, `totalPoints`, and a 1-based `rank`. |
| Workout suggestions | `GET /api/workouts/suggestions/:userEmail` | Recommend workouts from recent activity patterns for the matching seeded user's email address. The first suggestion's `focus` matches that user's goal or recent activity, with a `reason` explaining why. An email with no matching user returns a deliberate 4xx (for example, `404`). |

## Implementation decisions

Record your plan here before editing code.

- Presentation tier decision: Keep API access in a shared client and keep route pages responsible for rendering state. Use React Router for the four routes, Bootstrap for layout, and accessible loading, empty, and error states.
- Logic tier decision: Keep Express route handlers thin and place validation and domain behavior in services. Return deliberate 4xx responses for invalid input or missing records instead of exposing Mongoose cast errors.
- Data tier decision: Define required Mongoose fields and references in the models, then seed valid users, teams, activities, and workouts. Keep persistence behind the backend models.
- Activity tracking approach: Validate `userId` and `teamId` as well-formed IDs for existing records, require a supported activity type and positive minutes, compute points, and set `occurredAt` when creating an activity.
- Team management approach: Require a name and mascot, preserve submitted members, and reject a team without a name with `400`.
- Leaderboard approach: Sum activity points by team, sort descending, and assign a 1-based rank to each returned `teamName`, `totalPoints`, and `rank` entry.
- Workout suggestions approach: Resolve the seeded user by email, inspect recent activity patterns, and return a first suggestion whose focus matches the user's goal or recent activity with a reason; return a deliberate 4xx for an unknown email.

## Test plan

Record the commands you run and what each failure means.

- Data-tier command: `npm run test:data --prefix octofit-tracker/backend`
  - Current result: 4 of 5 tests fail because the required user, team, activity, and workout fields are not enforced by the models.
- API command: `npm run test:api --prefix octofit-tracker/backend`
  - Current result: 4 of 4 tests fail because invalid input returns `501`, leaderboard data is empty, and workout suggestions do not follow user activity patterns.
- Frontend command: `npm test --prefix octofit-tracker/frontend`
  - Current result: 15 of 15 tests fail because API data is not rendered and loading, empty, error, and specific-user workout-request behavior is missing.
- Backend build command: `npm run build --prefix octofit-tracker/backend`
  - Meaning: verifies that the Express and TypeScript backend compiles after API and model changes.
- Frontend build command: `npm run build --prefix octofit-tracker/frontend`
  - Meaning: verifies that the React and TypeScript frontend compiles after presentation changes.

Run the data-tier tests first, then the API tests, and finally the frontend tests. Run both build commands after their respective tier tests pass.
