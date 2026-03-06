# Synthesis: What's Actually Broken and What's Exploitable White Space

*Master Researcher synthesis | Date: 2026-03-05*
*Inputs: empirical/, contrarian/, theoretical/ — existing-tools-gaps.md*

---

## Executive Summary

The multi-agent CLI coordination market has a real and documented set of gaps. The gaps cluster into two categories: (1) infrastructure bugs that incumbents will close within 6-12 months, and (2) a structural missing layer — semantic coordination — that no single vendor has the incentive to build. The exploitable white space is almost entirely in category 2. A new tool that fights on category 1 will be outcompeted by Anthropic's own shipping velocity; a tool that correctly claims category 2 is building something structurally defensible.

---

## What Is Definitively Broken (Evidence Quality: High)

### 1. Crash Recovery and Work Integrity
**The gap:** No multi-agent CLI runner implements file transaction semantics, checkpoint/restart, or task lease expiry. When an agent session dies mid-task, work is partially applied, files are left inconsistent, and there is no re-queue mechanism.

**Evidence:** Issue #29567 (Agent Teams), sigalovskinick production gist (8 failure modes), Alex Lavaee blog. Three independent sources describe the same failure. Agent Teams is labeled "experimental and disabled by default" partly because of this.

**Exploitability:** Medium. Solvable in a third-party tool via OS-level file system monitoring and agent-agnostic checkpointing. But it requires agents to be instrumented or to expose structured state. This is easier for a tool that controls session lifecycle (like Claude Squad) than for a tool that wraps arbitrary agents.

**Incumbent trajectory:** Anthropic will fix this for Agent Teams. Claude Squad may not.

---

### 2. Context Drift After Compaction
**The gap:** When a lead agent's context window fills and gets compacted (summarized), it forgets it has a team. The coordination state — task assignments, teammate identities, shared constraints — is not re-injected after compaction.

**Evidence:** Issue #23620 filed immediately after Agent Teams launch. The filer explicitly proposes the fix (re-inject team config from disk after compaction, same way CLAUDE.md is re-injected). This is a specific, fixable bug.

**Exploitability:** Low. This is Anthropic's bug to fix. It will be fixed. A third-party tool cannot intercept Claude's context compaction.

**Incumbent trajectory:** Will close within months.

---

### 3. Worktree Inflexibility and Multi-Repo Blindness
**The gap:** Claude Squad is architecturally single-repo. Agent Teams do not support specifying which directory teammates should start in. Both tools fail for microservices architectures where the work spans multiple repositories.

**Evidence:** Issue #56 (Claude Squad), Issue #23627 (Agent Teams multi-repo), Issue #27578 (working directory for teammates), multiple developer complaints about multi-repo coordination.

**Exploitability:** Medium-high. This is a design gap, not a bug. The multi-repo architecture requires fundamental changes to how worktrees are modeled — each agent in a different repo, with cross-repo dependency tracking. Current tools assume one repo = one worktree = one branch. A tool designed around multi-repo from the start would have a real advantage.

**Incumbent trajectory:** Anthropic is focused on single-repo workflows. GitHub Agent HQ is explicitly single-repo. This gap will persist for 12+ months.

---

### 4. Pre-Write Conflict Detection Between Agents
**The gap:** Parallel agents are blind to each other's in-progress changes. File conflicts are discovered at merge time, not at edit time. Clash.sh was built to fill this specific gap — its existence and HN reception (multiple Show HN posts) are strong signals that no existing coordination tool solves it.

**Evidence:** clash.sh GitHub README, two separate HN Show HN posts about it, Issue #22615 (selective checkout for parallel agent workflows), Upsun developer center blog.

**Exploitability:** High for a coordination layer that integrates conflict detection into the session manager. Currently, clash.sh is a standalone tool that isn't integrated into Claude Squad, Agent Teams, or any other runner. Integration — "before Agent B writes to files, check if Agent A is writing to the same files" — is something a session manager is uniquely positioned to do.

**Incumbent trajectory:** This is the kind of feature Claude Squad could add as a plugin. Anthropic is unlikely to build it natively (it's a git-level concern, not a Claude-level concern).

---

### 5. No Persistent Cross-Session Task Backlog
**The gap:** When an agent session ends, its todo list ends with it. There is no native mechanism for a lead agent to record "these tasks are not done" in a way that persists for the next session.

**Evidence:** sigalovskinick gist explicitly calls this out and describes building a SQLite backlog from scratch. Sidecar integrates with `td` (task management for agents), but this is a Sidecar-specific integration.

**Exploitability:** Medium. Three tools (Sidecar, Overstory, Agent Conductor) already provide this to varying degrees. It is not a differentiator but rather table stakes for any serious coordination tool.

---

## What Is Structurally Missing (Evidence Quality: High, Exploitability: Highest)

### 6. The Semantic Coordination Layer
**The gap:** Every existing tool solves physical resource conflicts (file writes, git branches, tmux sessions). No tool solves semantic conflicts: agents producing outputs that are locally correct but globally incoherent with the original specification.

Specific manifestations:
- One agent discovers "the API must be backward compatible" — this constraint is not propagated to the other agents
- Agent A refactors a module; Agent B, not knowing about the refactor, builds on the old interface
- Lead agent's original intent is not preserved in sub-agents' context — they work from task descriptions, not from the grounding specification
- No tool verifies that independently-produced changes are semantically consistent before merge

**Evidence:** Research literature (2025 ACM survey, "Why Do Multi-Agent LLM Systems Fail?") — 13.48% of failures are task verification failures, error amplification is a documented LLM chain phenomenon. Production gists from developers building dual-orchestrator systems. The theoretical framework (Blackboard Pattern) shows this is a solved problem in classical multi-agent systems that has not been adapted for LLM-based agents.

**Exploitability:** Highest. This gap is:
- Not being addressed by any existing tool
- Not easily closed by Anthropic (requires a coordination protocol, not a model improvement)
- Not easily closed by GitHub (platform doesn't control agent context)
- Structurally requiring vendor neutrality (no single vendor can define the cross-vendor semantic coordination protocol)

---

### 7. Vendor-Neutral Cross-Agent Coordination
**The gap:** All serious multi-agent coordination tools are single-vendor. Claude Squad manages multiple agent CLIs but only provides session isolation, not coordination. There is no tool that allows a Claude agent and a Codex agent to share a task list, pass work to each other, or receive each other's constraint discoveries.

**Evidence:** Claude Squad design (review of README and issues), Agent Teams design (Claude-only), GitHub Agent HQ design (Claude + Codex but cloud-only and PR-centric), MorphLLM comparisons showing developers do evaluate multiple vendors.

**Why this matters now:** Every major CLI agent (Claude Code, Codex, Gemini CLI, Aider, OpenCode, Amp) now supports MCP. MCP is the first real cross-vendor protocol. A coordination tool built on MCP as the communication layer could legitimately coordinate across vendors for the first time.

**Exploitability:** High but requires correct framing. The market for "developers who run two vendors in parallel" is currently small. But the market is growing fast (Codex launched, Gemini CLI is gaining ground), and the coordination problem becomes more acute as organizations evaluate or use multiple vendors.

**Incumbent trajectory:** No incumbent has the incentive to build this. Anthropic wants Claude coordination. OpenAI wants Codex coordination. GitHub wants GitHub-native coordination. The neutral layer is the structural gap that only a third party can fill.

---

### 8. Cost-Aware Orchestration
**The gap:** No CLI coordination tool tracks token spend per agent, per task, enforces budgets, or stops agents that are burning tokens without making measurable progress.

**Evidence:** HN discussions ("burn through tokens without clear results"), production gist (cost one of the major pain points), Claude Code issue #15685 ("charging developers for error messages"). Multi-agent coordination "uses significantly more tokens than single-agent approaches" — but no tool quantifies or manages this.

**Exploitability:** Medium-high. This is a feature, not a platform. A session manager that exposes `--token-budget-per-agent 10000` and kills agents that exceed it would immediately differentiate from everything that exists. The technical implementation requires intercepting API call logs, which is possible via environment variables that some agent CLIs expose.

---

## What Is Not Exploitable (Do Not Build These)

### Context compaction recovery
Anthropic's bug, Anthropic's fix. Ships within months.

### Basic worktree creation and management
Table stakes, already solved by Claude Squad (despite the bugs). Bugs will be fixed.

### tmux session management
Already done by Claude Squad, ittybitty, Agent Conductor, Sidecar. Crowded and non-differentiated.

### Simple task persistence (SQLite todo list)
Sidecar, Overstory, and Agent Conductor already have this. Building "just a task list" is not a product.

---

## The Actual White Space: What to Build

The defensible white space is a **vendor-neutral semantic coordination layer** that provides:

1. **Shared intent store**: A durable, structured representation of the original goal and its constraints. Every agent (regardless of vendor) reads from this store. Constraint discoveries are written back.

2. **File ownership registry**: Agents declare intent to edit files before editing. Conflicts are detected at declaration time, not at merge time. (Extends clash.sh's model into the session manager.)

3. **Cost governance**: Per-agent token budgets. Agents exceeding budgets or showing no measurable progress (no new commits, no task completions) are warned then killed.

4. **Cross-vendor task queue**: A task queue that any MCP-compatible agent can pull from and write back to. Not vendor-specific — the queue is the neutral coordination point.

5. **Crash recovery**: Agent session state is a transaction log. If a session dies, its in-progress task is returned to the queue with its partial work preserved.

**What this is NOT:** A replacement for Claude Code, Agent Teams, Claude Squad, or Aider. It is a coordination substrate that all of them can plug into.

**Why incumbents won't build it:** Anthropic builds for Claude. GitHub builds for GitHub. No incumbent builds the neutral substrate.

**Why MCP makes it possible now:** MCP provides the cross-vendor tool protocol. A coordination layer that exposes its shared intent store and task queue via MCP becomes accessible to every major agent CLI without per-vendor integration work.

---

## Confidence Assessment

| Finding | Confidence | Evidence Strength |
|---------|-----------|-------------------|
| Crash recovery is a real, unsolved gap | Very High | Multiple independent sources, open issues |
| Semantic drift / coordination layer is missing | High | Research literature + production gists + tool landscape |
| Cross-vendor coordination is structurally absent | High | Tool design analysis + market structure |
| Pre-write conflict detection not integrated into any runner | High | clash.sh existence + no integration found |
| Multi-repo support is genuinely absent | High | Multiple GitHub issues + developer complaints |
| Cost governance absent from coordination tools | High | Multiple HN threads + no tool found |
| Context compaction recovery will be fixed by Anthropic | High | Bug report quality + Anthropic track record |
| Platform solutions will not cover CLI/local workflows near-term | Medium | Based on GitHub Agent HQ pricing/positioning |

---

## Bottom Line

**Build:** A vendor-neutral coordination substrate with semantic state sharing, pre-write conflict detection, cost governance, and crash recovery. Position it as infrastructure, not a product — it makes every agent CLI better, not a replacement for any of them. The MCP ecosystem is the distribution channel.

**Don't build:** Yet another tmux session manager. Yet another worktree wrapper. Yet another Claude-specific orchestrator. These are crowded, non-defensible, and will be superseded by Anthropic's own shipping velocity.

**The real finding:** The gap isn't that existing tools are buggy. The gap is that every existing tool operates at the wrong layer of the stack — they manage sessions (Tier 1) but leave the semantic coordination layer (Tier 2) entirely empty. That's the white space.
