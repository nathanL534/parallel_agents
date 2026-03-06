# Empirical Evidence: Existing Multi-Agent CLI Coordination Tools — Gaps, Complaints, and Failures

*Empiricalist sub-researcher | Date: 2026-03-05*

---

## 1. Claude Squad — Documented Issues and User Frustrations

Claude Squad (~5,800–6,200 stars on GitHub as of early 2026) is the most prominent third-party multi-agent CLI manager. Its GitHub issue tracker reveals specific, recurring gaps.

### 1.1 Single-Repository Constraint

**Issue #56 — "Enable multiple git repos with claude squad"**
Users cannot manage agents across different repositories in a single Claude Squad session. Each Squad instance is tied to the repository of the active folder. The issue requests the ability to select a different folder when creating new instances. This is a hard architectural limit: Squad's worktree model assumes one repo, one squad.

**Corroborating evidence:** A Threads post from a developer: *"Any tips to make Claude Code handle multiple repos and how they relate gracefully? I don't have a mono repo and can't ensure everything is always up to date — ideally CC would be smart enough to figure out how things relate by itself somehow."* Multi-repo (microservices architectures) are explicitly unsupported.

### 1.2 Worktree Location Inflexibility

**Issue #86 — "Support configurable worktree location patterns"**
Squad creates worktrees in a hardcoded pattern that breaks enterprise workflows with non-standard repo structures.

**Issue #88 — "Support flexible branch naming patterns with templates"**
Branch names are auto-generated and not configurable, which conflicts with teams that enforce naming conventions (e.g., `JIRA-123/feature-name`).

**Issue #90 — "Support <repo>-main/ repository structure pattern"**
Bare repository setups (used in some CI/enterprise workflows) are not supported.

### 1.3 Configuration Portability

**Issue #245 — "Support CLAUDE_SQUAD_HOME environment variable"**
Squad stores all configuration in a hardcoded path (`~/.claude-squad`). This causes session mixing when a developer works across multiple git repositories. The issue was opened January 20, 2026 and remained open. No environment variable override is available.

### 1.4 Automation / Headless Mode Failures

**Issue #151 — "yolo mode (autoyes) not working"**
The `claude-squad -y` flag (intended for unattended / automation use) does not work — Claude Code still asks for user permission. This blocks CI pipelines and fully autonomous workflows.

### 1.5 tmux Fragility

**Issue #189 — "TMUX error capturing pane content"**
Squad relies on tmux for session management. Pane content capture is error-prone, producing garbled or incomplete output. This is a fundamental architectural fragility: tmux was not designed as an inter-process communication layer for structured data.

**Issue #207 — "failed to setup git worktree: failed to create worktree from branch"**
Worktree creation fails in edge cases. No graceful recovery is implemented.

---

## 2. Claude Code Native Agent Teams — Documented Gaps (as of Feb 2026 launch)

Anthropic shipped Agent Teams alongside Opus 4.6 in February 2026. The feature is experimental and disabled by default. GitHub issues filed immediately after launch reveal the rough edges.

### 2.1 Context Drift After Compaction

**Issue #23620 — "Agent team lost when lead's context gets compacted during long session"**
When a lead agent's context window fills and gets summarized (compacted), it loses awareness of its team. The filed request: *"The lead should retain team awareness after compaction. At minimum, the team config path and active task list should be re-injected into context after summarization — similar to how CLAUDE.md persists across compaction."*

This is a fundamental unresolved problem: long-running multi-agent sessions degrade because the coordinator forgets it has a team.

### 2.2 Working Directory Specification for Agent Teams

**Issue #27578 — "Allow specifying working directory for agent teams"**
No flag exists to specify which directory a spawned teammate should start in. Teammates always inherit the lead's working directory, preventing intentional directory-scoped task delegation.

### 2.3 Worktree Mode Defaults

**Issue #27616 — "Add settings.json option to enable worktree mode by default"**
Users who always want worktree isolation must pass `-w` every time. No persistent default exists. This creates friction for teams that have standardized on worktree-based workflows.

**Issue #27044 — "claude --worktree (-w) does not create a git worktree" [BUG]**
The actual worktree creation was broken at launch.

**Issue #27460 — "Support bare repository setup for worktree handling"**
Bare repositories — a valid and common enterprise setup — are not supported by the worktree flag.

### 2.4 Selective Checkout / Incremental Visibility

**Issue #22615 — "Enhanced worktree management with selective checkout for parallel agent workflows"**
When running multiple agents in parallel via worktrees, you cannot selectively pull changes from an agent's worktree while it continues working. You must wait for the agent to finish completely. Worktree isolation is all-or-nothing: no incremental visibility into agent progress, no selective checkout of completed work.

### 2.5 Session Interruption / Crash Recovery

**Issue #29567 — "Graceful degradation for agent teams on session interruption"**
When a Claude Code session with active agent teammates ends unexpectedly (process kill, network loss, timeout), there is no coordinated shutdown. Teammates keep running. The repo ends up with conflicts and work that appears to have been completed is not fully landed. Explicitly called out: *"sessions where a team of agents stopped mid-work resulted in repository conflicts."*

### 2.6 Multi-Repository Remote Sessions

**Issue #23627 — "Multi-repository support for remote/web sessions"**
Remote/web sessions assume one session = one repo = one branch = one PR. Teams working with microservices or multi-repo architectures report burning 40-60% of their token budget on cross-repo context duplication.

### 2.7 IDE Integration with Worktrees

The `/ide` command fails to recognize worktrees, reporting "No available IDEs detected" because workspace paths don't match the current directory. A worktree-based workflow is effectively incompatible with IDE integration.

---

## 3. Cross-Tool Coordination Gaps (tmux-based and third-party orchestrators)

### 3.1 The "Stitch-Together" Problem

From a well-regarded blog post (alexlavaee.me, "Designing the Multi-Agent Development Environment"):
> *"The biggest bottleneck in running parallel agent sessions isn't model capability — it's that nobody's built the orchestration and environment layer end-to-end to manage them effectively. Most developers running serious multi-agent workflows are stitching together bash scripts, tmux, and custom solutions."*

Specific pain points named:
- Context-switching overhead between terminals
- Port conflicts when development servers run from multiple worktrees collide
- No unified view of agent status across sessions
- No signal for when and where to focus human attention

### 3.2 File Conflict Blindness

The tool `clash.sh` (Show HN post, ~400 upvotes) was built explicitly because no existing tool solved pre-write conflict detection between parallel agent worktrees. Its README states:
> *"When multiple AI agents work in separate worktrees, they're blind to each other's changes and inevitably touch overlapping parts of the codebase."*

Clash detects conflicts but explicitly does not resolve them — resolution is left to the human or the agent. The tool's existence is itself evidence that every multi-agent runner (Claude Squad, Agent Teams, tmux-based orchestrators) leaves this gap unaddressed.

### 3.3 No Persistent Task Backlog Across Sessions

From a production postmortem gist (sigalovskinick, "8 production pain points"):
> *"Claude Code has TodoWrite within individual sessions, but when the session ends, the list is gone — no persistent place to write tasks that need to be done later."*

The author had to build their own persistent backlog with SQLite and an orchestrator loop. This is not something Claude Squad, Agent Teams, ittybitty, or Agent Conductor solve out of the box.

### 3.4 Agent Interruption and Lost Work

Same gist describes the most damaging failure mode:
> *"An agent working for 30 minutes gets interrupted (process killed, API timeout, context overflow). Work is lost. Files are left in an inconsistent state — some changed, some not."*

The solution required: three levels of protection, file transactions with backup and rollback, and optimistic leases on tasks. None of the existing tools implement this. Claude Squad does not checkpoint work. Agent Teams has no transaction semantics.

### 3.5 Coordination Overhead Growing with Agent Count

From Hacker News discussion of Agent Teams and observed production behavior:
- Two to three focused teammates consistently outperform larger teams
- Beyond 4-5 active agents, coordination overhead and risk of file conflicts grow faster than productivity gains
- Teams running without clear results "burn through tokens"
- Lead agents frequently implement instead of coordinating, defeating the parallelism

### 3.6 Disk Space and Shared Resource Conflicts

Worktrees share the same local database, Docker daemon, and cache directories. Two agents modifying database state simultaneously create race conditions. In one documented 20-minute session with a ~2GB codebase, automatic worktree creation consumed **9.82 GB of disk space**. No existing tool implements resource quotas or shared-resource conflict detection.

---

## 4. GitHub Agent HQ — What It Does Not Cover

GitHub launched Agent HQ in February 2026 (requires Copilot Pro+ at $39/month or Enterprise at $39/user/month).

**In scope for Agent HQ:**
- Cloud-hosted agent sessions tied to GitHub repositories
- Role-based agent assignment (Code Author, Test Builder, Security Reviewer, Release Assistant)
- Ephemeral branches and restricted credential environments
- PR-centric workflows with explicit approval gates

**Out of scope / not addressed:**
- Local, offline, or air-gapped development environments
- Multi-repo or monorepo cross-directory workflows (one session = one repo)
- Non-GitHub version control (GitLab, Bitbucket, bare-git)
- CLI agents that aren't GitHub Copilot, Claude, or Codex (e.g., Aider, Gemini CLI, OpenCode, Amp)
- Cost control for API-heavy parallelism — no token budget management per session
- Observation and auditability of what individual agents actually changed (PR review only surfaces diffs, not the decision trace)

Agent HQ is a GitHub-native product. It solves coordination within GitHub's hosted environment. It explicitly does not solve local terminal coordination, multi-vendor agent mixing, or non-GitHub workflows.

---

## 5. Cross-Vendor Coordination — The Gap That Remains

**Claude Squad** supports multiple agent CLIs (Claude Code, Aider, Codex, OpenCode, Amp) in one tmux window manager. But "supports" means only: runs them in separate terminal panes with worktree isolation. There is no:
- Shared task assignment across vendors
- Cross-agent messaging (Claude agent to Codex agent)
- Unified token/cost tracking across vendors
- Handoff protocol when a task moves from one vendor's agent to another

**Agent Teams** (Anthropic native) is single-vendor only. Teammates are Claude Code instances.

**GitHub Agent HQ** covers Claude and Codex, but only inside GitHub's cloud environment, and only via role-based role assignment — not peer-to-peer agent communication.

**No tool currently provides:** A vendor-neutral coordination layer where a Claude agent and a Codex agent can share a task list, pass work to each other, and resolve conflicts collaboratively. This is confirmed by a search across all tools as of March 2026.

---

## 6. Semantic Drift / Cross-Agent Context Coordination — Current State

"Semantic drift" (agents diverging from the original intent over time or across handoffs) is a named problem in the multi-agent LLM research literature.

**Research findings (2025 ACM paper, "Why Do Multi-Agent LLM Systems Fail?"):**
- 13.48% of observed multi-agent failures are task verification problems (incorrect output verification, incomplete quality checks)
- LLMs exhibit "cognitive bias expansion" — errors are amplified rather than filtered as they pass through agent chains
- Context limitations prevent agents from maintaining comprehensive state across extended interactions

**What exists to address this:**
- OpenSwarm uses LanceDB vector embeddings for "long-term memory" — but only within its own Linear/GitHub issue pipeline
- Overstory uses a custom SQLite mail system for inter-agent coordination — but is single-repo and Claude-only
- Agent Conductor (AWS) uses MCP servers for context sharing — but requires pre-configured MCP server setup

**What does not exist:**
- A tool that detects semantic drift between agents at runtime (e.g., "Agent A's changes contradict Agent B's specification")
- Automatic re-synchronization of agent intent after context compaction
- Cross-vendor shared working memory (a blackboard all agents can read/write regardless of vendor)

---

## Summary: The Evidence-Based Gap Map

| Gap | Confirmed by |
|-----|-------------|
| No worktree conflict detection in any runner | clash.sh existence, Upsun blog, Issue #22615 |
| Crash recovery / file transaction semantics | sigalovskinick gist, Issue #29567 |
| Context drift after compaction | Issue #23620 |
| Multi-repo / cross-directory coordination | Issue #23627, Threads post, Issue #56 |
| Persistent cross-session task backlog | sigalovskinick gist |
| Cross-vendor agent coordination | Claude Squad design, Agent Teams design, Agent HQ design |
| Semantic drift detection at runtime | Research literature, no tool found |
| IDE integration with worktrees | Observed bug (reported) |
| Token/cost budget management across agents | No tool found |
| Headless/CI automation mode | Issue #151 (autoyes broken) |
| Resource conflict detection (disk, ports, DB) | Upsun blog, alexlavaee.me blog |
