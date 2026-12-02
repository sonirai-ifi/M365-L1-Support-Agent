# Joiner Graph Permissions

## Permission model

Use least privilege and avoid broad shortcuts.

## Delegated (local exploratory testing)

- `User.Read` (already available)
- `User.Read.All` (needed for broader user lookup/listing)
- `Group.Read.All` (needed for group discovery)
- `Organization.Read.All` (useful for tenant-level metadata where required)

## Application (backend hosted mode)

Recommended baseline for Joiner POC:

- `User.Read.All` (read users/managers)
- `User.ReadWrite.All` (create user/update profile)
- `Group.Read.All` (discover groups)
- `GroupMember.ReadWrite.All` (add user to supported groups)
- `Directory.Read.All` (directory read metadata as required)

License and manager operations may require additional directory-level rights depending on tenant policy and Graph behavior.

## Managed Identity

If Function App Managed Identity is used, assign equivalent application permissions to the service principal and grant admin consent.

## Per-operation mapping

- `GET /users`, `GET /users/check-email`: user read
- `GET /groups`: group read
- `GET /licenses`: subscribed SKU read
- `POST /joiner/validate`, `POST /joiner/preview`: read-only checks
- `POST /joiner/create`: user create, license assign, manager assign, group membership write

## Consent and governance

- Grant only required permissions.
- Document approval ticket references externally.
- Do not use shared interactive app registrations for unattended production flows.
