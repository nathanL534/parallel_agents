# Theoretical Framework: multi-cli-user-complaints-2026-03-05b
Date: 2026-03-05
Researcher: theorist

## Question Framing
What mechanism explains repeated user demand for running multiple CLI coding agents on one repository without interference? The mechanism to explain is not just "conflicts happen," but why conflict clusters into two distinct classes: (1) filesystem/state conflicts (overwrites, merge churn, branch/worktree friction), and (2) semantic/context conflicts (agents diverge on intent, stale/shared instructions, context drift even when file boundaries exist).

## Applicable Frameworks

### [Established] Coordination Theory (Malone & Crowston, 1994)
- **Origin**: Organization science + CSCW + distributed systems synthesis in ACM Computing Surveys.
- **Core claim**: Coordination is management of dependencies among activities; failures occur when dependency-management mechanisms are weaker than dependency density.
- **Fit to our question**: Parallel CLI agents increase dependency density (shared files, shared config, shared intent state). User complaints map to dependency types: shared resource dependency (same files), producer-consumer dependency (agent A edits assumptions agent B reads), and task-subtask dependency (orchestration overhead).
- **Limitations**: Framework is broad and descriptive; it does not prescribe concrete isolation primitives by itself.
- **Source**: [The interdisciplinary study of coordination (DOI 10.1145/174666.174668)](https://crowston.syr.edu/bibcite/reference/6660)

### [Established] Concurrency Control / Isolation (Bernstein et al., 1987; Herlihy & Wing, 1990)
- **Origin**: Database transaction theory and concurrent object correctness.
- **Core claim**: Throughput gains from concurrency require isolation and correctness constraints; without them, interleavings cause invalid states and expensive recovery.
- **Fit to our question**: User reports of "one agent overwrites another" are the code-edit analogue of write-write conflicts. Worktrees function as isolation boundaries analogous to transactional separation; lack of isolation yields conflict/recovery loops (manual merge, revert, rerun).
- **Limitations**: Software-development tasks are not strict transactions; semantic intent is harder to serialize than file writes.
- **Source**: [Concurrency Control and Recovery in Database Systems](https://www.microsoft.com/en-us/research/people/philbe/book/)
- **Source**: [Linearizability: A Correctness Condition for Concurrent Objects (DOI 10.1145/78969.78972)](https://cir.nii.ac.jp/crid/1364233268140302848)

### [Established] Transaction Cost Economics (Williamson)
- **Origin**: Organizational economics (governance structure choice under coordination/monitoring costs).
- **Core claim**: As coordination/monitoring costs rise, governance must shift to structures that reduce opportunistic interference and measurement burden.
- **Fit to our question**: Demand signals for integrated orchestration (native worktree/task management) appear when manual coordination costs exceed expected productivity gains from parallel agents.
- **Limitations**: Economic abstraction does not capture model-specific context-window/pathology effects.
- **Source**: [The Economics of Organization: The Transaction Cost Approach (DOI 10.1086/227496)](https://cir.nii.ac.jp/crid/1360011143632359296)

### [Emerging] Agent-Orchestration-as-Product Pattern (2025-2026 issue/discussion evidence)
- **Origin**: OSS issue trackers + practitioner discussions around Claude Code/Codex-style workflows.
- **Core claim**: Users are converging on "isolation + orchestration" as a first-class requirement, not a workaround.
- **Fit to our question**: Repeated requests for built-in worktree orchestration and parallel task control indicate unmet demand beyond raw model quality.
- **Limitations**: Evidence is noisy and community-skewed; many sources are feature requests rather than controlled studies.
- **Source**: [anthropics/claude-code #4963](https://github.com/anthropics/claude-code/issues/4963)
- **Source**: [anthropics/claude-code #10599](https://github.com/anthropics/claude-code/issues/10599)

## Proposed Explanatory Model
Model type: **my own synthesis** constrained by the established frameworks above.

```
Parallelism pressure + shared repo state
-> dependency density rises
-> failures split by boundary type:

A) State-boundary failure (filesystem conflicts)
   weak write isolation -> overwrite/revert/merge churn

B) Meaning-boundary failure (semantic/context conflicts)
   weak intent/state synchronization -> context drift, conflicting plans, role confusion

-> user response: external governance layers (worktrees, ownership rules, helper CLIs)
-> product demand: native isolation + native orchestration + shared state protocol
```

Concrete demand signals (direct complaints/discussions/issues):
- **Filesystem/state conflicts**
  - "stepping on each other's files... Merge conflicts everywhere. One agent reverts what another just wrote" in r/ClaudeAI discussion (2026-02-08), explicitly naming Claude Code/OpenCode/Codex multi-session behavior. [Source](https://www.reddit.com/r/ClaudeAI/comments/1qzduim/stop_running_multiple_claude_code_agents_in_the/)
  - "Multiple agents, one repo. One overwrites the other... mess" and subsequent tool creation (`git-stint`) to automate isolation and conflict detection. [Source](https://www.reddit.com/r/ClaudeAI/comments/1rj9i82/gitstint_with_claude_code_to_manage_multiple_ai/)
  - GitHub issue requesting isolated worktrees per parallel run as core UX, explicitly to "prevent file conflicts." [Source](https://github.com/anthropics/claude-code/issues/10599)

- **Semantic/context conflicts**
  - "agents stepping on each other's context... context drift" in production multi-agent workflow discussion; mitigation was strict ownership and shared state-file convention. [Source](https://www.reddit.com/r/ClaudeCode/comments/1rj4szq/claude_code_agents_usefulness/)
  - Worktree-specific context/instruction scoping complaint: tool "does not see" parent `CLAUDE.md`, forcing re-init and hacks per worktree. This is a context-governance failure, not a file-write collision. [Source](https://github.com/anthropics/claude-code/issues/705)

- **Coordination overhead as repeated failure mode**
  - Manual orchestration called "complex and error-prone," with high cognitive load for managing worktrees/sessions/merges. [Source](https://github.com/anthropics/claude-code/issues/4963)
  - Directory/worktree integration bugs (`/ide` failing to map worktree relationships) increase orchestration friction and break cross-tool coordination loops. [Source](https://github.com/anthropics/claude-code/issues/8019)
  - Security/path constraints blocking sibling worktree navigation prevented practical parallel workflows before native support. [Source](https://github.com/anthropics/claude-code/issues/2180)

Interpretation: demand is not only "avoid merge conflicts." It is demand for a **coordination substrate** that covers both mutable state isolation and semantic synchronization.

## Testable Predictions
From this theoretical model, we'd expect:
1. Teams using only filesystem isolation (worktrees/branches) but no explicit intent synchronization (ownership map/shared state log) will still report substantial "context drift" and rework.
2. Native orchestration features that reduce coordination transaction costs (spawn/monitor/merge within one interface) will increase effective parallel-agent throughput more than model-quality upgrades alone.
3. Failure reports will bifurcate in telemetry: write-conflict incidents drop sharply after isolation features, while semantic-conflict incidents persist unless shared protocol/state mechanisms are introduced.

## Key Assumptions
- Multi-agent coding sessions are increasingly common enough that coordination failures are visible in public issue/discussion channels.
- Git worktrees are accessible and operationally feasible for target users.
- User-reported complaints in issues/discussions are noisy but directionally valid demand indicators.
- Semantic/context conflicts are not fully eliminable via file isolation alone.

## Cross-Domain Analogies
- **Databases**: serializability/isolation prevents write anomalies, but business-level semantic correctness still needs application constraints.
- **Distributed systems**: consensus on state does not imply consensus on intent; you need protocol plus state machine.
- **Organizations**: adding more workers without coordination redesign increases communication overhead (Brooks/Conway-style effects).

## Open Theoretical Questions
- What is the minimal "shared state protocol" for agent teams that cuts context drift without re-centralizing all work?
- Can semantic conflicts be detected early via intent-diffing (plan divergence metrics) before file diffs appear?
- Which governance pattern scales best by repo topology: strict file ownership, capability-based tool permissions, or event-log-mediated coordination?

## Sources
- [anthropics/claude-code #4963](https://github.com/anthropics/claude-code/issues/4963) — User describes manual parallel-worktree orchestration as high-friction and error-prone.
- [anthropics/claude-code #10599](https://github.com/anthropics/claude-code/issues/10599) — Feature request framing isolated worktrees as required to prevent conflicts in parallel multi-agent runs.
- [anthropics/claude-code #2180](https://github.com/anthropics/claude-code/issues/2180) — Complaint that directory constraints blocked practical worktree workflow.
- [anthropics/claude-code #8019](https://github.com/anthropics/claude-code/issues/8019) — Bug report where `/ide` fails to recognize worktree relationship, creating workflow breakage.
- [anthropics/claude-code #1503](https://github.com/anthropics/claude-code/issues/1503) — Worktree workflow friction with IDE directory matching assumptions.
- [anthropics/claude-code #705](https://github.com/anthropics/claude-code/issues/705) — Context propagation failure across worktrees (`CLAUDE.md` visibility complaint).
- [r/ClaudeAI: "Stop running multiple Claude Code agents in the same repo"](https://www.reddit.com/r/ClaudeAI/comments/1qzduim/stop_running_multiple_claude_code_agents_in_the/) — Direct complaint of file collisions/reverts when running parallel sessions.
- [r/ClaudeAI: "git-stint..."](https://www.reddit.com/r/ClaudeAI/comments/1rj9i82/gitstint_with_claude_code_to_manage_multiple_ai/) — Direct complaint of overwrite mess; evidence of tool creation to handle repeated pain.
- [r/ClaudeCode: "Agents Usefulness"](https://www.reddit.com/r/ClaudeCode/comments/1rj4szq/claude_code_agents_usefulness/) — Discussion explicitly naming context-drift failure under parallel agents.
- [Git worktree documentation](https://git-scm.com/docs/git-worktree.html) — Official isolation primitive definition.
- [Malone & Crowston (1994), Coordination Theory](https://crowston.syr.edu/bibcite/reference/6660) — Core dependency-management lens for interpreting failure modes.
- [Bernstein et al., Concurrency Control and Recovery](https://www.microsoft.com/en-us/research/people/philbe/book/) — Isolation and interference framework.
- [Herlihy & Wing (1990), Linearizability](https://cir.nii.ac.jp/crid/1364233268140302848) — Correctness model for concurrent operations.
- [Williamson (1981), Transaction Cost Approach](https://cir.nii.ac.jp/crid/1360011143632359296) — Governance-choice lens for orchestration demand.
