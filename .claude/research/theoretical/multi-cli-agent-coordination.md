# Theoretical Framework: Multi-CLI Agent Coordination in a Single Repository
Date: 2026-03-05
Researcher: theorist

## Question Framing
The theoretical question is: under what mechanisms does running multiple autonomous coding agents concurrently on one repository produce net productivity gains rather than coordination collapse? The mechanism to explain is the balance between parallelization benefits and coordination/conflict costs under bounded context windows, asynchronous edits, and imperfect conflict resolution.

## Applicable Frameworks

### [Coordination Theory (Established)]
- **Origin**: Organization science and computer science; Malone & Crowston's coordination theory.
- **Core claim**: Performance depends on how a system manages dependencies among activities (shared resources, producer-consumer links, simultaneity constraints, and task/subtask relationships).
- **Fit to our question**: Multiple CLI agents are a dependency-management problem; code files, tests, and architecture are shared resources. A multi-agent tool is valuable if it introduces coordination mechanisms (task partitioning, ownership boundaries, merge protocols) that reduce dependency friction.
- **Limitations**: High-level framework; it predicts where coordination problems arise but not exact conflict rates or throughput without additional quantitative assumptions.
- **Source**: [The Interdisciplinary Study of Coordination (1994)](https://ccs.mit.edu/papers/CCSWP157.html)

### [Amdahl-Brooks Constraint (Established)]
- **Origin**: Amdahl's parallel computing bound (1967) and Brooks' software project coordination overhead principle (1975).
- **Core claim**: Speedup from parallelism is capped by sequential bottlenecks; adding workers increases communication/onboarding overhead and can reduce net throughput.
- **Fit to our question**: A multi-agent coding tool only works if repository work is sufficiently decomposable. If high-coupling tasks dominate, additional agents amplify merge and review overhead faster than they add useful output.
- **Limitations**: These models were not built for LLM agents with rapid context switching and automated tooling; constants may differ even if the shape of the constraint remains.
- **Source**: [Amdahl (1967), DOI:10.1145/1465482.1465560](https://dl.acm.org/doi/10.1145/1465482.1465560)

### [Socio-Technical Congruence (Emerging in this Context)]
- **Origin**: Empirical software engineering and organizational design research.
- **Core claim**: Productivity improves when communication/coordination structures match technical dependency structures.
- **Fit to our question**: A heterogeneous agent stack (e.g., Codex + Claude) helps when specialization maps to modular boundaries (tests/docs/refactor/etc.). It hurts when agent boundaries do not match actual code coupling.
- **Limitations**: Original evidence is primarily human-team centered; transfer to autonomous agent teams is plausible but not yet strongly validated.
- **Source**: [Cataldo, Herbsleb, Carley (2008), DOI:10.1145/1414004.1414008](https://doi.org/10.1145/1414004.1414008)

### [Optimistic Concurrency + Convergent Replication (Established mechanism, Emerging devtool application)]
- **Origin**: Database concurrency control and distributed-systems consistency research.
- **Core claim**: Concurrent writers can proceed without locking if conflicts are detected/resolved efficiently; convergence mechanisms determine whether independent updates compose or collide.
- **Fit to our question**: "Without conflicts" is unrealistic in a strict sense; the practical target is "without destructive conflicts." A good multi-agent tool should implement optimistic execution plus fast reconciliation (structured diffs, semantic merge gates, test-based arbitration).
- **Limitations**: Source-code edits are semantically richer than many replicated data types; syntax-level convergence does not guarantee behavioral correctness.
- **Source**: [Kung & Robinson (1979), On Optimistic Methods for Concurrency Control](https://www.vldb.org/dblp/db/conf/vldb/KungR79.html)

## Proposed Explanatory Model
I propose a new model: **Coordination-Adjusted Parallelism (CAP) for Agentic Coding**.

```
Net Value = Parallel Output Gain - (Conflict Cost + Coordination Cost + Validation Cost)

Where:
- Parallel Output Gain increases with task decomposability and agent specialization.
- Conflict Cost increases with edit overlap, hidden dependencies, and timing skew.
- Coordination Cost increases with number of active agents and coupling density.
- Validation Cost depends on required confidence (tests, review, integration checks).
```

Causal chain:

`Task modularity + role specialization -> lower overlap -> fewer expensive conflicts -> positive net throughput`

`High coupling + weak coordination protocol -> frequent conflicting edits -> integration thrash -> negative net throughput`

Interpretation: building this tool is a good idea only inside a **coordination envelope** where modularity is high enough and governance mechanisms are strong enough that additional agents create more independent progress than integration debt.

## Testable Predictions
From this theoretical model, we'd expect:
1. Repositories with stronger modular boundaries (low cross-file coupling) will show superlinear early gains from 2-3 concurrent agents, then diminishing returns after a threshold.
2. Introducing explicit work-partition protocols (file ownership windows, task claims, merge queues) will reduce integration failure rate compared with unconstrained parallel-agent runs at the same agent count.
3. Heterogeneous agent teams (different model/tool strengths) will outperform homogeneous teams only when tasks are explicitly routed by specialization; random routing removes the advantage.

## Key Assumptions
- The repository has enough parallelizable work to exploit concurrency.
- The orchestration layer can detect and arbitrate conflicts fast enough to keep integration latency bounded.
- Agent outputs are not blindly accepted; there is a validation mechanism (tests, linting, review gates).
- "Real problem" means teams currently face queueing bottlenecks where one-agent-at-a-time execution leaves throughput on the table.

Failure modes: high coupling monorepos without strict module interfaces, weak test suites, or orchestration that optimizes local task completion instead of global integration stability.

## Cross-Domain Analogies
- **CPU scheduling**: More cores help only for parallelizable workloads; serial regions and synchronization dominate otherwise.
- **Database transaction processing**: Optimistic concurrency wins under low contention; high contention collapses into retries and wasted work.
- **Air traffic control**: Throughput gains require strict protocols and separation minima; unconstrained concurrency increases collision risk.

## Open Theoretical Questions
- What is the practical "agent contention threshold" as a function of codebase coupling density?
- Which conflict-detection primitive (textual, AST-level, test-failure attribution) best predicts destructive merge outcomes?
- Can a routing policy learn stable specialization assignments across evolving repositories?
- How should objective functions trade off local task speed vs global integration stability?

## Sources
- [Malone, T. W., & Crowston, K. (1994). The Interdisciplinary Study of Coordination](https://ccs.mit.edu/papers/CCSWP157.html) — foundational dependency-coordination framework.
- [Amdahl, G. M. (1967). Validity of the Single Processor Approach to Achieving Large Scale Computing Capabilities](https://dl.acm.org/doi/10.1145/1465482.1465560) — theoretical bound on parallel speedup.
- [Cataldo, M., Herbsleb, J., & Carley, K. (2008). Socio-technical congruence](https://doi.org/10.1145/1414004.1414008) — model connecting dependency alignment to software productivity.
- [Kung, H. T., & Robinson, J. T. (1979). On Optimistic Methods for Concurrency Control](https://www.vldb.org/dblp/db/conf/vldb/KungR79.html) — canonical optimistic concurrency mechanism.
- [Conway, M. E. (1968). How Do Committees Invent?](https://www.melconway.com/Home/pdf/committees.pdf) — organizational communication structure shaping system outcomes.
- [Git: Branching and Merging](https://git-scm.com/about/branching-and-merging.html) — practical branching/merge model used as implementation analogue.
