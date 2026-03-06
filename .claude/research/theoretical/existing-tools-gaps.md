# Theoretical Framework: What Coordination Layer Is Actually Needed?

*Theorist sub-researcher | Date: 2026-03-05*

---

## Opening Frame: The Coordination Taxonomy

Before analyzing gaps, we need a framework for what "coordination" means in multi-agent CLI contexts. The literature reveals three distinct coordination problems that tools conflate:

1. **Session management** — How do you spawn, monitor, and terminate agent sessions?
2. **Work coordination** — How do agents divide labor without redundancy or conflict?
3. **Context coherence** — How do agents maintain shared understanding of goals, state, and constraints?

Existing tools mostly solve (1). They partially solve (2) via worktrees. Almost none address (3). This framework reveals that the "gaps" are not random bugs — they cluster around a missing conceptual layer.

---

## Framework 1: The Three-Tier Coordination Stack

Current tools operate at two tiers. The missing tier is in the middle.

```
Tier 3: Work Product Layer
  (git commits, PRs, code files — fully solved by worktrees + git)

Tier 2: MISSING — Semantic Coordination Layer
  (shared intent, task ownership, constraint propagation, conflict semantics)

Tier 1: Session Management Layer
  (tmux panes, worktree creation, process lifecycle — mostly solved)
```

**What Tier 2 would need to provide:**

- A shared, durable representation of "what are we building and why" — survives agent restarts, context compaction, and crashes
- An ownership model: which agent owns which file/module/concern, with conflict detection when ownership is contested
- Constraint propagation: when one agent discovers a design constraint (e.g., "the API must be backward compatible"), how does that constraint reach the agents who don't know about it?
- Intent verification: a mechanism to check whether an agent's output is coherent with the original specification, not just syntactically valid

No current tool implements Tier 2. They jump from session management to work product.

---

## Framework 2: Isolation-Coherence Tradeoff

There is a fundamental tension in multi-agent architecture:

**Full isolation** (each agent in its own worktree, no shared context) → No conflicts, but semantic drift is unchecked. Agents produce outputs that are locally correct but globally incoherent.

**Full coherence** (all agents share one context window) → Coordination is possible, but context window limits make this impractical beyond 2-3 agents. This is essentially single-agent with parallelism illusion.

**The design space:**

```
        High Isolation
           |
Claude     |    Git worktrees
Squad      |    (file isolation)
           |
           |        EMPTY SPACE
           |    (semantic coordination
           |     without full coupling)
           |
Agent      |
Teams      |
           |
        Low Isolation — — — — — — — — — High Coherence
           |
        Single Agent
```

The interesting design space — high isolation with semantic coherence — is the empty quadrant. This is where a new tool could position. The key insight: you can have isolated context windows (scalability) AND shared semantic state (coherence) if you separate the working memory from the coordination layer.

The Blackboard Pattern from classical multi-agent systems (circa 1980s AI research) maps directly to this:
- Each agent has private context
- All agents can read/write to a shared "blackboard" (structured shared memory)
- A coordinator mediates access and propagates updates

None of the current CLI multi-agent tools implement a blackboard. They use either message-passing (Agent Teams' mailbox) or file-system side effects (each agent writes code, other agents read the code) as implicit coordination. Both approaches fail at semantic coherence.

---

## Framework 3: The Failure Mode Taxonomy

Research on LLM multi-agent system failures (2025 survey) reveals four primary failure modes:

| Failure Mode | Description | Root Cause |
|------|---------|------------|
| Task Verification Failure | Agent produces wrong output, no one catches it | No quality gate between agents |
| Error Amplification | Agent A's mistake is accepted by Agent B and built upon | No conflict detection in context chain |
| Context Loss | Agent forgets constraints from earlier in the session | Finite context window, no external memory |
| Coordination Breakdown | Agents work on conflicting versions of the same problem | No ownership model |

**Current tool coverage:**

- Task Verification Failure: No tool implements cross-agent output verification. Clash detects file conflicts but not semantic conflicts.
- Error Amplification: No tool detects this. Requires continuous specification-vs-output evaluation.
- Context Loss: Issue #23620 (Agent Teams) is a direct manifestation. No tool provides persistent constraint injection.
- Coordination Breakdown: Partially addressed by worktrees (file-level) but not at semantic level.

The pattern: tools solve physical resource conflicts (file writes, git branches) but not logical/semantic conflicts (intent disagreements, specification drift).

---

## Framework 4: The Principal-Agent Problem in Multi-Agent CLI Systems

In economics, the principal-agent problem arises when an agent acts on behalf of a principal, and the agent's incentives may diverge from the principal's. In multi-agent coding, this manifests as:

**The Human (Principal) → Lead Agent → Sub-Agents (nested agents)**

Each delegation adds a fidelity loss:
- Human's intent → Lead Agent's interpretation (loss 1)
- Lead Agent's interpretation → Sub-Agent's task description (loss 2)
- Sub-Agent's task description → Sub-Agent's implementation (loss 3)

With 3 sub-agents, you have 9 potential fidelity losses compounding. This is why "beyond 4-5 agents, coordination overhead grows faster than productivity gains" — the fidelity loss compounds, not adds.

**What would solve this:** A tool that doesn't just relay task descriptions but also propagates the *original human intent* to every agent, not just the task decomposition. Every agent would have access to: (a) the original specification, (b) its specific task, and (c) a mechanism to flag when its task seems to contradict the specification.

This is a different design than any current tool. Current tools relay tasks downward. A correct design also relays the grounding intent downward and escalates contradictions upward.

---

## Framework 5: The Vendor-Neutrality Thesis

Why do all existing coordination tools cluster around Claude Code specifically?

1. Claude Code is the most capable and widely used CLI agent (first-mover advantage)
2. Claude Squad was built by a team specifically targeting the Claude ecosystem
3. Anthropic's Agent Teams is obviously Claude-native

But the developer ecosystem is not monolithic. Codex CLI launched as open-source. Gemini CLI is gaining users. Aider remains popular for open-model workflows. OpenCode supports 75+ models.

**The game theory of vendor neutrality:**

A coordination tool that is Claude-only is an Anthropic distribution partner. It succeeds when Claude succeeds.

A coordination tool that is vendor-neutral is an infrastructure play. It succeeds when multi-agent development succeeds, regardless of vendor.

The question is which player has the incentive to build vendor-neutral coordination:
- Anthropic: incentivized to build Claude-native tools
- GitHub: incentivized to build GitHub-native tools
- OpenAI: incentivized to build Codex-native tools
- Third-party neutral: the only player with no vendor incentive

This creates a genuine structural gap: no incumbent has the right incentive to build the neutral coordination layer. It's a classic market failure where each vendor builds for their own ecosystem, leaving the cross-ecosystem coordination layer for a neutral party.

The MCP protocol partially addresses this (neutral protocol, multiple vendors adopting it), but MCP is a tool-access protocol, not a coordination protocol. It doesn't natively handle task ownership, conflict resolution, or semantic drift.

---

## Framework 6: What "Done" Actually Looks Like

Working backwards from the desired end state: what does a fully solved multi-agent coordination layer provide?

**For the individual developer:**
- Start a goal ("implement feature X")
- Delegate to N agents (any vendor, any number)
- Get a working PR without managing the agents manually

**What that requires:**
1. Task decomposition that respects code ownership boundaries
2. Pre-flight conflict detection (which agents will touch overlapping code?)
3. Runtime constraint propagation (shared semantic state)
4. Post-flight integration (not just merge commits, but semantic consistency verification)
5. Crash recovery with re-queuing (no lost work)
6. Cost management (stop agents that are burning tokens without progress)

**Current state of each:**
1. Task decomposition: crude (humans do it, or lead agent does it with no structured ownership model)
2. Pre-flight conflict detection: Clash partially addresses, no integration into any runner
3. Runtime constraint propagation: nobody
4. Post-flight integration: nobody (git merge exists; semantic verification doesn't)
5. Crash recovery: nobody (Issue #29567 filed, unsolved)
6. Cost management: nobody in the CLI coordination layer

The theoretical conclusion: the coordination layer that is missing is not primarily a session manager or a file-conflict detector. It is a **semantic coordination layer** — a system that maintains shared intent, propagates constraints, detects semantic drift, and verifies that independently-produced outputs are coherent before they are merged.

---

## Theoretical Prediction: What Will Be Built Next

Based on the framework analysis, the next meaningful tools in this space will likely be:

1. **Blackboard-based coordinators** — shared structured state that all agents read/write regardless of vendor. This is the architectural gap that is hardest for any single vendor to fill.

2. **Specification-grounding tools** — tools that parse a specification, distribute it to agents, and continuously verify agent outputs against it. Related to the "falsifier" concept from research methodology.

3. **Cost-aware orchestrators** — tools that track token spend per agent, per task, and kill agents that exceed budgets or stop making progress. The ROI case for this is obvious; no tool provides it.

4. **Crash-recovery-first orchestrators** — tools that treat agent session state as a transaction log, enabling full recovery from any interruption.

These four tool types address the four most documented and structurally unsolved gaps. Any new tool targeting this space should map its design to one or more of these categories.
