# Falsification Analysis: Tangential Problems in Agentic Software Workflows
Date: 2026-03-05
Researcher: falsifier

## The Hypothesis Under Test
H: Beyond "multiple agents editing the same repo concurrently," there are adjacent agentic-workflow problems with stronger near-term pain and market pull, especially around evaluation validity, security boundaries, reliability under interruption, and human-governed operations.

## Null Hypothesis (H₀)
If H is false, then adjacent problems are either already solved well enough or too niche to matter. We would observe broad developer trust, low debugging overhead, robust benchmark validity, mature security controls requiring little human intervention, and minimal enterprise concern about multi-turn reliability or confidentiality.

## Falsification Criteria
What specific evidence would force us to reject H?
1. If we observe sustained high trust in agent/code-assistant outputs (e.g., trust materially exceeds distrust by at least 20 points across large developer samples), then H is probably false.
2. If we observe benchmark validity as stable and uncontested (no material contamination/test-design concerns in top benchmarks), then H is probably false.
3. If we observe strong enterprise-grade multi-turn performance and confidentiality behavior (e.g., >80% in realistic multi-turn business tasks without special prompting), then H is probably false.
4. If platform docs stop recommending mandatory approvals, heavy guardrails, and trace/eval layers for production, then H is probably false.

## Known Edge Cases & Exceptions
Where does H already fail or require modification?

### Edge Case 1
- **Description**: Agent users already report meaningful individual productivity gains.
- **Why it matters**: This does not kill H, but limits scope: pain is concentrated in reliability/governance at scale, not in basic individual throughput.
- **Source**: [2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025)

### Edge Case 2
- **Description**: Some task classes are already tractable (CRMArena-Pro reports over 83% single-turn success for Workflow Execution).
- **Why it matters**: Adjacent problems are uneven; opportunity is not "all agents fail everywhere" but "failure clusters in multi-turn reasoning, confidentiality, and governance-sensitive paths."
- **Source**: [CRMArena-Pro (arXiv:2505.18878)](https://arxiv.org/abs/2505.18878)

### Edge Case 3
- **Description**: AI agents are still not mainstream in day-to-day work for many developers.
- **Why it matters**: Near-term TAM can be constrained; sequencing and wedge selection matter.
- **Source**: [2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025)

## Stress Tests (Thought Experiments)
Cases designed to break the hypothesis — even hypothetical ones

1. **Extreme version test**: Assume coding agents hit >90% success on uncontaminated benchmarks and maintain this under noisy web/runtime conditions. If debugging overhead and distrust remain high, then trust/governance UX is the true problem; if they collapse, H is overstating adjacent pain.
2. **Adversarial case**: A buyer says "we already have approvals, logs, and guardrails from our platform vendor." If they can demonstrate low incident rates and low review burden without third-party tooling, H weakens for security/governance wedges.
3. **Scope collapse test**: In small, low-risk solo workflows (no sensitive data, short tasks), adjacent governance/reliability tooling may be overkill; if that pattern generalizes to teams, H overstates market breadth.

## Unfalsifiability Risk
[ ] High — H can be rescued from any counterevidence; it's effectively unfalsifiable. This is a problem.
[x] Medium — H has some flexibility but has clear observable predictions
[ ] Low — H makes specific predictions that are clearly testable

## Disconfirming Evidence Found
1. **User-level value is already present**: Stack Overflow reports roughly 69% of AI-agent users say agents increased productivity and about 70% say agents reduced time on specific tasks. This weakens any claim that adjacent problems block value entirely.
2. **Not all enterprise subtasks are weak**: CRMArena-Pro reports top-agent performance above 83% for Workflow Execution (single-turn), so "agents are broadly unusable" is too strong.
3. **Some top benchmark scores are now high**: SWE-bench Verified leaderboard performance climbed substantially over time; this challenges blanket claims of poor coding-agent capability.

## What Would Vindicate H
- Persistent adoption-trust gap at scale (high usage, but distrust and high correction burden remain).
- Continued evidence that leading benchmarks are noisy/contaminated, creating demand for evaluation infrastructure.
- Ongoing vendor emphasis on mandatory approvals, trace grading, and layered guardrails as standard production posture.
- Repeated multi-turn enterprise failures (especially confidentiality and policy adherence) despite model upgrades.

## Verdict: How Testable Is This Hypothesis?
This hypothesis is testable and currently resilient. It survives scrutiny because evidence points to concrete, measurable adjacent pain points:
- **Evaluation validity risk**: OpenAI (Feb 23, 2026) states SWE-bench Verified is increasingly contaminated and "no longer" a reliable frontier capability measure.
- **Trust/correction burden**: Stack Overflow 2025 shows distrust (46%) exceeds trust (33%), with 66% reporting "almost-right" outputs and 45.2% citing time-consuming debugging.
- **Security/governance gaps**: OpenAI and MCP guidance still require approvals, guardrails, and validation; OpenAI explicitly frames prompt injection as a long-term open challenge.
- **Reliability under real conditions**: WABER shows SOTA agents degrade under transient web unreliability and incur cost/latency penalties.
- **Enterprise multi-turn weakness**: CRMArena-Pro reports ~58% single-turn, ~35% multi-turn, and near-zero inherent confidentiality awareness.

From a falsifier lens, the strongest "worth solving" adjacent problems are:
1. Evaluation integrity and anti-contamination measurement.
2. Human-governed action controls (approvals, policy checks, auditable traces) with low review overhead.
3. Reliability engineering for long-running/interrupted workflows (resume correctness, idempotent side-effects).
4. Confidentiality-safe multi-turn orchestration in enterprise systems.

## Sources
- [2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025) — Large-sample developer sentiment/adoption/trust/friction data for AI tools and agents.
- [GitHub Introduces Coding Agent For GitHub Copilot (May 19, 2025)](https://github.com/newsroom/press-releases/coding-agent-for-github-copilot) — Enterprise adoption signal (77,000+ organizations using Copilot).
- [Why SWE-bench Verified no longer measures frontier coding capabilities (OpenAI, Feb 23, 2026)](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/) — Benchmark contamination and test-design limitations as evaluation failure modes.
- [SWE-bench Verified](https://www.swebench.com/verified.html) — Benchmark scope and role in coding-agent evaluation.
- [WebArena: A Realistic Web Environment for Building Autonomous Agents (arXiv:2307.13854)](https://arxiv.org/abs/2307.13854) — Large human-vs-agent gap on long-horizon web tasks.
- [WABER (Microsoft Research, 2025)](https://www.microsoft.com/en-us/research/publication/waber-evaluating-reliability-and-efficiency-of-web-agents-with-existing-benchmarks-2/) — Reliability/efficiency failure under transient web unreliability.
- [SafeArena (ICML 2025 / PMLR)](https://proceedings.mlr.press/v267/tur25a.html) — Measured compliance with harmful requests in autonomous web-agent settings.
- [CRMArena-Pro (arXiv:2505.18878)](https://arxiv.org/abs/2505.18878) — Enterprise benchmark showing multi-turn and confidentiality weaknesses.
- [Continuously hardening ChatGPT Atlas against prompt injection attacks (OpenAI, Dec 22, 2025)](https://openai.com/index/hardening-atlas-against-prompt-injection/) — Prompt injection framed as an open, long-term challenge.
- [Safety in building agents (OpenAI API docs)](https://developers.openai.com/api/docs/guides/agent-builder-safety) — Production recommendations: approvals, guardrails, trace graders/evals.
- [MCP Tools Security Considerations (spec)](https://modelcontextprotocol.io/specification/2025-06-18/server/tools) — Required input validation/access control and client-side confirmation/audit guidance.
- [OWASP Top 10 for LLM Applications](https://owasp.org/www-project-top-10-for-large-language-model-applications/) — Industry risk framing for excessive agency and overreliance.
- [LangChain Human-in-the-loop docs](https://docs.langchain.com/oss/javascript/langchain/human-in-the-loop) — Explicit pause/approval pattern for sensitive tool calls.
- [LangGraph Durable execution docs](https://docs.langchain.com/oss/javascript/langgraph/durable-execution) — Persistence/resume requirements for long-running interrupted workflows.
