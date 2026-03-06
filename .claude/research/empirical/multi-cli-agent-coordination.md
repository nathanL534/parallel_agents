# Empirical Findings: Multi-CLI Agent Coordination in One Repository
Date: 2026-03-05
Researcher: empiricalist

## Question Framing
Empirical question: Do measured outcomes show (a) a real integration bottleneck when multiple contributors/agents modify the same repository concurrently, and (b) a net productivity/quality gain from adding a coordination layer for multiple CLI coding agents versus single-agent or human-only workflows?

## Key Data Points

### [Merge conflicts are a frequent, measurable integration problem in collaborative development]
- **Evidence**: Large-scale merge-conflict studies report that merge conflicts are common and materially affect integration workflows; one longitudinal line of work reports that 10-20% of merge attempts can conflict, and newer empirical work continues to characterize conflict prevalence and complexity at scale.
- **Source**: [On the Nature of Merge Conflicts: a Study of 2,731 Open Source Java Projects Hosted by GitHub](https://2019.icse-conferences.org/details/icse-2019-Journal-First-Paper/45/On-the-Nature-of-Merge-Conflicts-a-Study-of-2-731-Open-Source-Java-Projects-Hosted-)
- **Quality**: Medium
- **Notes**: Very large project scope (2,731 repos) but conference-page abstract summary, not full methods/details on-page.

### [Conflict likelihood rises sharply with non-modular or large concurrent changes]
- **Evidence**: In 73,504 GitHub merge scenarios, non-modular contributions were associated with substantially higher conflict likelihood (reported multipliers include 6.13x in Ruby and 4.39x in Python samples).
- **Source**: [Understanding predictive factors for merge conflicts](https://pauloborba.cin.ufpe.br/publication/2020understanding_predictive_factors_for_merge_conflicts/2020ISTPredictiveFactorsForMergeConflicts.pdf)
- **Quality**: High
- **Notes**: Large N, explicit statistical modeling, peer-reviewed venue (Information and Software Technology, 2020).

### [Conflicts are not just textual; higher-order conflicts are harder and under-supported]
- **Evidence**: In 208 OSS repositories, researchers found textual, build, and test conflicts; after manual inspection of 538 conflicts, higher-order (build/test) conflicts were harder to handle, and tools remained concentrated on textual conflicts.
- **Source**: [A Characterization Study of Merge Conflicts in Java Projects](https://vtechworks.lib.vt.edu/items/23a15572-5738-4317-8c6b-6a6b00422aa1)
- **Quality**: High
- **Notes**: Mixed automated + manual analysis; adds ecological validity on non-textual failure modes.

### [Current automation only partially resolves merge conflicts]
- **Evidence**: In a Microsoft Edge empirical dataset, ~28% of conflicts were 1-2 line changes; learned synthesis strategies resolved 11.4% of C++ conflicts overall (about 41% of 1-2 line conflicts) at 93.2% accuracy.
- **Source**: [Can Program Synthesis be Used to Learn Merge Conflict Resolutions? An Empirical Analysis](https://arxiv.org/abs/2103.02004)
- **Quality**: Medium-High
- **Notes**: ICSE-accepted empirical paper; strong internal validity, but one major industrial fork context.

### [Agentic code contributions are often accepted, but materially depend on human revision]
- **Evidence**: Study of 567 agent-generated PRs across 157 OSS projects found 83.8% merged, but only 54.9% of merged PRs were integrated without further modification; 45.1% required additional human changes.
- **Source**: [On the Use of Agentic Coding: An Empirical Study of Pull Requests on GitHub](https://arxiv.org/abs/2509.14745)
- **Quality**: Medium-High
- **Notes**: Real-world PR dataset and direct relevance to autonomous agent workflows; preprint status and tool-specific sample (Claude Code).

### [AI assistance can improve speed on coding tasks]
- **Evidence**: Controlled experiment reported developers with Copilot completed a coding task 55.8% faster than control.
- **Source**: [The Impact of AI on Developer Productivity: Evidence from GitHub Copilot](https://arxiv.org/abs/2302.06590)
- **Quality**: Medium-High
- **Notes**: Randomized controlled design with professional developers; single task (HTTP server in JavaScript) limits generalization to full-repo multi-agent coordination.

### [Code quality/security risk remains a measurable counter-signal]
- **Evidence**: Security-focused evaluation generated 1,689 programs across 89 scenarios and found ~40% vulnerable in that setup.
- **Source**: [Asleep at the Keyboard? Assessing the Security of GitHub Copilot's Code Contributions](https://arxiv.org/abs/2108.09293)
- **Quality**: Medium
- **Notes**: Strong security methodology and clear metrics; focused on vulnerability scenarios, not end-to-end repository outcomes.

### [Popular coding-agent benchmarks can overstate real-world capability]
- **Evidence**: Benchmark-mutation study reports some public benchmark setups overestimated capabilities by >50% relative to more realistic interaction formulations.
- **Source**: [Saving SWE-Bench: A Benchmark Mutation Approach for Realistic Agent Evaluation](https://arxiv.org/abs/2510.08996)
- **Quality**: Medium
- **Notes**: Directly relevant to evaluating autonomous coding agents; preprint and benchmark-design focus rather than production deployment outcomes.

## Evidence FOR the Hypothesis
- There is a real, measurable integration problem in concurrent development: merge conflicts are common and systematically linked to contribution shape/size/modularity (2,731-project and 73,504-merge-scenario evidence).
- Current conflict handling is incomplete, especially for higher-order build/test conflicts, which supports demand for better coordination and orchestration tooling.
- Agent-generated contributions are practically useful in real projects (83.8% merge rate), and AI tools can improve task speed under controlled conditions (55.8% faster in one RCT).
- Together, these data support the claim that a coordination layer for multiple CLI agents addresses a real bottleneck (simultaneous change integration) rather than an invented problem.

## Evidence AGAINST the Hypothesis
- Existing evidence does not yet show that *multi-agent concurrency* outperforms well-governed single-agent or human workflows on end-to-end repository metrics (lead time, defect escape, revert rate, conflict-resolution time).
- A substantial share of agentic outputs require human revisions (45.1%), so orchestration can shift work rather than eliminate it unless quality controls are strong.
- Security and correctness risks remain non-trivial in generated code (~40% vulnerable in security-focused scenarios), implying coordination tooling alone is insufficient without validation gates.
- Benchmark inflation risk (>50% overestimation in some settings) warns that apparent agent capability gains may not transfer to production repositories.

## Data Gaps
- No direct head-to-head field experiment comparing: single agent vs multiple concurrent agents vs multiple concurrent agents with explicit coordination/locking/ownership protocols.
- Sparse public data on conflict rates and rework specifically when *different vendors' CLI agents* (e.g., Codex CLI + Claude CLI) edit the same branch/repo concurrently.
- Limited metrics on downstream outcomes that matter for this product decision: review latency, merge-conflict resolution time, CI breakage rate, rollback frequency, and post-merge defect density.
- Little causal evidence on which coordination mechanisms (file locking, branch partitioning, semantic ownership maps, auto-rebase policies) yield the largest net benefit.

## Confidence Assessment
How strong is the empirical evidence overall?
[ ] Strong — multiple high-quality sources, consistent findings
[x] Moderate — some solid data but gaps or inconsistencies
[ ] Weak — limited data, poor quality sources, or contradictory findings

## Raw Sources
- [On the Nature of Merge Conflicts: a Study of 2,731 Open Source Java Projects Hosted by GitHub](https://2019.icse-conferences.org/details/icse-2019-Journal-First-Paper/45/On-the-Nature-of-Merge-Conflicts-a-Study-of-2-731-Open-Source-Java-Projects-Hosted-) — Large-scale characterization of merge conflicts in OSS Java projects.
- [Understanding predictive factors for merge conflicts](https://pauloborba.cin.ufpe.br/publication/2020understanding_predictive_factors_for_merge_conflicts/2020ISTPredictiveFactorsForMergeConflicts.pdf) — 73,504 merge scenarios; quantifies factors that raise conflict likelihood.
- [A Characterization Study of Merge Conflicts in Java Projects](https://vtechworks.lib.vt.edu/items/23a15572-5738-4317-8c6b-6a6b00422aa1) — 208 repos, 538 manually inspected conflicts, including higher-order conflict types.
- [Can Program Synthesis be Used to Learn Merge Conflict Resolutions? An Empirical Analysis](https://arxiv.org/abs/2103.02004) — Empirical conflict-pattern analysis and partial auto-resolution performance.
- [On the Use of Agentic Coding: An Empirical Study of Pull Requests on GitHub](https://arxiv.org/abs/2509.14745) — 567 agentic PRs across 157 projects; acceptance and revision outcomes.
- [The Impact of AI on Developer Productivity: Evidence from GitHub Copilot](https://arxiv.org/abs/2302.06590) — Controlled experiment measuring task-completion speed impact.
- [Asleep at the Keyboard? Assessing the Security of GitHub Copilot's Code Contributions](https://arxiv.org/abs/2108.09293) — Security-oriented empirical evaluation of generated code vulnerability rates.
- [Saving SWE-Bench: A Benchmark Mutation Approach for Realistic Agent Evaluation](https://arxiv.org/abs/2510.08996) — Shows benchmark setup can materially overestimate real-world coding-agent capability.
