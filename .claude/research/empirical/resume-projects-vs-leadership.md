# Empirical Findings: SWE Resume — Projects vs. Leadership
Date: 2026-03-06
Researcher: empiricalist

## Question Framing
What does the empirical evidence say about whether published open source projects (with metrics like npm downloads, GitHub stars, benchmark numbers) produce better hiring outcomes than club leadership roles for student/new grad SWE candidates? And what do FAANG-adjacent recruiters actually measure?

---

## Key Data Points

### Finding 1 — Stack Overflow Hiring Manager Priority Order for New Grads
- **Evidence**: A Stack Overflow post from a hiring manager explicitly ranks experience for new grads as: (1) internships, (2) open-source contributions, (3) education, (4) standout personal projects, (5) leadership in student groups. Club leadership is #5 of 5 — last priority.
- **Source**: [How to Write an Effective Developer Resume — Stack Overflow](https://stackoverflow.blog/2020/11/25/how-to-write-an-effective-developer-resume-advice-from-a-hiring-manager/)
- **Quality**: High (first-hand hiring manager testimony)
- **Notes**: Published 2020, still widely cited in 2025 recruiting circles. Single hiring manager perspective — not a study.

### Finding 2 — FAANG Recruiters De-emphasize Club Leadership
- **Evidence**: DesignGurus FAANG resume guide explicitly advises: keep extracurricular/club leadership "brief or at the bottom" of the resume. For new grads, "education and projects become your primary selling points." Club leadership described as supplementary, not central.
- **Source**: [Best Resume Formats for FAANG & Top Tech Companies 2025 — DesignGurus](https://www.designgurus.io/blog/best-resume-formats-for-faang-and-top-tech-companies-2025)
- **Quality**: Medium (career advice site, not primary research; but draws on FAANG hiring patterns)
- **Notes**: Aligns with Tech Interview Handbook and Stack Overflow guidance.

### Finding 3 — Published npm Packages Are Explicit Positive Signal
- **Evidence**: Multiple recruiter-facing sources confirm "a really good signal of a strong developer is somebody who has published open source libraries to a package manager" and "developers proudly display npm packages they author on their resume." One source (iTeachRecruiters) explicitly names npm package authorship as a differentiator.
- **Source**: [npm And Other Package Managers For Recruiters — ITeach Recruiters](https://www.iteachrecruiters.com/blog/npm-and-other-package-managers-for-recruiters/)
- **Quality**: Medium (recruiter training content, not a controlled study)
- **Notes**: No comparison sample of club leadership vs. npm package, so no direct A/B data.

### Finding 4 — Quantified Impact Produces ~40% More Interview Requests
- **Evidence**: Cited research (sourced from Hired's engineering hiring data) states resumes with quantified achievements receive 40% more interview requests than those describing duties without numbers.
- **Source**: Referenced in multiple resume guides citing Hired's engineering hiring data (2024-2025)
- **Quality**: Medium — cited widely but original Hired dataset not independently verified in this search
- **Notes**: Applies to both project bullet points AND leadership roles; the signal is quantification, not the type of experience.

### Finding 5 — GitHub Stars ≠ Job Offers
- **Evidence**: A widely-cited Medium post documents a developer with 500+ GitHub stars across projects who received zero job offers from 87 applications. The conclusion: recruiters do NOT primarily screen on star counts. Most recruiters spend <2 minutes on a GitHub repo; they scan README clarity, code quality, and practical utility.
- **Source**: [My GitHub Had 500 Stars But Zero Job Offers — Medium](https://medium.com/@alaxhenry0121/my-github-had-500-stars-but-zero-job-offers-then-i-discovered-what-recruiters-actually-look-at-982e0464bec4)
- **Quality**: Low-Medium (single anecdote; but directionally consistent with broader recruiter behavior data)
- **Notes**: npm downloads as production-use signal is stronger than stars; but even downloads aren't screened directly — they provide a talking point and credibility.

### Finding 6 — ATS Pre-Filter Before Humans See Resume (78% of Large Tech Firms)
- **Evidence**: 78% of large tech firms now use AI/ATS models to pre-filter resumes before a human sees them. This means keyword matching (technologies, skills) matters at least as much as the content type (project vs. leadership).
- **Source**: Multiple 2025 resume guides; specific stat cited in AI resume trend analysis
- **Quality**: Medium (widely cited statistic, original source unclear)
- **Notes**: Critical context — leadership titles without technical keywords may not survive ATS filter regardless of quality.

### Finding 7 — FAANG Uses XYZ Formula; Metrics Are Expected
- **Evidence**: Google/FAANG resumes use the "Accomplished [X] as measured by [Y] by doing [Z]" formula. Real examples from successful candidates include: "increasing downloads by 80% in 2 months," "Decreased server response time by 30%," "building a 32-member team with 91% retention." Both project and leadership metrics are expected in this format.
- **Source**: [Tech Resume Guide — IGotAnOffer](https://igotanoffer.com/blogs/tech/tech-resume-examples)
- **Quality**: High (based on 11 actual successful FAANG resumes)
- **Notes**: The key insight is that FAANG wants quantified impact regardless of experience type — the question is whether club leadership CAN be quantified meaningfully compared to a project with npm metrics.

### Finding 8 — AI Tooling Projects: Differentiated or Table Stakes?
- **Evidence**: Recruiters note that "basic projects from 2018 are now table stakes—everyone has them." AI projects get attention only if they demonstrate "business relevance, technical sophistication, and end-to-end implementation." Vague AI projects ("exploring ChatGPT," "interested in LLMs") are a red flag — described as filling space with "inflated claims and meaningless titles."
- **Source**: Multiple recruiter blog posts and hiring guides (2025)
- **Quality**: Medium (consensus view, not controlled data)
- **Notes**: An AI tooling project with benchmark numbers and real production metrics would differentiate; an AI wrapper without metrics blends into noise.

---

## Evidence FOR the Hypothesis (Projects > Club Leadership)
1. Stack Overflow hiring manager explicitly ranks club leadership last (#5) among new grad resume elements.
2. FAANG guides consistently advise moving club leadership to bottom of resume or de-emphasizing it entirely.
3. npm package authorship is named as an explicit positive differentiator by recruiter training sources.
4. Open-source contributions rank #2 (above education and personal projects) in the SO hiring manager hierarchy.
5. ATS systems filter on technical keywords — club leadership titles provide fewer keyword matches than project tech stacks.

## Evidence AGAINST the Hypothesis (Leadership Still Adds Value)
1. The XYZ formula works for BOTH projects and leadership — a quantified leadership bullet ("Led 12-person team, organized 8 workshops with 95% satisfaction rating") can score as well as a project bullet with equivalent numbers.
2. LinkedIn Workforce Insights (2025) states employers increasingly prioritize soft skills; leadership roles demonstrate these.
3. FAANG values cross-team influence even for new grads; leadership in student organizations can evidence this.
4. A club leadership role, if described technically (e.g., "Built curriculum and ran algorithmic problem sets for 40 students, 60% of whom secured SWE internships"), may outperform a weak project with trivial metrics.

## Data Gaps
- No controlled A/B study exists comparing callback rates for resumes with club leadership vs. npm package projects, holding all else equal.
- No direct data on how ATS systems score "Team Lead, Algo Club" vs. "Published npm package (X downloads)."
- Recruiter diversity is undersampled — most sources reflect FAANG/top-tier company norms, not mid-market or startup hiring.

## Confidence Assessment
[x] Moderate — some solid data but gaps or inconsistencies

The directional consensus is clear (projects > leadership for FAANG), but the margin is uncertain and highly dependent on how each is presented. No direct comparison study exists.

## Raw Sources
- [Stack Overflow Hiring Manager Resume Advice](https://stackoverflow.blog/2020/11/25/how-to-write-an-effective-developer-resume-advice-from-a-hiring-manager/) — priority ordering for new grads
- [FAANG Resume Formats 2025 — DesignGurus](https://www.designgurus.io/blog/best-resume-formats-for-faang-and-top-tech-companies-2025) — extracurriculars are supplementary
- [npm Packages for Recruiters — ITeach Recruiters](https://www.iteachrecruiters.com/blog/npm-and-other-package-managers-for-recruiters/) — npm authorship as differentiator
- [Tech Resume Guide — IGotAnOffer](https://igotanoffer.com/blogs/tech/tech-resume-examples) — XYZ formula, real FAANG examples
- [GitHub 500 Stars, Zero Offers — Medium](https://medium.com/@alaxhenry0121/my-github-had-500-stars-but-zero-job-offers-then-i-discovered-what-recruiters-actually-look-at-982e0464bec4) — stars are weak signal
- [Tech Interview Handbook — FAANG Resume](https://www.techinterviewhandbook.org/resume/) — projects section guidance
- [Entry-Level SWE Resume — UW Career Center 2025](https://careers.uw.edu/blog/2025/08/01/entry-level-software-engineer-resume-what-recruiters-want-to-see/) — no-experience emphasis on projects
