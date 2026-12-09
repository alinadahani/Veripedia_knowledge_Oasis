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
  (current question, sources cited, stage, key metric). The prototype's fake
  "Working with you" collaborators and non-functional settings toggles were
  dropped rather than faked.
- **Small screens:** the console rail and concierge panel only appear at
  1024px and wider; below that the article takes the full width.

## Development

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000/vko
npm run build      # static export to ./out; also validates data/faq.json
npm run lint
npm test           # unit tests (Vitest): data validation, search, citations
npm run test:e2e   # browser smoke tests (Playwright) against ./out, desktop + phone width
```

Before the first `npm run test:e2e`, run `npx playwright install chromium` once.
GitHub Actions (`.github/workflows/ci.yml`) runs lint, unit tests, build, audit
and the smoke tests on every push, and attaches the built `out/` folder as a
downloadable artifact.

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

Colors, fonts (IBM Plex Sans, IBM Plex Mono, Spectral) and spacing are ported
from the prototype's inline style objects into Tailwind theme tokens in
`src/app/globals.css` (`--oasis-*` custom properties) and per-component
Tailwind classes/arbitrary values.

## Deploying to concitor.org/vko (Hostinger)

The app is a **static export** served from a subfolder: `https://concitor.org/vko/`.
The prefix is set once in `src/basePath.ts` (`/vko`) and used by `next.config.ts`
(`basePath`), the `/oasis` redirect page and the tests. `public/.htaccess`
repeats it, and a unit test checks the two match.

1. `npm install && npm run build` writes the site to `out/`.
2. Zip the **contents** of `out/`, including the hidden `.htaccess`:
   `tar -a -c -f vko.zip -C out .` (Windows) or `cd out && zip -r ../vko.zip .`
3. In hPanel → **Websites → concitor.org → File Manager**, open `public_html`,
   create a folder named **`vko`**, upload `vko.zip` into it and **Extract**
   there. Don't touch the main site's files or its `.htaccess`.
4. Check `https://concitor.org/vko/`, `/vko/browse/` and `/vko/oasis/q1/`.

`public/.htaccess` (copied into `vko/`) only applies inside that folder. It
handles the 404 page, the `/vko/oasis` → `/vko/browse/` redirect, HTTPS and
asset caching. To redeploy, rebuild and re-upload, replacing the contents of
`vko/`. Local dev runs at `http://localhost:3000/vko`.
