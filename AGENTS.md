# parallel_agents

Exploring and building parallel agent architectures

Scaffolded: 2026-03-05

> This file is read by the OpenAI Codex CLI (`codex`).
> It serves the same role as CLAUDE.md does for Claude Code — project context and workflow instructions.

---

## Goal

*(Describe what you're trying to accomplish. Codex reads this every session.)*

---

## Project Structure

```
parallel_agents/
├── CLAUDE.md                   # Claude Code reads this
├── AGENTS.md                   # Codex reads this (you are here)
├── .claude/agents/             # Researcher personality definitions
│   ├── notion.md               # Notion MCP sync agent
│   ├── master-researcher.md    # Orchestration instructions
│   ├── empiricalist.md         # Evidence & data personality
│   ├── theorist.md             # Frameworks & models personality
│   ├── contrarian.md           # Counter-evidence personality
│   └── falsifier.md            # Falsification personality
├── scripts/
│   └── research.sh             # Research orchestration script
├── research/
│   ├── empirical/              # Empiricalist outputs
│   ├── theoretical/            # Theorist outputs
│   ├── contrarian/             # Contrarian outputs
│   ├── falsification/          # Falsifier outputs
│   └── synthesis/              # Final synthesized briefs
├── data/                       # Input data (gitignored)
└── output/                     # Generated artifacts (gitignored)
```

---

## Research Orchestration

### Why subagents work differently in Codex

Claude Code has a native agent dispatch system — it can invoke `.claude/agents/*.md` files as isolated subagents. Codex has no equivalent built-in mechanism.

**The workaround: Codex can spawn itself.** Because `codex` is a CLI binary, you can invoke it headlessly with a prompt from inside a running Codex session. The master instance orchestrates research by spawning four child `codex` processes — one per researcher — running in parallel as background jobs.

### How to trigger the research team

When asked to research a topic, **always use the script**:

```bash
./scripts/research.sh "<your research question>" "<topic-slug>"
```

Example:
```bash
./scripts/research.sh "What are the tradeoffs of microservices vs monoliths at early-stage startups?" "microservices-vs-monolith"
```

This spawns all four researchers in parallel, waits for completion, then triggers synthesis. Full output lands in `research/synthesis/<slug>-synthesis.md`.

### What the script does (step by step)

1. **Spawns 4 parallel child `codex` processes**, each told to:
   - Read its researcher personality file (`.claude/agents/<name>.md`)
   - Research the question from that perspective
   - Save findings to its designated subdirectory

2. **Waits** for all four to complete (`wait`)

3. **Spawns a synthesis `codex` process** told to:
   - Read the master-researcher instructions
   - Read all four findings files
   - Write the synthesis brief to `research/synthesis/<slug>-synthesis.md`

### Manual invocation (if not using the script)

If you need to invoke a researcher directly, the pattern is:

```bash
codex --approval-mode full-auto --quiet \
  "Read .claude/agents/empiricalist.md to understand your role and personality.
   Your task: Research the following question from an empiricalist perspective.
   Question: <question>
   Save your findings to: research/empirical/<slug>.md
   Follow the output format defined in your agent file exactly."
```

Swap `empiricalist` for any of: `theorist`, `contrarian`, `falsifier`.

### Manual synthesis (after researchers complete)

```bash
codex --approval-mode full-auto --quiet \
  "Read .claude/agents/master-researcher.md for your synthesis instructions.
   All four researchers have completed. Read their findings:
   - research/empirical/<slug>.md
   - research/theoretical/<slug>.md
   - research/contrarian/<slug>.md
   - research/falsification/<slug>.md
   Write the synthesis brief to research/synthesis/<slug>-synthesis.md
   Follow the synthesis format in master-researcher.md exactly."
```

---

## Code Conventions

- Keep functions small and focused
- Prefer explicit over implicit
- No premature abstraction
- Comment only non-obvious decisions

---

## Rules

- Save all outputs to `output/` — never just print them
- All research goes through `scripts/research.sh` (or manual subprocess pattern above) — do not try to inline the sub-researcher work yourself
- Do not commit files from `data/`, `output/`, or `research/` — they are gitignored
- If `codex` is not available in PATH, tell the user to install it: `npm install -g @openai/codex`
