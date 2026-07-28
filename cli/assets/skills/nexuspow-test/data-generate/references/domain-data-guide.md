# Domain Data Guide

This shared skill intentionally does not include domain-specific data recipes.

If a project needs specialized data such as rewards, finance objects, commerce objects, content objects, ads objects, account fixtures, or other domain resources, keep those instructions in the target project's own business skill or project documentation.

Generic requirements still apply:

- Use only non-production or explicitly authorized test environments.
- Use minimum viable test data.
- Validate created or reused data before downstream use.
- Stop on approval, publish, permission, or environment blockers.
- Do not store secrets, personal data, fixed account IDs, or project-specific endpoint examples in this shared template.
