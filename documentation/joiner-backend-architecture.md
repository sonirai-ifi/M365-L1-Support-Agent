# Joiner Backend Architecture

## Flow

Teams / Copilot Studio -> Joiner skill -> Azure Functions backend -> Microsoft Graph -> Entra ID / M365

## Backend components

- Functions: HTTP endpoints in [src/functions/](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/src/functions)
- Config: [env.js](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/src/config/env.js)
- Graph layer: [graph/](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/src/graph)
- Services: [services/](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/src/services)
- Validation: [joinerValidation.js](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/src/validation/joinerValidation.js)
- Logging: [logging/](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/src/logging)

## Safety controls

- `DRY_RUN=true` and `ENABLE_GRAPH_WRITES=false` by default.
- `joiner/create` is blocked unless explicit write settings and approval are enabled.

## Authentication model

- Preferred: Managed Identity
- Alternative: App Registration with application permissions
- Optional for local diagnostics: delegated device code flow

## Write operation policy

- Group writes only for supported direct-membership group types.
- Dynamic groups are not modified manually.
- Distribution Lists are separated and flagged for Exchange Online handling.
