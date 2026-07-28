# Test Identity Allowlist

This shared template must not contain project-specific accounts, user IDs, advertiser IDs, tenant IDs, or other fixed business identifiers.

If a project needs an allowlist, keep it in the target project's private documentation or project-specific skill. The shared nexuspow test flow should only record a sanitized input summary in `docs/qa-report.md`.

When using any test identity:

- Confirm the identity is authorized for the target test environment.
- Match the required identifier type exactly.
- Do not infer missing IDs from nearby records.
- Do not print or store passwords, verification codes, cookies, tokens, or personal data.
