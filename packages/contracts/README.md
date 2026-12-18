# Sentinel AI Service — Public Contracts

This directory is the single source of truth for HTTP contracts shared by the
frontend, Java business API, Python AI Runtime and connectors.

## Layout

```text
packages/contracts/
  openapi/
    business-api.v1.yaml   # Public business API (B01: health only)
    ai-runtime.v1.yaml     # Internal AI runtime API (B01: health only)
```

## Conventions

- OpenAPI 3.1 documents; URL version prefix `/api/v1`.
- Unified error shape: `code`, `message`, `requestId`, optional `details`.
- Timestamps are ISO-8601 with timezone; IDs are opaque strings.
- Breaking changes require a new major version path and an ADR/DECISIONS record.
- The contracts are validated in CI by `scripts/validate_contracts.py`.

## Scope at B01

B01 contains only health endpoints and infrastructure conventions. Business
contracts (auth, tenants, knowledge, AI gateway, etc.) start in B02+ and must
be added here before or with the implementation.
