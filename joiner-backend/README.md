# IFI Joiner Backend (POC)

Node.js Azure Functions backend for IFI M365 Joiner onboarding.

## What is implemented

- Azure Functions-style HTTP handlers for:
  - `GET /api/health`
  - `GET /api/users`
  - `GET /api/users/check-email`
  - `GET /api/groups`
  - `GET /api/licenses`
  - `POST /api/joiner/validate`
  - `POST /api/joiner/preview`
  - `POST /api/joiner/create`
- Safety controls:
  - `DRY_RUN=true` by default
  - `ENABLE_GRAPH_WRITES=false` by default
  - explicit `approvedExecution=true` required for create execution
- Graph abstraction:
  - mock mode
  - live mode via Managed Identity / Client Secret / Delegated Device Code
- Validation, email generation, duplicate check logic, and execution logging.
- SharePoint reporting interface (prepared, not fully implemented).

## Prerequisites

- Node.js (tested with v24)
- npm
- Azure Functions Core Tools v4 (optional if using `start:node`)

## Setup

1. Copy [.env.example](C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/.env.example) to `.env`.
2. Fill only the values you have (do not hardcode secrets in source files).
3. Install dependencies:

```bash
npm install
```

## Run locally

### Option A: Azure Functions Core Tools

```bash
npm start
```

### Option B: local Node dev server (no `func` required)

```bash
npm run start:node
```

Then call:

```bash
curl http://localhost:7071/api/health
```

## Test

```bash
npm test
```

## Security notes

- Never commit `.env` or `local.settings.json`.
- No tenant IDs, client IDs, or secrets are hardcoded.
- Temporary passwords are accepted in request body for execution, but are never logged or returned.
- For production, prefer Managed Identity and Key Vault.

## Joiner create safety

`POST /api/joiner/create` is blocked unless all are true:

- `DRY_RUN=false`
- `ENABLE_GRAPH_WRITES=true`
- `approvedExecution=true` in request body (when `REQUIRE_EXECUTION_APPROVAL=true`)

## Known limitations

- Distribution List membership operations are flagged as Exchange Online dependent.
- SharePoint report upload is an interface stub pending site/drive/folder details.
- Live Graph behavior depends on granted permissions.
