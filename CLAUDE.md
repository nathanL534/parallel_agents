# parallel_agents

Exploring and building parallel agent architectures

Scaffolded: 2026-03-05

## Goal

*(Describe what you're trying to accomplish. Claude reads this every session.)*

## Project Structure

```
parallel_agents/
├── CLAUDE.md                   # Claude Code reads this (you are here)
├── AGENTS.md                   # OpenAI Codex reads this
├── .claude/
│   ├── agents/
│   │   ├── notion.md           # Notion MCP agent — sync + publish
│   │   ├── master-researcher.md# Research orchestrator
│   │   ├── empiricalist.md     # Sub-researcher: evidence & data
│   │   ├── theorist.md         # Sub-researcher: frameworks & models
│   │   ├── contrarian.md       # Sub-researcher: challenges & counter-evidence
│   │   └── falsifier.md        # Sub-researcher: what would disprove this?
│   └── settings.local.json
├── research/
│   ├── empirical/              # Empiricalist's data-driven findings
│   ├── theoretical/            # Theorist's frameworks and models
│   ├── contrarian/             # Contrarian's counter-arguments
│   ├── falsification/          # Falsifier's edge cases and disconfirmers
│   └── synthesis/              # Master researcher's final briefs
├── data/                       # Input data (gitignored)
└── output/                     # Generated artifacts (gitignored)
```

## Agents

### notion
Handles all Notion reads/writes. Use for:
- Creating or linking a Notion tracking page for this project
- Publishing outputs or summaries to Notion
- Pulling existing context from Notion

**Invoke:** "Use the notion agent to create a tracking page for this project"

### master-researcher
Orchestrates the full research workflow. Delegates to all four sub-researchers, then synthesizes findings into `.claude/research/synthesis/`. **This is the only research agent you invoke directly** — it manages the team.

**Invoke:** "Use the master-researcher to investigate [question]"

### Sub-researchers (invoked by master-researcher, not directly)

| Agent | Role | Output |
|-------|------|--------|
| `empiricalist` | Finds hard evidence, data, case studies | `.claude/research/empirical/` |
| `theorist` | Builds frameworks, models, first principles | `.claude/research/theoretical/` |
| `contrarian` | Challenges the thesis, steelmans opposition | `.claude/research/contrarian/` |
| `falsifier` | Finds what would disprove the hypothesis | `.claude/research/falsification/` |

The master-researcher reads all four outputs and synthesizes them into `.claude/research/synthesis/`.

## Rules

- Save all outputs to `output/` — never just print them
- All research goes through `master-researcher` — it orchestrates the team
- Research findings are saved per-researcher in their respective `research/` subdirectory
- Final synthesized briefs live in `.claude/research/synthesis/`
- Use `notion` agent for any Notion operations — never call Notion MCP tools directly

## Notion Integration

This project has Notion MCP configured (`.mcp.json`).
1. Set `workspacePageId` in `config/notion.sync.json` to your Notion root page ID (one-time)
2. Run `/mcp` in Claude Code and authenticate with Notion (one-time OAuth)
3. The first time the `notion` agent runs, it finds or creates the project page and writes the ID back to `config/notion.sync.json` as `resolvedPageId`
4. Every subsequent call reads `resolvedPageId` directly — no search, no round-trip

**Notion rule: Always use the `notion` agent — never call Notion MCP tools directly.**
