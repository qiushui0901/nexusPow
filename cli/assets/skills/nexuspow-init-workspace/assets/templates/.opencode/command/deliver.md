---
description: Execute a small, immediately actionable task directly through the generator-evaluator delivery loop
agent: workflow-generator
---

Start direct delivery mode for the following request.

Use this mode only for tasks that can begin immediately without the full planner-reviewer phase.

Requirements for this workflow:

- Treat the request as a single immediately actionable task unless the scope clearly needs decomposition.
- Before implementing anything, call `workflow-evaluator` to define the acceptance contract and test plan.
- Reuse the same evaluator `task_id` for all later validation of this task.
- Implement the task.
- Validate it against the evaluator's previously defined contract.
- If evaluation fails, revise and retry.
- If evaluation fails twice consecutively, stop and report the failure clearly instead of looping forever.

User request:

$ARGUMENTS
