# Joiner Backend Deployment

## Azure resources

- Resource Group
- Storage Account (Functions runtime)
- Function App (Node.js)
- Application Insights
- Key Vault
- (Optional) Managed Identity enabled on Function App

## Configuration

Set environment variables from [joiner-backend/.env.example](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend/.env.example) into Function App settings.

Store secrets in Key Vault and reference them from app settings.

## Deployment steps

1. Provision resources.
2. Enable Managed Identity (preferred) or configure app registration credentials.
3. Assign Graph application permissions and grant admin consent.
4. Deploy code package from [joiner-backend/](/C:/Users/SoniRai/M365-L1-Support-Agent/joiner-backend).
5. Keep `DRY_RUN=true` and `ENABLE_GRAPH_WRITES=false` for initial smoke tests.
6. Validate `GET /api/health`, `GET /api/users`, `GET /api/groups`, `GET /api/licenses`.
7. Test `joiner/preview` before enabling writes.
8. Enable writes only after business approval and change control.

## Monitoring

- Use Application Insights for structured logs and failures.
- Alert on repeated auth failures, Graph throttling, and joiner execution errors.
