# Citation review: 16 questions need editorial correction

Generated from `data/faq.json` by `findCitationIssues()` in `src/lib/citations.ts`.

## Background

The `[n]` / `[^n]` markers in each `indepth_answer` are **ids from a global bibliography** in the
upstream FAQ-parsing project, not positions in that question's own `sources` list. (`[^n]` and
`[n]` are the same id written two ways.) The master bibliography is not in this repository, but
most of it can be recovered from the data: an id's URL must appear in the sources of every
question that cites it. That resolves **40 ids to exactly one URL each**.

Against that recovered mapping, the 16 questions below don't line up: an answer cites an id
whose source isn't in its list, or lists a source no marker points to. One of the two is wrong
in each case, and only the master bibliography can say which.

**What the site does meanwhile:** markers are hidden on the page (they were end-of-paragraph
clusters, never per-claim links), and each answer shows its listed sources under "Sources for
this answer". The text of `faq.json` is unchanged.

**How to clear an item:** fix the question in the upstream pipeline, regenerate `faq.json`, and
remove its id from `KNOWN` in `src/lib/__tests__/citations.test.ts`. That test fails if any
*new* question develops a mismatch.

## Questions

| Question | Markers in answer | Marker(s) that don't resolve (and where else they're used) | Listed source(s) no marker points to |
|---|---|---|---|
| **q1**: What is the real difference between Generative AI and Predictive AI, and why does it matte… | [1] [2] [^3] | `[3]` (also in q4, q6, q9, q16, q21, q23, q29, q48) | Riveron: *Turning AI From Hype to Habit in Mid-Market Private Equity* |
| **q4**: How much are leading PE firms actually investing in AI for their portcos, and how does tha… | [8] [3] [^1] | `[3]` (also in q1, q6, q9, q16, q21, q23, q29, q48) | Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials* |
| **q6**: What questions should I be asking my portco management teams right now about their AI read… | [2] [3] [^14] | `[3]` (also in q1, q4, q9, q16, q21, q23, q29, q48); `[14]` (also in q48, q49) | LinkedIn: *What Private Equity Should Be Asking About AI During Diligence*<br>Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials* |
| **q9**: Are there sectors in my portfolio where AI is more immediately applicable, and where shoul… | [3] [17] [7] [8] | `[3]` (also in q1, q4, q6, q16, q21, q23, q29, q48) | Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials* |
| **q11**: How do I avoid "Pilot Purgatory" — the trap of running AI proof-of-concepts that never sca… | [13] [20] [^18] | — | FTI Consulting: *AI in PE: Three Plays for Value Creation* |
| **q16**: How do I handle portco management teams that are resistant to AI adoption? | [28] [27] [^3] | `[28]` (also in no other question); `[3]` (also in q1, q4, q6, q9, q21, q23, q29, q48) | AlixPartners: *11th Annual Private Equity Leadership Survey*<br>Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials* |
| **q21**: What does an AI Center of Excellence (CoE) look like for a mid-market PE firm, and do we a… | [9] [3] [^24] | `[3]` (also in q1, q4, q6, q9, q16, q23, q29, q48) | Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials* |
| **q23**: Should our portcos build AI capabilities in-house, buy AI platforms, or use a managed AI o… | [33] [8] [3] [25] | `[3]` (also in q1, q4, q6, q9, q16, q21, q29, q48) | Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials* |
| **q25**: What role does a Chief AI Officer (CAIO) or equivalent play, and when does a mid-market po… | [34] [35] | — | Yahoo Finance / Fortune: *The New Chief AI Officers In The Enterprise Org Chart* |
| **q27**: What are the most important AI security risks we need to manage at the portco level? | [22] [37] [^17] | — | Corporate Compliance Insights: *2026 Operational Guide to Cybersecurity and AI Governance* |
| **q29**: How do we fund AI transformation at a portco without creating a new capital demand that di… | [8] [3] [^7] | `[3]` (also in q1, q4, q6, q9, q16, q21, q23, q48) | Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials* |
| **q32**: What does an "AI-led, human-supervised" customer service model actually look like, and wha… | [41] [11] [13] [12] | `[41]` (also in no other question) | Riveron: *Turning AI From Hype to Habit in Mid-Market Private Equity* |
| **q43**: How do we govern a portfolio of autonomous AI agents across multiple portcos without creat… | [37] [17] [^44] | — | Akin Gump: *2026 Perspectives in Private Equity: AI and Technology* |
| **q45**: How do we prevent our portcos' AI advantages from being commoditized as AI tools become mo… | [5] [40] [^23] | — | LinkedIn: *AI Adoption Becomes the Real Competitive Moat in 2026* |
| **q48**: How should we think about AI when acquiring a new platform company — what should we look f… | [45] [14] [^3] | `[45]` (also in no other question); `[14]` (also in q6, q49); `[3]` (also in q1, q4, q6, q9, q16, q21, q23, q29) | LinkedIn: *What Private Equity Should Be Asking About AI During Diligence*<br>Korn Ferry: *How AI Is Reshaping Mid-Market PE-Backed Industrials*<br>VCI Institute: *The 7 AI Value Creation Levers in Private Equity* |
| **q49**: What is the "Operations-as-a-Service" (OaaS) AI model, and why are PE firms adopting it fo… | [14] [24] [25] [33] [^1] | `[14]` (also in q6, q48) | — |

A marker can resolve to no URL either because it is used inconsistently across questions or because it is
cited by only this question while another of its sources is missing. The table records the mismatch; it does
not assert which side is wrong.
