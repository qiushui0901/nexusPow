# API And Binding Guide

Use this file as a generic checklist for test-data API discovery and binding validation.

## Rules

- Prefer the project's documented test APIs, generated clients, frontend callers, or service handlers as evidence.
- Do not hardcode business-specific hosts, paths, IDs, enums, account lists, or object types in this shared skill.
- Before writing data, confirm environment, authentication, required fields, status transitions, and rollback or isolation.
- After writing data, validate through a read path such as detail, list, status, logs, or an existing test report.
- Record request and response summaries only. Never store raw credentials or personal data.

## Request Ledger

For every write or reuse operation, record:

- `operation`
- `tool_or_api`
- `environment`
- `body_summary`
- `response_id_path`
- `source_evidence`
- `validation_method`

## Binding Ledger

For every object dependency, record:

- `parent`
- `child`
- `relationship`
- `validation`
- `blocker_if_missing`

Project-specific API examples belong in the target project's own documentation or business skill, not in this shared template.
