# Veripedia Knowledge Oasis

A Next.js (App Router, TypeScript, Tailwind CSS v4) rebuild of the Veripedia
Knowledge Oasis product experience, based on the visual design in
[`reference/veripedia_prototype.html`](reference/veripedia_prototype.html)
(a "DCLogic" scripted UI demo — kept as a design reference only, not used as
code).

## What's here

- **`/`** — Landing page: site header/nav, hero, and a concierge panel
  (visual only — see below).
- **`/browse`** — Index of all 50 FAQ questions grouped by their 5 discovery
  stages, with client-side keyword search.
- **`/oasis/[id]`** — A Knowledge Oasis question page (`q1`–`q50`): short
  answer, expandable full answer, and expandable key citations, plus the
  console rail / agentic flow chrome from the prototype. Statically generated
  for all 50 questions at build time.

Real content comes from [`data/faq.json`](data/faq.json) (50 Q&As across 5
stages — see `data/README.md` for its schema) via `src/lib/faq.ts`.

## What's intentionally not here yet

- **No chatbot / AI calls.** The concierge panel (landing + Oasis pages) is
  visual-only: a static placeholder message ("coming in Stage 3") and a
  disabled input bar. No model calls, no streaming, no scripted fake
  conversation.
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
  (current question, source count, stage, key metric) — the prototype's fake
  "Working with you" collaborators and non-functional settings toggles were
  dropped rather than faked.

## Development

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build; also statically generates all 50 /oasis/[id] pages
npm run lint
```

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

Colors, fonts (IBM Plex Sans, IBM Plex Mono, Spectral) and spacing are ported
from the prototype's inline style objects into Tailwind theme tokens in
`src/app/globals.css` (`--oasis-*` custom properties) and per-component
Tailwind classes/arbitrary values.
