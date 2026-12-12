# CLAUDE.md — vargocity-site

Personal website built with React + Vite + Tailwind CSS v4.

## Project layout

```
vargocity-site/        ← repo root (also git root)
  vargocity-site/      ← actual app (nested from Vite scaffold)
    src/
      App.jsx           ← router + layout shell
      pages/            ← one file per route (HomePage, AboutPage, …)
      components/       ← subdirs per section (home, about, research, making, adventures, writing, layout, shared)
      content/          ← markdown source files
        about.md
        blog/           ← blog posts (frontmatter + body)
        newsletter/     ← newsletter posts
        vreadings/      ← reading notes
      data/             ← static JSON (countries, furniture, peaks, publications, scholar, tools)
      lib/
        loadContent.js  ← loads + parses markdown at build time via import.meta.glob
      index.css
      main.jsx
    index.html
    vite.config.js
    package.json
      data/             ← static JSON (countries, furniture, peaks, publications, scholar, tools)
```

## Routes

| Path | Page |
|------|------|
| `/` | HomePage |
| `/about` | AboutPage |
| `/research` | ResearchPage |
| `/making` | MakingPage |
| `/adventures` | AdventuresPage |
| `/writing/*` | WritingPage |

Unmatched paths redirect to `/`.

## Styling rules

**Never hardcode hex color values in components.** Always use CSS custom properties so all three themes (default, warm, alpine) work correctly.

| Instead of | Use |
|------------|-----|
| `color: '#1A1A1A'` | `color: 'var(--c-text)'` |
| `color: '#4A4A4A'` | `color: 'var(--c-text-body)'` |
| `color: '#8A8A8A'` | `color: 'var(--c-text-muted)'` |
| `borderColor: '#E5E5E0'` | `borderColor: 'var(--c-border)'` |
| `backgroundColor: '#FFFFFF'` | `backgroundColor: 'var(--c-surface)'` |

All theme tokens are defined in `src/index.css` under `:root`, `[data-theme="warm"]`, and `[data-theme="alpine"]`. For prose/markdown content, use the `.themed-prose` class (also in `index.css`) instead of relying on Tailwind Typography's defaults.

---

## Key tech

- **React 19** with React Router v7
- **Vite 7** — dev server and build tool
- **Tailwind CSS v4** via `@tailwindcss/vite` plugin
- **react-markdown** + **remark-gfm** for rendering markdown content
- **gray-matter** (available but markdown parsing is currently done manually in `loadContent.js`)
- **react-simple-maps** for map components
- **@observablehq/plot** for data visualization (AEI charts in the writing section)

## Content authoring

Markdown files live in `src/content/`. Frontmatter fields:

```
---
title: "Post title"
date: "YYYY-MM-DD"
tags: ["tag1", "tag2"]
excerpt: "Short description"
source: ""        # for vreadings
book: ""          # for vreadings
book_author: ""   # for vreadings
---
```

Posts are loaded with `import.meta.glob` (build-time), sorted by date descending.

## Dev commands

```bash
cd vargocity-site   # enter the app directory
npm run dev         # start dev server
npm run build       # production build
npm run preview     # preview production build
npm run lint        # run ESLint
```

## Base URL

Configured via `VITE_BASE_URL` env var (defaults to `/`). Set this for subdirectory deployments.

---

## Site voice & narrative framing (established 2026-03)

The site was significantly reframed in early March 2026. Key decisions to preserve:

- **The "for whom" question is the north star** — not AGI specifically. AI is where that question is currently applied, not the identity. The twenty-five-year thread is what matters; terrain changes. Do not lead with AI as the headline or treat it as the destination.
- **"Learning how to learn"** and **"diverse viewpoints, shared values"** are two explicit organizing principles woven through the About page — keep them.
- **About page title**: "In Motion" (was "How I Got Here") — intentional, keep it.
- **Research section**: Soft title "A Career of Asking For Whom"; description names AI as the current direction alongside past climate/health work. The old "Climate Equity Research" label was deliberately retired.
- **ThemeCards**: "Technology & Society" card is first. "Climate Equity" was renamed to "Climate & Communities".
- **CareerTimeline**: No equity flag visual treatment. Language is universal but accurate. The 2019 CDPH entry is split into two: climate work (2019) and COVID-19 modeling lead (2020).
- **Mentors named in about.md**: Jonathan Patz, Joel Rogers (UW), DJ Patil (CDPH/COVID era) — these are real formative figures, keep them accurate.

---

## Voice skill

A detailed voice and style guide derived from real edited drafts lives at:

```
~/Library/Application Support/Claude/local-agent-mode-sessions/skills-plugin/19ccde2b-e3ed-4a47-8e7c-bb05af836a8a/fcf8b961-94ea-4a53-9afe-9452a93fe7a2/skills/jason-vargo-voice/SKILL.md
```

Read it before writing or editing any copy for the site. It covers motivation framing, credential style, pronoun choices, structural habits, and a table of Claude default habits to edit out. The notes below are a complement, not a replacement.

---

## Writing voice & tone

### The problem to avoid
The site should feel like a thoughtful person's personal site — not a LinkedIn profile or a startup founder's manifesto. Competence and creativity come through in specificity and warmth, not proclamations. When copy sounds like it could appear in a consulting firm's brochure or a VC blog post, rewrite it.

**Pull back from:**
- Grand declarations about AI and "defining-generation" framing
- Theatrical pivots: "That's where I'm pointed," "Now I'm turning it toward X"
- Sentences that lead with credentials instead of curiosity
- Chest-puffing in the Making section: "If something useful doesn't exist, build it" → warmer, more specific

**Lean into:**
- Specific people, places, and moments — Joel Rogers choosing Madison for its public parks; field work in Bogotá studying transit and libraries; being among the first friends to have an iPod or iPhone
- Questions over declarations; curiosity over conclusions
- "We" and community alongside "I" — the work happened with and for people
- The gap between what research produces and what communities can use — that tension is where the most interesting work lives

### Core values to surface
These should come through in how things are described, not as explicit claims:

- **Patience & humility**: "Things only grow if you bless them with your patience" (First Aid Kit). Work that matters takes time. Interventions that work require trust.
- **Public goods as a value**: The Central Park model — the best things in a city belong to everyone. 8-80 cities (Gil Peñalosa): a place is good if it works for an 8-year-old and an 80-year-old. Bogotá's public transit, parks, libraries, and bike paths as formative reference for what good public investment looks like.
- **Trust as prerequisite**: "Trust is the active ingredient in public health." The Apple Health analogy: people voluntarily share health data with a company but would laugh a state health department out of the room for asking the same thing. Trust takes forever to build and a second to lose. Relevant to AI.
- **Lifelong tinkerer, not a tech evangelist**: First iPod, first iPhone, now Claude Code — genuine enthusiasm for tools, not identity. The drive is to build things that do good, not to be early. Eagerness to explore emerging disciplinary intersections.
- **"Move purposefully and fix things"** — DJ Patil's deliberate rebuttal to Silicon Valley's "move fast and break things." This is the technology philosophy in a sentence.
- **Design as communication**: Aesthetics aren't decorative — they're how ideas reach people. Algorithmic filtering and shrinking attention spans make design more important than ever for science communication.
- **Specificity**: "Specificity is the heart of narrative" (John Hodgman; George Saunders has a version too). Vague language kills credibility. Name the city, name the year, name the person.

### Phrases worth preserving (his own words)
Use where they fit naturally — don't force them:
- **"right now used to be the future"** — his framing on technology and time (his best tweet, he thinks)
- **"the future happens here first"** — his feeling about California (Newsom's SF era; Ezra Klein's version: "the future is already here, it's just unevenly distributed")
- **"trust is the active ingredient in public health"**
- **"things only grow if you bless them with your patience"**
- **"learning how to learn"** — his honest description of what a chemical engineering degree actually taught him
- **"move purposefully and fix things"** — DJ Patil

### Specific copy notes by section
- **Hero**: The current last two sentences announce rather than invite. The opening line ("measuring my own rate of change") is strong — personal, a little playful. The close should match that register.
- **About page**: Best-written section on the site. First paragraph is the most declaratory — consider making it more exploratory. The rest of the body is already close to the right voice.
- **Making card**: Could be warmer and more specific about why making matters to him (communication, not just capability).
- **Adventures**: Good — specific and honest about limits. The SPS description in AdventuresPage.jsx is earned, not boastful.

## SPS peaks data (`sps-peaks.json`)

Located at `src/data/sps-peaks.json` — this is the only copy. Structure:

```json
{
  "source": "Sierra Peak Section (SPS) Peaks List with Scrambler Ratings",
  "source_url": "...",
  "legend": { ... },
  "regions": [
    {
      "name": "Evolution Area",
      "peaks": [
        {
          "id": "15.4",
          "name": "Mount Haeckel",
          "elevation": "13418",          // string; may carry a "+" e.g. "13360+"
          "status": "active",
          "map": "Mount Darwin",          // USGS quad
          "flags": {                      // object, not an array
            "emblem_peak": false,
            "mountaineering_peak": false,
            "vagmarten_list": true,
            "tahoe_ogul_list": false
          },
          "routes": [                     // ratings live per route, not on the peak
            { "description": "South Ridge from Northeast", "yds_rating": "3", "scrambling_rating": "S-3.1" }
          ],
          "ascents": []                   // always present; empty until climbed
        }
      ]
    }
  ]
}
```

Ascent objects:

```json
{
  "date": "2026-08-23",
  "sequence": 1,                          // optional; order within a multi-peak day
  "notes": "free text trip notes",
  "strava_url": "https://www.strava.com/activities/19902958815",
  "strava": { ... },                      // written by the enrich scripts, do not hand-edit
  "photos": [{ "url": "...", "caption": "..." }]
}
```

- 248 total peaks across 24 regions
- `ascents` is an array — multiple summit dates per peak are supported
- Only SPS peaks live here. Non-SPS Sierra climbs (Tenaya Peak, Crystal Crag) have no home in this file and are not counted in the peak stat.
- The Adventures page reads this data for the map, timeline, grid, elevation chart, and region list

### Adding a new ascent

1. Add an entry to the peak's `ascents` array with `date`, `strava_url`, `notes`, and optionally `sequence` (for multi-peak days) and `photos`.
2. Enrich it. **`scripts/enrich-peaks.js` no longer works for new activities** — the Strava API went subscription-only in July 2026 and returns 403 (`Application/Status/Inactive`). Use the `.fit` fallback instead:
   ```bash
   node scripts/enrich-from-fit.js scripts/fit-imports/<file>.fit "Peak Name" ["Peak 2" ...]
   ```
   Drop the exported `.fit` in `scripts/fit-imports/` (gitignored). Multiple peak names in one call means one hike — they share the activity id and sparkline. The script writes `public/strava/<activity_id>.svg` and a `strava` object onto each named peak's most recent ascent.

   It reads the activity id **out of `strava_url`**, so step 1 must happen first — a peak with no `strava_url` is skipped.

   The `.fit` also carries the authoritative activity date (`sessions[0].start_time`), so there's no need to ask for it separately.
3. Route (optional, enables the "View in 3D" button — pilot as of 2026-12): from the same `.fit` file,
   ```bash
   node scripts/track-from-fit.js scripts/fit-imports/<file>.fit "Peak Name" ["Peak 2" ...]
   ```
   writes a simplified GPS route to `public/tracks/<activity_id>.geojson` and sets `ascent.track`. It also takes `.gpx` and `.tcx` (older Strava "Export Original" files and Gaia exports come that way). By default it targets the peak's most recent ascent; for an older ascent of a repeat peak pass `--date YYYY-MM-DD` or you'll overwrite the newer route. It doesn't touch the `strava` stats, so it's safe for older API-enriched ascents. The 3D view (`Ascent3DView.jsx`, MapLibre 6 + maplibre-contour, terrain from tiles.mapterhorn.com) loads lazily and only appears for ascents with a `track`. Add `?shade=standard|basic|combined|igor|multidirectional` to the URL to compare hillshade methods.

   **Shareable links:** the open 3D view lives in the URL as `/adventures?3d=<peak-slug>` (e.g. `?3d=mount-humphreys`; `&date=YYYY-MM-DD` is added only when a peak has more than one ascent with a route). Helpers are in `src/lib/ascent3dLinks.js`; `<Ascent3DOverlay>` on the Adventures page renders it. Slugs come from peak names, so renaming a peak breaks old links.
4. Photos: phone uploads are usually `.heic`, which Chrome and Firefox won't render. Swap the extension to `.jpg` in the Cloudinary URL and confirm with `curl -sI <url> | grep content-type` → `image/jpeg`.
5. The home page peak counter and timeline update automatically — no other changes needed.

## Deployment

Hosted on **Cloudflare Pages** at **vargo.city** (migrated from GitHub Pages March 2026; domain registered at Porkbun).

- Cloudflare Pages project: `vargocity-site` (auto-deploys from `main` branch)
- Custom domains `vargo.city` and `www.vargo.city` are configured in Cloudflare Pages → Settings → Custom Domains
- DNS is managed by Cloudflare (nameservers point to Cloudflare, not Porkbun) — both domains use a CNAME to `vargocity-site.pages.dev`
- Do not touch Porkbun DNS — Cloudflare controls the records
- **SPA routing / the 404 problem**: every route except `/` returns **HTTP 404**. The build copies `dist/index.html` → `dist/404.html`, and Pages treats a `404.html` file as your custom 404 page — serving it *with a 404 status*. The React app boots inside that response, so it looks correct to a human and reads as Not Found to a crawler. This is working as designed; the mechanism cannot produce a 200.
  - `/* /index.html 200` in `_redirects` is **still rejected by Cloudflare as an infinite loop** — retried and confirmed 2026-08-25, five months after the first attempt (`e009145`). Do not try a third time. Verified by: `/lab` returns the exact bytes of `/` with a 404 status, i.e. the 404.html fallback is serving it, not the rule.
  - `not_found_handling: "single-page-application"` (which returns 200) is **Workers-only** and cannot be set on a Pages project.
  - `_redirects` → `__spa-fallback.html` is [reported broken on Pages](https://github.com/remix-run/react-router/issues/13145) (yields a 308).
  - **The fix is migrating to Workers static assets.** A domain attached to Pages cannot be added to a Worker ("already in use"), so the cutover is: deploy the Worker to `workers.dev`, verify, then DELETE the domain from Pages and POST the Workers route back-to-back via API. Expect a few seconds of downtime. Not yet done.
- **Sitemap** is generated at build time by `scripts/generate-sitemap.js` from `src/content/blog/`. Do not hand-edit `public/sitemap.xml` — the hand-maintained version drifted to listing `/writing` routes five months after they became `/lab`. `npm run sitemap` regenerates; `node scripts/generate-sitemap.js --check` exits nonzero when stale.
- `VITE_BASE_URL` is `/`; build command is `npm install --legacy-peer-deps && npm run build`; output dir is `dist`

## Writing section

Writing is live in the nav (between Research and Adventures). Routes: `/writing/blog/:slug`, `/writing/newsletter/:slug`, `/writing/reading/:slug`.

**Real content as of 2026-03:**
- `src/content/blog/2014-03-15-metro-sapiens.md` — full text of "Metro Sapiens: An Urban Species", J Environ Stud Sci 2014
- `src/content/blog/2026-03-13-aei-longitudinal.md` — independent analysis of Anthropic Economic Index longitudinal panel; cross-walked to Kneebone & Holmes (2025) LMI exposure framework. Work in progress. GitHub repo: [vargovargo/economic-index-trends](https://github.com/vargovargo/economic-index-trends).

Newsletter and Reading tabs exist but have no content yet.

The Research page has an "Independent Work" section linking to the AEI piece (added 2026-03).

## AEI interactive charts

The AEI blog post uses Observable Plot charts instead of static images. Architecture:

- **Data**: `src/data/aei-panel.json` — 92-row panel (23 SOC groups × 4 releases) derived directly from `/Users/lauren/economic_index_trends/data/processed/unified_task_panel.csv`. Do not hand-edit; regenerate from the source CSV using `economic_index_trends/make_site_writeup.md`.
- **Components**: `src/components/writing/AEICharts.jsx` — exports `AEITaskTrends`, `AEICollabTrends`, `AEIPrimitivesScatter`, `AEISummaryTable`. All four read from `aei-panel.json`.
- **Injection**: `MarkdownPost.jsx` overrides ReactMarkdown's `img` renderer. When it sees one of the four `/plots/*.png` paths from the markdown, it substitutes the corresponding chart component. The PNG files in `public/plots/` still exist as fallbacks.
- **Markdown image paths are the lookup keys** — do not rename them:
  - `/plots/task_pct_trends.png` → `AEITaskTrends`
  - `/plots/automation_augmentation_trends.png` → `AEICollabTrends`
  - `/plots/primitives_scatter.png` → `AEIPrimitivesScatter`
  - `/plots/soc_summary_table.png` → `AEISummaryTable`

**When a new AEI release drops**: follow `economic_index_trends/make_site_writeup.md`. The short version: regenerate `aei-panel.json` from the updated CSV, then add the new release date to the `ticks` arrays and `tickFormat` lookups in `AEICharts.jsx` (two places each in `AEITaskTrends` and `AEICollabTrends`).
