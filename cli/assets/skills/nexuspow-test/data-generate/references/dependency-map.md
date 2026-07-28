# Test Data Dependency Map

Use this file to model generic dependencies between test data objects.

## Generic Rules

- Start from the test scenario and list the minimal data objects required.
- Build dependencies from upstream prerequisites to downstream verifications.
- Validate each object before binding it to another object.
- Stop on approval, permission, missing field, unknown enum, unavailable environment, or unresolved external dependency.
- Do not encode project-specific object names, IDs, accounts, endpoints, or business workflows in this shared file.

## Dependency Template

```text
test identity or fixture
  -> prerequisite resource
  -> configuration object
  -> object under test
  -> trigger or execution input
  -> observable result
```

Trim this template to the current project and record only the sanitized input summary in `docs/qa-report.md`.

## Blocker Template

Record blockers with:

- `data_id`
- `missing_dependency`
- `impact`
- `minimum_information_needed`
- `owner_or_follow_up`
