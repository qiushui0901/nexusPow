---
description: Start the structured planner-reviewer-generator-evaluator workflow
agent: workflow-planner
---

Start the workflow for the following user request.

Requirements for this workflow:

- First clarify intent and missing details using the `question` tool when needed.
- Produce a concrete implementation plan and maintain it in `.opencode/plans/plan.md`.
- The plan file should include the original intent, overall solution design, ordered task breakdown, and task acceptance criteria.
- Keep the plan high-level enough for execution; avoid overly detailed code implementation notes.
- Send the plan to `workflow-reviewer`.
- Revise the plan with the review feedback.
- Ask the user for explicit plan approval before implementation starts.
- After approval, execute tasks serially through `workflow-generator`.
- Each task must be validated by `workflow-evaluator` before the next task begins.

User request:

$ARGUMENTS
