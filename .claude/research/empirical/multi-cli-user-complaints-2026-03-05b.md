# Empirical Findings: multi-cli-user-complaints-2026-03-05b
Date: 2026-03-05
Researcher: empiricalist

## Question Framing
What measurable evidence shows real user demand for running multiple CLI coding agents against one repository without collisions, and what failures recur in practice? Specifically: (1) filesystem/state conflicts (branch/worktree/file collisions), vs (2) semantic/context conflicts (agents losing context, ignoring constraints, missing tool inheritance).

## Key Data Points

### [Repeated filesystem-collision demand in Claude Code issue tracker (worktree + parallel requests)]
- **Evidence**: Multiple independent Claude Code issues explicitly ask for worktree-aware parallel workflows and describe manual branch/worktree management as blocking/cumbersome (#10599, #2180, #1503, #8019).
- **Source**: [anthropics/claude-code issue #10599](https://github.com/anthropics/claude-code/issues/10599)
- **Quality**: Medium
- **Notes**: Source type: public issue threads (user-reported). Scope: 4 separate issues over Jun-Nov 2025. Not randomized, but shows repeated demand signal in primary product tracker.

### [Direct branch/worktree collision in Codex: agent switched branches and wrote conflicting changes]
- **Evidence**: User reports Codex running in separate worktree switched to main branch and made conflicting changes; expected behavior explicitly says not to change branch.
- **Source**: [openai/codex issue #3727](https://github.com/openai/codex/issues/3727)
- **Quality**: Medium
- **Notes**: Source type: bug report in official tracker. Single incident but concrete reproduction description and directly matches pain definition.

### [Permission/parallel orchestration failure causes all parallel subagents to halt]
- **Evidence**: Denying one subagent permission halts all parallel subagents; report says partially written work becomes hard to recover.
- **Source**: [anthropics/claude-code issue #2148](https://github.com/anthropics/claude-code/issues/2148)
- **Quality**: Medium
- **Notes**: Source type: bug report with repro steps. Failure mode is orchestration-level, not just one file edit, and directly harms parallel reliability.

### [Filesystem lock/state corruption signal: EBUSY + interrupted runs in integrated terminal]
- **Evidence**: Reported ~every third response interrupted plus reproducible EBUSY locked debug file crash when process restarts.
- **Source**: [anthropics/claude-code issue #11707](https://github.com/anthropics/claude-code/issues/11707)
- **Quality**: Medium
- **Notes**: Source type: bug report with stack trace and environment details (Windows + VS Code terminal). Not explicitly multi-agent only, but consistent with shared state/file handle contention.

### [Subagent tool/permission inheritance failure (semantic + execution context mismatch)]
- **Evidence**: Task-launched agents did not inherit MCP tools despite servers being connected; another issue reports subagents not inheriting permissions in MCP mode, making Task workflow unusable.
- **Source**: [anthropics/claude-code issue #7296](https://github.com/anthropics/claude-code/issues/7296)
- **Quality**: Medium
- **Notes**: Source type: bug reports with environment checks and attempted workarounds; includes cross-reference to related issues (#5465, #2073, #2148), indicating repeated pattern.

### [Plan/act semantic isolation failure: subagents edit during planning and create nested plan interruptions]
- **Evidence**: In plan mode, subagents reportedly modified code prematurely and created nested approval loops; reporter attributes this to poor context/permission isolation between parent and subagent.
- **Source**: [anthropics/claude-code issue #2073](https://github.com/anthropics/claude-code/issues/2073)
- **Quality**: Medium-Low
- **Notes**: Source type: single issue (closed duplicate), but highly specific behavioral description and directly about semantic role-boundary conflicts.

### [Cross-repo demand for isolated multi-root/multi-folder context in Codex]
- **Evidence**: Codex issues request multi-root workspace and additional working folders because single-root handling loses file resolution/context in real workflows (#2909, #2797).
- **Source**: [openai/codex issue #2909](https://github.com/openai/codex/issues/2909)
- **Quality**: Medium
- **Notes**: Source type: enhancement/bug requests. This is more context-boundary demand than direct "agents stepping on same file"; still relevant to multi-agent repo coordination constraints.

### [Community-level signal: high-engagement complaint thread about agents stepping on each other]
- **Evidence**: Reddit thread with high vote count (+217) explicitly describes 2-3 agent sessions "stepping on each other" with merge conflicts and reversions; responses discuss worktrees/tmux as practical mitigation.
- **Source**: [r/ClaudeAI thread: "Stop running multiple Claude Code agents in the same repo"](https://www.reddit.com/r/ClaudeAI/comments/1qzduim/stop_running_multiple_claude_code_agents_in_the/)
- **Quality**: Medium-Low
- **Notes**: Source type: community anecdotal discussion (not controlled data). High engagement suggests this pain is common enough to attract broad attention.

## Evidence FOR the Hypothesis
- Distinct, repeated issue reports across two major CLI-agent ecosystems (Anthropic Claude Code and OpenAI Codex) show the same class of pain: branch/worktree confusion, coordination breakage, and agent-isolation gaps.
- The failures split into two recurring classes:
  - Filesystem/state conflicts: branch switching into wrong tree (#3727), worktree integration gaps (#10599/#2180/#1503/#8019), lock/contention symptoms (#11707).
  - Semantic/context conflicts: subagent permission/tool inheritance failures (#5465/#7296), parent-child plan-mode isolation failures (#2073), session memory/context discontinuity (#5957).
- Public community discussions show users building third-party orchestration wrappers specifically to avoid collisions, a practical revealed-preference signal that native workflows are insufficient.

## Evidence AGAINST the Hypothesis
- Most evidence is issue-thread and forum anecdote data, not telemetry; prevalence and incident rate in the full user base are unknown.
- Some cited failures are adjacent (IDE integration, MCP permission propagation, context compaction) and not exclusively triggered by "multiple agents in one repo".
- Several issues are closed/duplicate/not planned, which does not prove low demand but does reduce certainty that each thread represents a unique unresolved product-wide failure.

## Data Gaps
- No published vendor telemetry on frequency of multi-agent repository collisions (e.g., % sessions with merge conflicts, overwritten files, or branch mis-targeting).
- No controlled benchmark comparing conflict rates between (a) same-worktree parallel runs vs (b) per-agent isolated worktrees.
- No standardized taxonomy from vendors separating filesystem conflicts from semantic/context conflicts in incident reports.
- No longitudinal measure of user outcomes after adopting mitigations (worktrees, orchestration tools, stricter agent boundaries).

## Confidence Assessment
How strong is the empirical evidence overall?
[ ] Strong — multiple high-quality sources, consistent findings
[x] Moderate — some solid data but gaps or inconsistencies
[ ] Weak — limited data, poor quality sources, or contradictory findings

## Raw Sources
- [anthropics/claude-code issue #10599](https://github.com/anthropics/claude-code/issues/10599) — feature request framing parallel multi-agent workflows as "Critical - Blocking my work."
- [anthropics/claude-code issue #2180](https://github.com/anthropics/claude-code/issues/2180) — worktree navigation/security constraints reported as limiting parallel feature workflows.
- [anthropics/claude-code issue #1503](https://github.com/anthropics/claude-code/issues/1503) — /ide friction with worktree-based development.
- [anthropics/claude-code issue #8019](https://github.com/anthropics/claude-code/issues/8019) — /ide fails to recognize worktree relationship.
- [openai/codex issue #3727](https://github.com/openai/codex/issues/3727) — Codex switched branches from separate worktree and made conflicting changes.
- [anthropics/claude-code issue #11707](https://github.com/anthropics/claude-code/issues/11707) — interrupts + EBUSY locked debug file report with repro details.
- [anthropics/claude-code issue #2148](https://github.com/anthropics/claude-code/issues/2148) — denying one subagent permission halts all parallel subagents.
- [anthropics/claude-code issue #5465](https://github.com/anthropics/claude-code/issues/5465) — task subagents fail to inherit permissions in MCP mode.
- [anthropics/claude-code issue #7296](https://github.com/anthropics/claude-code/issues/7296) — task agents do not inherit MCP tool access despite connected servers.
- [anthropics/claude-code issue #2073](https://github.com/anthropics/claude-code/issues/2073) — plan/act subagent instability and context isolation complaints.
- [openai/codex issue #2909](https://github.com/openai/codex/issues/2909) — multi-root workspace limitation causing file resolution/context failures.
- [openai/codex issue #2797](https://github.com/openai/codex/issues/2797) — request for additional working folders across interconnected repos.
- [openai/codex issue #5957](https://github.com/openai/codex/issues/5957) — context compaction causes agent to lose task continuity and prior edit awareness.
- [r/ClaudeAI: Stop running multiple Claude Code agents in the same repo](https://www.reddit.com/r/ClaudeAI/comments/1qzduim/stop_running_multiple_claude_code_agents_in_the/) — high-engagement user discussion explicitly describing multi-agent file collisions.
