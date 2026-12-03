# Hotel Rate Comparator using Temporal Workflows

A full-stack TypeScript demo that searches two mock hotel suppliers concurrently, retries transient supplier failures, compares available rates, and returns the cheapest result.

## Stack

- Frontend: React, Vite, TypeScript
- Backend: Node.js, Express, TypeScript
- Workflow orchestration: Temporal TypeScript SDK
- Tests: Jest and Temporal's time-skipping test environment

## Prerequisites

- Node.js 20 or newer
- npm
- Temporal CLI (recommended) or a running Temporal development server

Install the Temporal CLI using the official instructions:
https://docs.temporal.io/cli

## 1. Install dependencies

From the repository root:

```bash
npm run install:all
```

## 2. Start the local Temporal server

In a terminal:

```bash
temporal server start-dev
```

The default local address is `localhost:7233`. The Temporal Web UI is usually available at `http://localhost:8233`.

## 3. Start the backend API

In a second terminal:

```bash
npm run dev:backend
```

The API runs at `http://localhost:4000`.

## 4. Start the Temporal worker

In a third terminal:

```bash
npm run dev:worker
```

The worker polls the `hotel-search-queue` task queue.

## 5. Start the frontend

In a fourth terminal:

```bash
npm run dev:frontend
```

Open the URL printed by Vite (normally `http://localhost:5173`).

## API endpoints

### `POST /api/search-hotels`

Request:

```json
{
  "city": "Guwahati",
  "checkIn": "2026-12-10",
  "checkOut": "2026-12-12"
}
```

Successful response:

```json
{
  "hotel": {
    "hotelId": "hotel-101",
    "name": "Demo Grand Hotel",
    "price": 4200,
    "supplier": "Supplier A"
  }
}
```

If both suppliers fail, the API responds with HTTP 502. If both return empty lists, it responds with HTTP 404 and `No hotels found`.

### Mock supplier endpoints

- `GET /supplierA/hotels?city=Guwahati&checkIn=2026-12-10&checkOut=2026-12-12`
- `GET /supplierB/hotels?city=Guwahati&checkIn=2026-12-10&checkOut=2026-12-12`

The mock behavior is configurable through query parameters:

| Parameter | Meaning |
|---|---|
| `mode=success` | Normal response |
| `mode=empty` | Empty hotel list |
| `mode=error` | HTTP 500 |
| `mode=timeout` | Wait longer than the activity deadline |
| `delayMs=250` | Add a custom delay in milliseconds |
| `failures=2` | Fail the first two calls, then succeed (in-memory counter) |

Example:

```text
http://localhost:4000/supplierA/hotels?city=Guwahati&checkIn=2026-12-10&checkOut=2026-12-12&failures=2
```

The supplier mock routes are intentionally simple and are for local testing only.

## Cancellation

The backend creates a unique Temporal workflow ID per search. If the client disconnects before the response is returned, the backend requests cancellation of that workflow. Temporal cancellation is cooperative: the workflow and activities receive cancellation, and the supplier HTTP activity uses an AbortController to stop its outgoing request.

## Tests

From the repository root:

```bash
npm test
```

The workflow tests use Temporal's test environment. The suite covers supplier A cheaper, supplier B cheaper, deterministic tie-breaking, one supplier failing, both failing, one empty result, both empty results, a slow supplier, retry success, and workflow cancellation behavior.

## Assumptions and limitations

- Supplier APIs are simulated by local Express endpoints; no real hotel inventory or live prices are used.
- The comparison selects the cheapest individual hotel offer across both suppliers. It does not deduplicate the same hotel across suppliers.
- A five-second supplier budget is applied independently to each supplier activity. A supplier that exceeds that budget is treated as unavailable while the other supplier's result can still be used.
- Retries are bounded and apply to transient activity failures. Empty results are valid responses and are not retried.
- Cancellation is best-effort for external HTTP calls and depends on the supplier honoring connection aborts.
- This is a local development/demo setup, not production-hardened authentication, rate limiting, persistence, or deployment configuration.

## GitHub submission

Create a GitHub repository, push this folder, then grant read access to `kaushal@tripare.com` using the repository's Settings → Collaborators section.
