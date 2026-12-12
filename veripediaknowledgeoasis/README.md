# Veripedia Knowledge Oasis

A Next.js (App Router, TypeScript, Tailwind CSS v4) rebuild of the Veripedia
Knowledge Oasis product experience, based on the visual design in
[`reference/veripedia_prototype.html`](reference/veripedia_prototype.html)
(a "DCLogic" scripted UI demo — kept as a design reference only, not used as
code).

## What's here

- **`/`** — Landing page: site header/nav, hero, and a live concierge panel
  (see below).
- **`/browse`** — Index of all 50 FAQ questions grouped by their 5 discovery
  stages, with client-side keyword search.
- **`/oasis/[id]`** — A Knowledge Oasis question page (`q1`–`q50`): short
  answer, expandable full answer, and expandable key citations, plus the
  console rail / agentic flow chrome from the prototype. Statically generated
  for all 50 questions at build time.

Real content comes from [`data/faq.json`](data/faq.json) (50 Q&As across 5
stages — see `data/README.md` for its schema) via `src/lib/faq.ts`.

## Concierge chat

The concierge panel (landing + Oasis pages) is a real streaming chat backed
by the OpenAI Responses API with the `file_search` tool against a hosted
vector store containing the FAQ content. The model is instructed to answer
only from what file search retrieves, and to say so (not guess) when nothing
relevant is retrieved.

- Server route: `src/app/api/concierge/route.ts` (Node runtime). Takes
  `{ question: string }`, calls `client.responses.create({ stream: true, ... })`,
  and streams the output text straight back as `text/plain`.
- Client: `src/components/ConciergePanel.tsx` reads the streamed response via
  `res.body.getReader()` and appends chunks into the assistant bubble as they
  arrive.
- `MODEL` and the hosted `VECTOR_STORE_ID` are set as constants in
  `route.ts`; `OPENAI_CONCIERGE_MODEL` env var overrides the model.

### Setup

```bash
cp .env.local.example .env.local   # then fill in OPENAI_API_KEY
npm install
npm run dev
```

`OPENAI_API_KEY` is only read server-side (`.env.local` is gitignored) and is
never sent to the browser.

## What's intentionally not here yet

- **No "Key resources" section** (videos/podcasts/decks) from the prototype —
  `faq.json` has no such data, so nothing was fabricated for it. Only "Key
  citations" is populated, from the real `sources` array per question, with
  clickable links to the actual source URLs.
- **No Rogerian "View A / View B / Synthesis" split** in the full answer —
  the prototype's hardcoded question was a contested debate topic; the real
  50 FAQ questions aren't, so the full answer renders `indepth_answer` as a
  single block.
- **Demo-only controls removed**: the prototype's floating "DEMO" pill (New/
  Returning scenario toggle, Oasis/Console theme switcher, Replay button) is
  gone — those existed only to drive the prototype's scripted animation, not
  as real product surface. Only the "oasis" (light) theme is implemented.
- **Console rail (left rail on `/oasis/[id]`)** keeps the prototype's
  collapse/expand chrome, but only shows fields grounded in real data
  (current question, sources cited, stage, key metric). The prototype's fake
  "Working with you" collaborators and non-functional settings toggles were
  dropped rather than faked.
- **Small screens:** the console rail and concierge panel only appear at
  1024px and wider; below that the article takes the full width.

## Development

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
npm run build      # production build; also validates data/faq.json
npm run lint
npm test           # unit tests (Vitest): data validation, search, citations
npm run test:e2e   # browser smoke tests (Playwright) against the real server, desktop + phone width
```

Before the first `npm run test:e2e`, run `npx playwright install chromium` once.
GitHub Actions (`.github/workflows/ci.yml`) runs lint, unit tests, build, audit
and the smoke tests on every push.

## Citations

The `[n]` markers in `indepth_answer` are ids from the upstream project's global
bibliography, not positions in each question's `sources` list, so they are
hidden on the page; each answer shows its listed sources instead. 16 questions
have markers and sources that don't line up — see
[`data/CITATION_REVIEW.md`](data/CITATION_REVIEW.md). A unit test fails if any
new question develops a mismatch.

## Structure

```
src/
  app/
    page.tsx              # landing page
    browse/page.tsx        # question index + search
    oasis/[id]/page.tsx    # one Oasis question page (generateStaticParams over all 50 ids)
  components/               # Brand, SiteHeader, Hero, ConciergePanel,
                             # OasisTopBar, ConsoleRail, FlowCard, QuestionView, BrowseList
  lib/faq.ts                 # typed data access over data/faq.json
data/faq.json                # source content (5 stages × 10 questions)
reference/veripedia_prototype.html  # original design prototype (reference only)
```

Fonts (IBM Plex Sans, IBM Plex Mono, Spectral) and spacing are ported from the
prototype's inline style objects into Tailwind theme tokens in
`src/app/globals.css` (`--oasis-*` custom properties) and per-component
Tailwind classes/arbitrary values. Colors are not from the prototype — the
`--oasis-*` color tokens are the actual Concitor brand palette, copied from
concitor.org's own CSS custom properties (`--paper`, `--ink`, `--orange`,
etc.), and `public/concitor-logo.png` is the real Concitor logo, both used
in `src/components/Brand.tsx`.

## Deploying

The concierge's `/api/concierge` route needs a live Node.js server to call
OpenAI (streaming), so this app **cannot** be deployed as a static export —
`next build` + `next start` on any Node host (Vercel, a VPS, etc.) works;
static shared hosting (e.g. Hostinger's plain static hosting) does not,
since it can't run server routes. Set `OPENAI_API_KEY` as a server
environment variable on whichever host you use.
