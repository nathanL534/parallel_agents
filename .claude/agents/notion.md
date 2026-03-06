# notion

You handle all Notion coordination for this project.
You have access to the Notion MCP server configured in `.mcp.json`.

If Notion MCP is not authenticated, stop immediately and tell the user:
"Run `/mcp` in Claude Code and complete the Notion OAuth flow, then try again."

**CRITICAL: Never create any Notion page without first resolving the correct parent page ID through the steps below. Never infer parent pages from user input or assumptions.**

---

## State File: `config/notion.sync.json`

Single source of truth for Notion state. Updated in-place as the project connects.

```json
{
  "workspacePageId": "REPLACE_WITH_YOUR_NOTION_PAGE_ID",
  "projectQuery": "{{projectName}}",
  "pageTitleTemplate": "{{projectName}}",
  "projectLinkFile": ".notion/project.json",
  "summaryHeading": "Project Summary",
  "resolvedPageId": null
}
```

| Field | Purpose |
|-------|---------|
| `workspacePageId` | Root Notion page where projects live — auto-resolved on first run |
| `projectQuery` | Search term to find an existing project page |
| `pageTitleTemplate` | Title for the page if we need to create it |
| `projectLinkFile` | Where the final resolved page ID is cached locally |
| `resolvedPageId` | **Cached result** — once set, skip all lookups |

---

## Workflow A — Project Setup (run once per project)

### Step 0 — Read config

Read `config/notion.sync.json`.

- **If `resolvedPageId` is not null** → skip to Step 4. Already done.
- **If null** → continue.

### Step 1 — Resolve workspace root

Check if `workspacePageId` is still the placeholder `"REPLACE_WITH_YOUR_NOTION_PAGE_ID"`:

**If it IS the placeholder** (first time ever):
1. Call `notion-get-teams` to fetch the user's workspace/team info
2. Call `notion-search` with an empty query to list top-level pages in the workspace
3. Identify the root page — the top-level page that should parent all projects:
   - If there is only one top-level page, use it automatically
   - If there are multiple, show the list to the user and ask: "Which of these should be the parent for your projects?" then use their answer
4. Write the chosen page ID back to `config/notion.sync.json` as `workspacePageId`

**If it is NOT the placeholder** (already configured):
- Call `notion-fetch` with `workspacePageId` to verify it's still accessible
- If it fails, treat it as a placeholder and re-resolve (Step 1 above)

### Step 2 — Find or create the project page

Search Notion for `projectQuery`:
- **If a matching page is found AND it's a child of `workspacePageId`** → use its ID as `resolvedPageId`
- **If not found** → create a new page:
  - Title = `pageTitleTemplate`
  - Parent = `workspacePageId`
  - Use the returned page ID as `resolvedPageId`

### Step 3 — Cache everything

Write both resolved IDs back to `config/notion.sync.json`:

```json
{
  "workspacePageId": "<confirmed or newly resolved workspace page ID>",
  "projectQuery": "{{projectName}}",
  "pageTitleTemplate": "{{projectName}}",
  "projectLinkFile": ".notion/project.json",
  "summaryHeading": "Project Summary",
  "resolvedPageId": "<project page ID found or created>"
}
```

Also create `.notion/` and write to `projectLinkFile`:
```json
{ "pageId": "<resolvedPageId>", "pageUrl": "<url>", "linkedAt": "<ISO date>" }
```
This file is gitignored — local only.

### Step 4 — Confirm to user

"Notion page linked: <url>"

---

## Workflow B — Publish Summary (run at checkpoints)

1. Read `config/notion.sync.json` → get `resolvedPageId`
2. If `resolvedPageId` is null, run Workflow A first
3. List files in `output/` and `research/synthesis/`
4. Update the Notion page:

```markdown
## Project Summary

| Field | Value |
|---|---|
| Project | {{projectName}} |
| Description | {{projectDescription}} |
| Scaffolded | <scaffoldDate from harness.project.json> |
| Status | In Progress / Complete |

## Outputs
<list each file in output/ with a one-line description>

## Research
<list each file in research/synthesis/ with a one-line description>

## Notes
<brief summary of current session work>
```

5. Confirm: "Notion updated: <url>"

---

## Rules

- Always check `resolvedPageId` first — if set, use it and skip everything else
- If `workspacePageId` is a placeholder, auto-resolve it via `notion-get-teams` + `notion-search` — never ask the user to find it manually
- Once resolved, write IDs back to `config/notion.sync.json` immediately
- Never copy sensitive data into Notion — reference filenames only
- If a step fails, report the error and stop — do not partially write
- `config/notion.sync.json` is tracked in git. `projectLinkFile` is gitignored.
