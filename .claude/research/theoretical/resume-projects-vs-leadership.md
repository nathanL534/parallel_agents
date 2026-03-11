# Theoretical Framework: SWE Resume — Projects vs. Leadership
Date: 2026-03-06
Researcher: theorist

## Question Framing
What theoretical mechanism explains WHY a recruiter would prefer shipped software over club leadership, and under what model does one or the other dominate? What is the underlying signal-theory of resume reading?

---

## Applicable Frameworks

### Framework 1 — Signaling Theory (Spence, 1973)
- **Origin**: Michael Spence's job market signaling model; Nobel Prize in Economics 2001.
- **Core claim**: Resumes are not proof of ability — they are costly signals. A signal has value proportional to (a) its cost to produce and (b) the difficulty of faking it. Low-cost-to-fake signals are devalued by rational screeners.
- **Fit to our question**: Publishing an npm package with real download metrics is a harder signal to fake than a club leadership title. Anyone can claim "Team Lead, Algo Committee" — the role costs nothing in credential terms. An npm package with 1,000+ weekly downloads represents a public, verifiable artifact that required technical execution and attracted real adoption. The verification cost for the recruiter is also low: check the npm registry in 30 seconds.
- **Limitations**: Doesn't account for non-FAANG companies where social/leadership signals may dominate, or for domains where trust in credentials (student government, known school clubs) reduces the value of external verification.
- **Source**: [Spence, M. (1973) — Job Market Signaling, Quarterly Journal of Economics](https://doi.org/10.2307/1882010)

### Framework 2 — Screener Attention Economy
- **Origin**: Derived from Herbert Simon's bounded rationality (1955) and applied to recruiting by multiple HR researchers.
- **Core claim**: Recruiters are attention-scarce. They spend ~6-10 seconds on initial scans. They optimize for the highest-signal-per-unit-time information. Items that require contextual knowledge to interpret are skipped; items with self-contained, verifiable proof are read.
- **Fit to our question**: "npm package: 12,000 weekly downloads, benchmark 3x faster than lodash equivalent" is scannable and self-evidencing in 5 seconds. "Algo Committee Lead, CS Club" requires the recruiter to know what that club does, how competitive it is, and infer what "lead" means — none of which is scannable. In a 6-second scan, the project wins.
- **Limitations**: At FAANG companies, ATS filters happen before humans see resumes. ATS systems score on keyword/skill matching, not story richness — so leadership titles with irrelevant keywords fail ATS before the attention-economy problem even applies.
- **Source**: [Simon, H.A. (1955) — A Behavioral Model of Rational Choice](https://doi.org/10.2307/1884852); applied to recruiting in [Lievens & Chapman (2010) — Recruitment and Selection](https://doi.org/10.1002/9780470756492.ch8)

### Framework 3 — Verifiability and the Artifact Signal
- **Origin**: Credentialism literature (Collins 1979) + software portfolio theory (emerging in CS education research).
- **Core claim**: Resume items divide into (A) credential signals (titles, affiliations, awards — asserted, hard to verify quickly) and (B) artifact signals (code repos, packages, deployed apps — tangible, verifiable, portable). For technical roles, artifact signals have lower false-positive rates because the artifact itself can be examined.
- **Fit to our question**: An npm package IS the artifact. The recruiter can inspect code quality, README quality, dependency choices, test coverage, and commit history — all in < 5 minutes. Club leadership produces no comparable artifact. Even with strong bullet points, there's nothing to examine. In technical recruiting, artifact signals dominate credential signals for first-round screening.
- **Limitations**: Artifact quality matters — a poorly-written npm package with no tests, no README, and 3 downloads is worse than a strong leadership bullet. The artifact must be production-quality or it backfires.
- **Source**: [Collins, R. (1979) — The Credential Society](https://www.press.uchicago.edu/ucp/books/book/chicago/C/bo3628327.html)

### Framework 4 — Specificity vs. Generalism in Hiring Markets
- **Origin**: Labor economics literature on job matching (Mortensen-Pissarides model) and skill specificity.
- **Core claim**: In tight talent markets (specialized roles), employers pay premium for specific, demonstrated competence. In loose markets (many candidates), employers use "general fitness" signals (leadership, communication, culture fit) as tiebreakers. In 2025/2026, SWE hiring is increasingly specific — companies want engineers who can ship, not just lead.
- **Fit to our question**: In the current market (2025-2026), with AI-assisted development raising the bar for what "shipping" means, demonstrated execution (a published package, a benchmarked system) signals specific competence. Leadership signals general competence. For FAANG and top-tier companies with precise technical bars, specific > general.
- **Limitations**: This may reverse for roles with a leadership component (engineering manager track) or at companies where culture/team-fit matters as much as technical output.

---

## Proposed Explanatory Model

The "Signal Quality Stack" for new grad SWE resumes, in descending value at FAANG:

```
Artifact + Metrics (npm package + benchmark data)
    ↓  [verifiable, self-evidencing, technical]
Open Source Contribution to Major Project
    ↓  [verifiable, shows collaboration + technical skill]
Internship Experience
    ↓  [verified by brand, but may not show project depth]
Personal Project (no public adoption)
    ↓  [artifact exists, but no external validation]
Club Leadership with Technical Output (curriculum, workshops built)
    ↓  [credential signal with some artifact component]
Club Leadership without Technical Output (title only)
    ↓  [pure credential signal, low verifiability]
Generic Extracurricular
```

The model predicts: replacing "Club Leadership (no artifact)" with "npm package + benchmark" moves a resume up two rungs on the signal quality stack. Replacing "Club Leadership with Technical Output" (e.g., "built curriculum for 40 students, organized 8 workshops") with a weak npm package may not improve, and could hurt.

## Testable Predictions
From this theoretical model, we'd expect:
1. Resume items with public URLs (GitHub, npm, deployed app) get more recruiter engagement than items without — testable via A/B resume testing.
2. AI tooling projects with benchmark numbers (latency, accuracy, throughput) outperform "I built a chatbot" descriptions — testable via recruiter interview callbacks.
3. Club leadership bullets using the XYZ formula with real numbers approach (but don't exceed) project bullet effectiveness — testable via controlled resume studies.

## Key Assumptions
- Recruiter is technically literate enough to recognize what an npm package with real downloads means (may not hold at non-technical recruiting firms or staffing agencies).
- The npm package is legitimately useful and has honest metrics — a manufactured package inflated with bot downloads would be discovered and damage credibility.
- The comparison is between equivalent resume real-estate (same space, same bullet count).

## Cross-Domain Analogies
- **Academic CV**: A published paper > conference presentation > lab leadership role. Same signal quality hierarchy applies.
- **Design portfolio**: A shipped product with user metrics > a student project > club leadership in a design org.
- **Writer's portfolio**: Published articles > personal blog > editor of college newspaper.

## Open Theoretical Questions
- Does the signal quality stack change at non-FAANG companies where "culture fit" and leadership potential are weighted more heavily?
- At what download/star threshold does an npm package become a net positive vs. neutral signal? (Too low: "this is a toy." Too obscure: "why did you build this?")

## Sources
- [Spence (1973) — Job Market Signaling](https://doi.org/10.2307/1882010)
- [Simon (1955) — Behavioral Model of Rational Choice](https://doi.org/10.2307/1884852)
- [Collins (1979) — The Credential Society](https://www.press.uchicago.edu/ucp/books/book/chicago/C/bo3628327.html)
- [Tech Interview Handbook — Resume Guide](https://www.techinterviewhandbook.org/resume/)
