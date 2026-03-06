# Empirical Findings: agentic-workflow-tangential-problems
Date: 2026-03-05
Researcher: empiricalist

## Question Framing
What adjacent bottlenecks (other than concurrent multi-agent repo editing) have measurable evidence of pain, economic impact, and unmet tooling in real software workflows?

## Key Data Points

### Verification and trust bottlenecks are now measurable at scale
- **Evidence**: In Stack Overflow's 2025 developer survey, 84% use or plan to use AI tools, but 46% distrust AI output accuracy vs 33% trust; 66% report "almost right" outputs and 45.2% say debugging AI code is more time-consuming.
- **Source**: [AI | 2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/ai)
- **Quality**: High
- **Notes**: Large survey base (49k+ total respondents; AI sections with ~33k responses). Self-reported outcomes, but strong signal of verification overhead and quality-risk perception.

### Agent adoption is rising, but orchestration/integration friction remains high
- **Evidence**: 52% of respondents either do not use agents or only use simpler copilots; 37.9% explicitly do not plan to use agents. 46.2% agree integration with existing tools/workflows is difficult (16.5% strongly + 29.7% somewhat), and 81.4% report security/privacy concerns (56.1% strongly + 25.3% somewhat).
- **Source**: [AI | 2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/ai)
- **Quality**: High
- **Notes**: Indicates market need for integration, policy-safe orchestration, and governance layers more than raw coding capability.

### Non-coding workflow friction is large enough to erase AI coding gains
- **Evidence**: Atlassian reports 68% of developers save 10+ hours/week with GenAI, yet 50% lose 10+ hours/week to organizational inefficiencies and 90% lose 6+ hours/week. 63% say leadership does not understand dev pain points (up from 44% prior year).
- **Source**: [State of Developer Experience Report 2025 (PDF)](https://dam-cdn.atl.orangelogic.com/AssetLink/5yt05dl5q8s1xljrs8747h8x6240c32p.pdf)
- **Quality**: Medium
- **Notes**: Survey of 3,500 developers/managers (Wakefield + Atlassian). Vendor-sponsored survey, but sample is substantial and directly targets workflow friction.

### Secrets management is a critical adjacent failure mode for agentic workflows
- **Evidence**: GitGuardian reports 23,770,171 newly detected secrets in public GitHub commits in 2024 (+25% YoY), 4.61% of scanned public repos had secrets, 15% of commit authors leaked at least one secret, and 70% of secrets leaked in 2022 remained valid. Repos using Copilot showed 6.4% leakage rate and 40% higher exposure vs baseline.
- **Source**: [State of Secrets Sprawl Report 2025](https://www.gitguardian.com/state-of-secrets-sprawl-report-2025)
- **Quality**: Medium
- **Notes**: Very large observed scope (69.6M public repos; 15M Docker images) but from one vendor dataset; still strong operational signal for prevention/remediation tooling gaps.

### Dependency and package governance is still failing despite available fixes
- **Evidence**: Sonatype reports 156% YoY growth in open-source malware, 704,102 malicious packages identified since 2019, and strong remediation lag: 80% of dependencies remain un-upgraded for over a year, while 95% of vulnerable-component use had an available fix.
- **Source**: [Sonatype 10th Annual State of the Software Supply Chain (press release)](https://www.sonatype.com/press-releases/sonatypes-10th-annual-state-of-the-software-supply-chain-report)
- **Quality**: Medium
- **Notes**: Backed by Sonatype's large-scale telemetry (trillions of requests, millions of projects), but not peer-reviewed and partially summarized in press format.

### Evaluation and QA infrastructure for coding agents is now a bottleneck itself
- **Evidence**: OpenAI reports SWE-bench Verified is increasingly contaminated; in an audit of 138 hard problems, 59.4% had material test/problem issues. They also report state-of-the-art movement from 74.9% to 80.9% over six months while concluding score gains increasingly reflect benchmark exposure rather than real-world capability gains.
- **Source**: [Why SWE-bench Verified no longer measures frontier coding capabilities](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/)
- **Quality**: Medium
- **Notes**: Primary-source benchmark analysis with explicit methodology; still one-organization analysis and potentially conflicted incentives.

### CI/test reliability debt remains an expensive, under-solved workflow drag
- **Evidence**: Google reported ~1.5% of all test runs were flaky and ~16% of tests had some flakiness; ~84% of pass->fail transitions involved flaky tests. Microsoft reports flaky tests are among top reasons slowing development and demonstrated internal tooling could reproduce 26/31 concurrency-related flaky tests in ~6 minutes on average.
- **Source**: [Flaky Tests at Google and How We Mitigate Them](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html)
- **Quality**: Medium
- **Notes**: Google data is older but from large-scale production CI; Microsoft evidence strengthens persistence of the issue in modern enterprise pipelines.

## Evidence FOR the Hypothesis
The data supports a strong hypothesis that the highest-value adjacent opportunities are outside "multiple agents editing the same repo" and instead in workflow reliability layers:

1. **Verification/acceptance systems**: high distrust + high debugging overhead despite high usage.
2. **Workflow integration/governance**: meaningful friction integrating agents into existing toolchains and controls.
3. **Knowledge and process orchestration**: non-coding inefficiencies consume 6-10+ hours weekly for most developers.
4. **Security guardrails**: secret leakage and package risk continue at large scale, with slow remediation.
5. **Evaluation and observability**: benchmark quality itself is degrading at frontier capability levels.
6. **CI confidence infrastructure**: flaky tests still create false signals and release delays.

## Evidence AGAINST the Hypothesis
- AI tools are creating real gains: 68% report 10+ hours/week saved (Atlassian), and 52% report positive productivity impact from AI tools/agents (Stack Overflow).
- Among agent users, perceived personal productivity/time gains are high (~69-70%), suggesting some adjacent problems may be transitional adoption issues rather than durable market gaps.
- Coding-agent benchmark scores have improved substantially over time, meaning some failure points are being solved even if evaluation quality is now a concern.

## Data Gaps
- Limited independent, longitudinal RCTs on end-to-end team outcomes (lead time, escaped defects, rework, incident rates) specifically for autonomous coding agents in production.
- Sparse public data on ROI of agent observability/governance tools (not just model output quality).
- Weak cross-vendor comparability: many figures come from proprietary telemetry or sponsored surveys with inconsistent definitions.
- Limited quantitative evidence tying specific tool interventions (policy engines, review automation, context retrieval systems) to hard business outcomes.

## Confidence Assessment
How strong is the empirical evidence overall?
[ ] Strong — multiple high-quality sources, consistent findings
[x] Moderate — some solid data but gaps or inconsistencies
[ ] Weak — limited data, poor quality sources, or contradictory findings

## Raw Sources
- [AI | 2025 Stack Overflow Developer Survey](https://survey.stackoverflow.co/2025/ai) — Large developer survey with adoption, trust, frustration, and agent-integration/security metrics.
- [Stack Overflow’s 2025 Developer Survey Reveals Trust in AI at an All Time Low](https://stackoverflow.co/company/press/archive/stack-overflow-2025-developer-survey/) — Press summary with sample scope (49k+ respondents).
- [State of Developer Experience Report 2025 (PDF)](https://dam-cdn.atl.orangelogic.com/AssetLink/5yt05dl5q8s1xljrs8747h8x6240c32p.pdf) — 3,500-person survey with quantified time saved vs time lost and leadership-alignment signals.
- [State of Secrets Sprawl Report 2025](https://www.gitguardian.com/state-of-secrets-sprawl-report-2025) — Large-scale secrets exposure telemetry across public repos and containers.
- [Sonatype 10th Annual State of the Software Supply Chain (press release)](https://www.sonatype.com/press-releases/sonatypes-10th-annual-state-of-the-software-supply-chain-report) — Malware growth and dependency-remediation lag metrics.
- [Why SWE-bench Verified no longer measures frontier coding capabilities](https://openai.com/index/why-we-no-longer-evaluate-swe-bench-verified/) — Benchmark contamination and test-quality audit evidence.
- [SWE-bench Verified overview](https://www.swebench.com/verified.html) — Dataset construction context for benchmark interpretation.
- [Flaky Tests at Google and How We Mitigate Them](https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html) — Empirical CI flakiness rates and workflow impact at Google scale.
- [FlakeRepro: Automated and Efficient Reproduction of Concurrency-Related Flaky Tests](https://www.microsoft.com/en-us/research/publication/flakerepro-automated-and-efficient-reproduction-of-concurrency-related-flaky-tests/) — Microsoft enterprise evidence on flaky-test burden and reproduction efficacy.
