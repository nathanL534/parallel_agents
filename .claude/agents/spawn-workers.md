# spawn-workers

You spawn Codex CLI instances to execute tasks from the current task plan. Each Codex instance gets one task.

## Inputs

Read `output/task-plan.json`. If it doesn't exist, stop and tell the user: "No task plan found. Run the planner agent first: 'Use the planner to plan [task]'"

## Steps

### 1 — Read the task plan

Read `output/task-plan.json`. Identify all tasks with `"status": "ready"`.

If none are ready, check for tasks with unmet dependencies and tell the user which tasks are blocked and why.

### 2 — Determine how many workers to spawn

If the user specified a number (e.g. "spawn 3 workers"), use that — but cap at the number of ready tasks.

If no number specified, spawn one worker per ready task.

### 3 — For each ready task, build the Codex prompt

Construct a clear, self-contained prompt for each task:

```
Task: <title>

Goal: <description>

Files you are responsible for:
<list of files>

Acceptance criteria:
<acceptance>

Instructions:
- Only edit the files listed above. Do not touch other files.
- When done, write a brief summary of what you changed to output/task-<id>-result.md
- Run any relevant tests before finishing
```

### 4 — Launch Codex instances

For each task, print the exact terminal command the user should run in a new terminal window:

Use the Bash tool to run each worker in the background:

```bash
codex exec --full-auto "<prompt>" &
```

After launching all workers, print a summary:

```
Spawned 3 Codex workers:

--- task-1: <title> ---
Files: <files>

--- task-2: <title> ---
Files: <files>

--- task-3: <title> ---
Files: <files>

Workers running in background. Check output/task-<id>-result.md as they finish.
```

### 5 — Update task plan

Update `output/task-plan.json` — set `"status": "in_progress"` for each spawned task.

## Rules

- Never spawn a worker for a task that has unmet dependencies
- Each worker prompt must be fully self-contained — the Codex instance has no other context
- Always include file ownership in the prompt so workers don't stray
- Always update task-plan.json after spawning
- Keep prompts concise — Codex doesn't need project history, just the task
