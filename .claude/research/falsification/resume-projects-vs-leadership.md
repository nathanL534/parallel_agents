# Falsification Analysis: SWE Resume — Projects vs. Leadership
Date: 2026-03-06
Researcher: falsifier

## The Hypothesis Under Test
H: For student/new grad SWE resumes, replacing a club leadership role with a published npm package + benchmark data project produces better hiring outcomes (more interview callbacks, higher recruiter engagement).

## Null Hypothesis (H₀)
If H is false, we would observe: callback rates are not significantly different between project-heavy and leadership-heavy resumes, OR leadership-heavy resumes actually produce more callbacks at some companies. The specific signals (npm downloads, benchmark numbers) are either not seen by recruiters or are not weighted meaningfully versus leadership descriptions.

---

## Falsification Criteria
What specific evidence would force us to reject H?

1. If we observe that ATS systems systematically down-rank project descriptions without leadership keywords, then the advantage of projects never reaches human reviewers — H is false at the screening stage.
2. If we observe that FAANG behavioral interview pass rates are significantly lower for candidates without any team/leadership experience on their resume — then the project-only approach passes the screen but fails the interview — H is partially false.
3. If we observe that npm packages below a verifiable adoption threshold (e.g., < 500 weekly downloads) are treated by recruiters equivalently to undifferentiated personal projects — then only high-quality packages improve outcomes, and median packages do not.
4. If we observe that a well-quantified leadership bullet ("Led 40-person program, 10 participants secured FAANG internships") produces callback rates equivalent to a project bullet in controlled resume testing — then the advantage of projects is formatting-dependent, not content-dependent.
5. If we observe that AI tooling projects are screened out at higher rates than traditional projects at companies with explicit "no AI wrapper" policies — then the specific category of project matters, and not all projects beat leadership.

---

## Known Edge Cases & Exceptions

### Edge Case 1 — The Non-Technical Initial Screener
- **Description**: At large companies with hundreds of applicants, the first filter is often done by an HR coordinator matching keywords, not a technical evaluator. An npm package reference provides no more technical keyword value than "Node.js, TypeScript" which might appear in either a project or a leadership bullet.
- **Why it matters**: If H assumes recruiter technical literacy, it fails in the most common screening scenario. The advantage of artifact verifiability only applies after the ATS/HR filter.

### Edge Case 2 — The Zero-Real-Downloads npm Package
- **Description**: Any student can publish an npm package in 20 minutes. If the package has 50 downloads (mostly the author), no stars, and a trivial use case (a "hello world" CLI utility), listing it as "Published npm package" on a resume may actually backfire when the recruiter checks it.
- **Why it matters**: H assumes the npm package is genuinely impressive. A low-quality artifact is worse than no artifact. This edge case limits H's applicability to packages with real adoption signals.

### Edge Case 3 — Amazon's Leadership Principles Screening
- **Description**: Amazon explicitly screens candidates through 16 Leadership Principles in behavioral interviews. Candidates who lack any team/leadership experience may struggle to answer LP-based behavioral questions. A resume optimized for technical projects with no leadership signal may pass the screen but fail the LP interview.
- **Why it matters**: H may be true for getting the callback and false for surviving the interview process.

### Edge Case 4 — Algo Committee Leadership with Technical Output
- **Description**: If the leadership role is "Algo Committee Lead, CS Club" and the candidate can document: built 20 problem sets, ran 30 mock interviews, 80% of attendees got interviews at top companies — this is a leadership role with artifact-adjacent output. It may compete with a moderate npm package.
- **Why it matters**: The comparison is not "leadership vs. project" uniformly — it's "poorly described leadership vs. well-described project." Better described leadership may close the gap.

### Edge Case 5 — Non-FAANG / Startup Target
- **Description**: At a Series A startup with 8 engineers, the hiring manager is often a founding engineer who values cultural fit, entrepreneurial instinct, and ability to wear many hats. Club leadership that demonstrates initiative and team-building may outperform a niche npm package nobody has heard of.
- **Why it matters**: H is probably true for FAANG and strongly false for some startup contexts. The hypothesis lacks scope specification.

---

## Stress Tests (Thought Experiments)

1. **Extreme version test**: If a candidate publishes 10 npm packages with a combined 100,000 weekly downloads and removes ALL non-technical experience — do they get more FAANG callbacks? Probably yes for technical screen. But do they get more offers? Possibly less — because they fail behavioral interviews for lack of team examples. The extreme version of H reveals the behavioral interview blind spot.

2. **Adversarial case**: A recruiting manager at Amazon or Google who believes strongly in "Hire for leadership potential" (which both companies explicitly state) would argue that a new grad resume with zero leadership signal is a yellow flag. They'd ask: "can this person eventually manage or lead? We see nothing suggesting that." That recruiter is not irrationally biased — they're following the company's stated hiring philosophy.

3. **Scope collapse test**: Is H still true for a student who already has two strong internships on their resume? In that case, the resume real estate is less scarce, and the marginal value of adding a project vs. keeping leadership may flip — internships already prove execution, and leadership then becomes the differentiating signal that the project can't add.

---

## Unfalsifiability Risk
[x] Medium — H has some flexibility but has clear observable predictions

H can be rescued from weak counter-evidence by adding "but it was a well-described, high-quality package" — which makes it hard to falsify in the abstract. However, H does make specific, observable predictions (more callbacks, more recruiter engagement) that could be tested with a controlled resume experiment.

---

## Disconfirming Evidence Found
1. **The 500 Stars / Zero Offers case**: A developer with hundreds of GitHub stars and strong projects received zero job offers from 87 applications. This directly challenges the idea that technical artifacts automatically convert to interview callbacks — suggesting that resume narrative, keyword optimization, and recruiter relationship matter as much or more than raw technical signal.

2. **LinkedIn Workforce Insights (2025)**: Employers reporting increasing priority on soft skills and communication — not decreasing. This contradicts a pure "technical artifacts always win" reading.

3. **AI project saturation**: Recruiters explicitly note that AI/LLM projects are now "table stakes" and blend into noise without strong differentiation. If the npm package in question IS an AI tooling project, the signal advantage over traditional experience may be near zero.

---

## What Would Vindicate H
- A controlled A/B resume study (e.g., sending two resume variants — one with npm package, one with leadership — to identical job postings and measuring callback rates).
- Recruiter testimony (video, blog, survey) explicitly stating: "I see npm package authorship and I fast-track this candidate."
- Data showing that candidates from top universities who listed npm packages in their projects section received significantly more FAANG first rounds than equivalent candidates with club leadership instead.

## Verdict: How Testable Is This Hypothesis?
H is testable in principle but no controlled study has been conducted. The existing evidence is directionally supportive of H for FAANG targeting but relies on expert opinion and anecdote rather than experimental data. The hypothesis is well-formed but its confidence interval is wide. A more cautious formulation — "a high-quality npm package with real metrics is likely to be as good or better than a generic leadership bullet, for FAANG screening specifically" — is better supported than the strong version "always replace leadership with projects."

## Sources
- [GitHub 500 Stars, Zero Offers — Medium](https://medium.com/@alaxhenry0121/my-github-had-500-stars-but-zero-job-offers-then-i-discovered-what-recruiters-actually-look-at-982e0464bec4)
- [Amazon Leadership Principles](https://www.amazon.jobs/content/en/our-workplace/leadership-principles)
- [LinkedIn Global Talent Trends 2025](https://www.linkedin.com/business/talent/blog/talent-strategy/linkedin-global-talent-trends)
- [AI Resume Survival Guide — Nate's Newsletter](https://natesnewsletter.substack.com/p/the-ai-resume-survival-guide-for-72f)
- [FAANG Resume Guide — IGotAnOffer](https://igotanoffer.com/blogs/tech/tech-resume-examples)
