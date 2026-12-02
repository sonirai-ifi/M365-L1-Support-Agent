# M365 L1 Support Agent

## Current status

This repository now includes a Joiner onboarding backend module at [joiner-backend/](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend).

### Implemented

- Joiner backend module scaffolding and API handlers
- Input validation and joiner preview flow
- Email proposal and duplicate check logic
- Graph authentication abstraction (mock/live modes)
- Safe execution gates (`DRY_RUN`, `ENABLE_GRAPH_WRITES`, explicit approval)
- Unit tests for key validation and preview behavior
- Core backend documentation

### Mocked / dependent on tenant permissions

- Live Microsoft Graph reads/writes depend on app registration, consent, and tenant access
- SharePoint report storage integration interface is prepared but not fully implemented
- Distribution List write operations are identified and require Exchange Online integration outside current Graph-only POC

## Key documentation

- Architecture: [joiner-backend-architecture.md](/C:/Users/SoniRai/M365-L1-Support-Agent/documentation/joiner-backend-architecture.md)
- Graph permissions: [joiner-graph-permissions.md](/C:/Users/SoniRai/M365-L1-Support-Agent/documentation/joiner-graph-permissions.md)
- Deployment: [joiner-deployment.md](/C:/Users/SoniRai/M365-L1-Support-Agent/documentation/joiner-deployment.md)
- Backend setup: [joiner-backend/README.md](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/README.md)