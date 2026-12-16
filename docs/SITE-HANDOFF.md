# Songfolio website handoff

Checklist for building the Songfolio website: a showcase of what the plugin does, docs, a
playground, release notes and install help. Tick a box when the task is done and committed.

Started 2026-12-16. The plugin's own checklist is `docs/HANDOFF.md`; this file covers the site only.

**Legend**

- `- [ ]` task · `- [x]` done
- **Decide:** a choice still open; record the answer next to the task when made
- **Exit:** what must be true to close the phase

## How to work a phase

Applies to every phase; not repeated below.

1. Read this file's **Decisions so far**, then the phase, starting from its exit criteria.
2. Open the matching mockup on the design canvas (links below) before building a page.
3. Before calling a task done:
   - plugin: `npm run typecheck && npm test && npm run lint`, and `main.js` is unchanged (see
     **Bundle check**);
   - site: `npm run build --prefix site` passes, and the page matches its mockups at 390px
     (phone), 834px (tablet) and 1440px (desktop), in light and dark, with nothing scrolling
     sideways at 320px (see **Responsive rules**).
4. Conventional Commits with the `site` scope (`feat(site): add release notes page`), one logical
   change per commit. Workflow changes use `ci(site): …`.
5. Tick the boxes here in the same commit as the work.
6. Work on a branch per phase (`feat/site-scaffold`, …); delete it locally and on the remote once
   it is merged.

## Roadmap

| Phase | What                                    | Exit in short                                  |
| ----- | --------------------------------------- | ---------------------------------------------- |
| S0    | Plan and design                         | Structure, workflow, design system and mockups |
| S1    | Scaffold `site/` and guardrails         | Empty site builds; `main.js` unchanged         |
| S2    | Plugin code on the site (shim, demos)   | One real song renders on a site page           |
| S3    | Layout, Home and Features               | Both pages match the mockups                   |
| S4    | Docs                                    | Every docs page in the sidebar written         |
| S5    | Playground                              | Edit, transpose, errors, all in the browser    |
| S6    | Release notes                           | Built from GitHub releases                     |
| S7    | Install page, polish, accessibility     | Lighthouse and keyboard checks pass            |
| S8    | Deploy with GitHub Pages                | Live at nastase.github.io/songfolio            |

---

## Reference

### Links

| What | Where |
| ---- | ----- |
| Design canvas "Songfolio website plan" (structure, content sources, Pages workflow, page mockups, design directions) | https://claude.ai/artifact/4nyJ36xbPCfpQHJvKHQYVU (slug `1eb693ef-78ba-4cb9-8f57-027160b06d67`) |
| Design system "Songfolio" (tokens, components, brand guide) | https://claude.ai/artifact/BqLgUc7EKtg4asmWY3Y8VV (slug `57bb3757-1a33-4701-a1c2-b28777350908`) |
| Future site URL | https://nastase.github.io/songfolio |
| Repo | https://github.com/Nastase/songfolio |

Both artifacts are private to the owner. With the claude-artifacts tools, `read_file` on the
canvas slug returns the mockup HTML (`project/ui/*.dc.html`), and on the design system slug
returns `project/tokens.css`, `project/tokens.json`, `project/components/bundle.css` and each
component's `README.md` and `preview.html`.

Canvas pages and boards:

- **Plan:** `Main` (site structure), `Sources` (where content comes from), `Workflow` (Pages
  workflow, with `site.yml` and `astro.config.mjs` in full).
- **Site UI:** `ui/Home`, `ui/Releases`, `ui/Playground` (interactive), `ui/Docs` (the strumming
  patterns page as the docs template), and the components `ui/Nav` and `ui/Footer`. Each page has
  a light/dark `theme` prop.
- **Site UI · phone and tablet:** the same four pages at 390px and 834px (`ui/*Phone`,
  `ui/*Tablet`), plus the playground's phone Preview view (`ui/PlaygroundPhonePreview`). They
  import the desktop pages, so there is one source per page and its media queries do the rest.
- **Design directions:** `Azulejo`, `Songbook`, `Stage`, `AzulejoSerif` (the chosen one).

### Decisions so far

- **Same repo, `site/` folder.** The site imports the plugin's parser and renderers for live
  examples, so living next to `src/` means it can never drift from what the plugin does, and
  one PR can change a feature and its docs together.
- **Astro, static output, GitHub Pages.** No server. Islands in plain TypeScript, no UI framework:
  the renderers already build DOM.
- **The plugin bundle does not change.** esbuild's only entry is `src/main.ts`, and users install
  only `main.js`, `manifest.json` and `styles.css`. Nothing in `src/` imports `site/`.
- **Look: "Azulejo with serif headings".** Cobalt and terracotta on porcelain white, Fraunces
  headings, DM Sans text, DM Mono for songs and code. Chosen to move away from an
  Obsidian-like violet look. Directions A (Azulejo), B (Songbook) and C (Stage) were compared;
  A with B's serif headings won.
- **No analytics, no cookies, no third-party scripts**, in line with the plugin's privacy promise.

### Pages

| Route | Page | Mockup |
| ----- | ---- | ------ |
| `/` | Home: hero with a screenshot and the source it came from, the four instruments, feature cards, PDF band, "Start in a minute", "New in" card | `ui/Home` |
| `/features` | Features: one section per feature, each with a live example | none yet (Home's feature cards for now) |
| `/docs/…` | Syntax docs: sidebar, article, "On this page", previous/next | `ui/Docs` |
| `/playground` | Playground: editable block, examples, instrument, transpose, copy, live render | `ui/Playground` |
| `/releases`, `/releases/<tag>` | Release notes, newest first, one page per tag | `ui/Releases` |
| `/install` | Install: from community plugins or a release's files; Obsidian 1.10+, PDF desktop only | none yet |

Nav order: Features, Docs, Playground, Release notes, then a GitHub icon link and "Install".

Docs sidebar (from the mockup):

- Getting started: Installing, Your first song
- Writing a song: Chords and lyrics, Sections, Strumming patterns, Chord diagrams and shapes,
  Tablature, ASCII tab, Errors
- Reference: Song properties, Instruments, Settings
- Library and playing: Song library, Importing a song, ChordPro, Transposing, Playing a song,
  Printing a song

### Repository layout (planned)

```
songfolio/
├─ src/                      plugin, unchanged
├─ dev-vault/Songs/          example songs the site reuses (public domain only)
├─ docs/images/              screenshots the site reuses
├─ site/                     the website
│  ├─ package.json           own dependencies (astro)
│  ├─ astro.config.mjs       base /songfolio, obsidian alias
│  ├─ tsconfig.json
│  ├─ public/                favicon, social image, fonts
│  └─ src/
│     ├─ pages/              index, features, docs/[...slug], playground,
│     │                      releases/index, releases/[tag], install, 404
│     ├─ content/docs/       syntax docs (Markdown)
│     ├─ data/releases.json  fetched in CI, gitignored
│     ├─ components/         Nav, Footer, SongDemo.ts, Playground.ts, ReleaseNote.astro
│     ├─ shim/obsidian.ts    stand-ins for the Obsidian APIs the renderers use
│     ├─ layouts/Base.astro
│     └─ styles/             tokens.css, bundle.css (from the design system), plugin.css
└─ .github/workflows/
   ├─ lint.yml, release.yml  unchanged
   └─ site.yml               new: build and deploy Pages
```

### Where content comes from

| Source | How the site gets it | Used for |
| ------ | -------------------- | -------- |
| `src/parser`, `src/model`, `src/render/{lyrics,strum,ascii}` (pure) | imported from `../src`; Vite may read the parent folder (`server.fs.allow: ['..']`) | live song demos |
| `src/render/header`, `src/render/tab`, `src/render/index.ts` (use Obsidian) | `obsidian` aliased to `site/src/shim/obsidian.ts` | chord diagrams, `%tab` |
| `dev-vault/Songs/*.md` | `import.meta.glob(..., { query: '?raw' })`, then the `songsheet` block is cut out | examples on Home, Features, Playground |
| GitHub releases | `gh api` in `site.yml` → `site/src/data/releases.json` → a content collection | release notes |
| `README.md`, `docs/SPEC.md`, `docs/images/` | rewritten as Markdown in `site/src/content/docs`; images imported | docs, screenshots |

Obsidian APIs the renderers import today (what the shim must cover), from `src/render`:
`setIcon`, `setTooltip`, `Notice`, `Modal`, `MarkdownRenderChild`, plus the types `App` and
`MarkdownPostProcessorContext`. Re-check with `grep -rn "from 'obsidian'" src/render` before
writing the shim.

### Guardrails: keeping `main.js` the same

- `src/**` never imports from `site/`: an ESLint `no-restricted-imports` pattern enforces it.
- The root ESLint config ignores `site/`; the site lints itself.
- Site styles stay in `site/src/styles`; the root `styles.css` ships to users and is not touched
  for the site.
- The `obsidian` shim lives in `site/`, never in `src/`.
- Site dependencies go in `site/package.json`, never the root one.
- `release.yml` never builds the site; `site.yml` never builds `main.js`.

**Bundle check:** `npm run build && shasum main.js styles.css` on `main` and on the branch must
match. Do it in every phase that touches anything outside `site/`.

### Design system summary

Full details are in the design system artifact (brand guide in `project/README.md`). Copy
`tokens.css` and `components/bundle.css` into `site/src/styles/` and load them in that order. Put
`class="sf-page"` on the page root and `data-theme="dark"` for the dark theme.

| Token | Light | Dark | Use |
| ----- | ----- | ---- | --- |
| `porcelain` | `#f7f8fa` | `#0f1626` | page ground |
| `surface` | `#ffffff` | `#16203a` | cards, nav, tables, inputs |
| `glaze` | `#e6eefa` | `#1b2a4a` | tinted bands, badges, current item |
| `line` / `line-strong` | `#d5dce8` / `#8392ad` | `#2a3a5c` / `#5e7299` | hairlines / control borders |
| `ink` / `ink-muted` | `#14213d` / `#5a6478` | `#eef2fa` / `#a9b4c8` | text / secondary text |
| `cobalt` / `cobalt-strong` | `#1f4fa8` / `#163b80` | `#8fb0f0` / `#b5cbf5` | brand: chords, links, focus, hero band |
| `terracotta` / `terracotta-strong` | `#b6472a` / `#943820` | `#e07a5a` / `#ec9478` | the one primary action, strum accents |
| `code-surface` / `code-ink` / `code-chord` / `code-muted` | `#14213d` / `#e6eefa` / `#9fbcf5` / `#9aa6bf` | `#0a1020` / same | code and song source, both themes |
| `warn-surface` / `warn-line` / `warn-ink` | `#fdf1e7` / `#e8b48f` / `#7a3413` | `#33221a` / `#7a4a30` / `#f3c3a8` | warnings, block errors |

- Type: Fraunces 700 (`display-xl` 64/68, `display-l` 46/52, `display-m` 36/42, `display-s`
  26/32, `song-title` 20/26); DM Sans (`lead` 19/30, `body` 16/26, `body-s` 14/22, `label` 15/20,
  `eyebrow` 13/18 caps); DM Mono (`chord` 16/22, `lyric` 16/24, `code` 14/22).
- Spacing `space-1`…`space-9`: 4, 8, 12, 16, 24, 32, 48, 64, 96. Radius: 6, 10, 16, pill.
  `content-max` 1200px, `prose-max` 760px.
- Components (CSS classes, no script): `sf-button`, `sf-toggle`, `sf-badge`, `sf-nav`,
  `sf-footer`, `sf-card`, `sf-code`, `sf-song`, `sf-strum`, `sf-callout`, `sf-table`, `sf-field`,
  `sf-tile__…` (azulejo motif), `sf-mark__…` (logo).
- Voice: sentence case, British spelling, verbs first on buttons, no emoji or exclamation marks,
  public-domain songs only. The footer always says Songfolio is a community plugin for Obsidian,
  not made by or affiliated with Obsidian.
- Fonts come from Google Fonts in the design system; the site hosts them itself (all SIL OFL).

### Responsive rules

From the design system's "Responsive" section; the mockups follow them.

| Size | Width | What changes |
| ---- | ----- | ------------ |
| Phone | 640px and below | One column; `--gutter` 24 → 16px; display type steps down (`display-xl` 40px, `display-l` 34px, `display-m` 28px, `display-s` 22px, `lead` 17px); buttons in `sf-actions` go full width; tighter card, code and table padding; song lines 14px and scroll inside their box |
| Tablet | 641–1024px | Sidebars fold away: docs sidebar → `sf-menu` at the top, release versions → a row of `sf-chip`, "On this page" hidden; Home's instrument cards in a 2 × 2 grid |
| Desktop | 1025px and up | The desktop mockups as drawn |

- **Nav on phones:** brand, GitHub and Install on the first row, the four links spread across a
  second row. Links are never hidden behind a menu button.
- **Home on phones:** the code chip moves under the screenshot instead of over it; instrument and
  feature cards become rows (icon or diagram left, text right).
- **Playground on phones:** the toolbar stacks, and an Edit / Preview switch (`sf-segmented`)
  shows one pane at a time; tablet and desktop show both.
- **Helpers:** `sf-desktop-only`, `sf-compact-only` (1024px and below), `sf-phone-only`,
  `sf-hide-phone`, `sf-section`. Media queries cannot read CSS variables: write `640px` and
  `1024px` (tokens `breakpoint-phone`, `breakpoint-tablet` record them).
- **Widths to check:** 320 (nothing scrolls sideways), 390, 834, 1024, 1025, 1440.

### Planned `site/astro.config.mjs`

```js
import { defineConfig } from 'astro/config';
import { fileURLToPath } from 'node:url';

const shim = fileURLToPath(new URL('./src/shim/obsidian.ts', import.meta.url));

export default defineConfig({
	site: 'https://nastase.github.io',
	base: '/songfolio',
	vite: {
		resolve: { alias: { obsidian: shim } },
		server: { fs: { allow: ['..'] } },
	},
});
```

### Planned `.github/workflows/site.yml`

```yaml
name: Deploy site

on:
    push:
        branches: [main]
        paths:
            - 'site/**'
            - 'src/parser/**'
            - 'src/model/**'
            - 'src/render/**'
            - 'dev-vault/Songs/**'
            - 'docs/images/**'
            - '.github/workflows/site.yml'
    release:
        types: [published]
    workflow_dispatch:

permissions:
    contents: read
    pages: write
    id-token: write

concurrency:
    group: pages
    cancel-in-progress: false

jobs:
    build:
        runs-on: ubuntu-latest
        steps:
            - uses: actions/checkout@v6

            - name: Use Node.js
              uses: actions/setup-node@v6
              with:
                  node-version: 24
                  cache: 'npm'
                  cache-dependency-path: |
                      package-lock.json
                      site/package-lock.json

            - name: Install plugin and site dependencies
              run: |
                  npm ci
                  npm ci --prefix site

            - name: Fetch release notes
              env:
                  GH_TOKEN: ${{ github.token }}
              run: |
                  mkdir -p site/src/data
                  gh api "repos/$GITHUB_REPOSITORY/releases?per_page=100" \
                    --jq '[.[] | select(.draft | not)
                      | {tag: .tag_name, date: .published_at, body}]' \
                    > site/src/data/releases.json

            - name: Build site
              run: npm run build --prefix site

            - uses: actions/configure-pages@v5

            - uses: actions/upload-pages-artifact@v4
              with:
                  path: site/dist

    deploy:
        needs: build
        runs-on: ubuntu-latest
        environment:
            name: github-pages
            url: ${{ steps.deployment.outputs.page_url }}
        steps:
            - id: deployment
              uses: actions/deploy-pages@v4
```

Notes on the workflow:

- The root `npm ci` is needed because code imported from `src/` resolves its packages (alphaTab
  for `%tab` demos) from the root `node_modules`.
- `release.yml` makes **draft** releases. Publishing one by hand fires `release: published`, so the
  notes page rebuilds itself. A release published by a workflow's own token would not trigger it.
- Check the action versions against their latest releases when writing the file.

---

## Phase S0: plan and design

**Exit:** structure, content sources, workflow, design system and page mockups agreed.

- [x] Decide where the site lives: this repo, `site/`, Astro, GitHub Pages
- [x] Confirm the site cannot grow the plugin bundle, and list the guardrails
- [x] Site structure, content sources and Pages workflow on the design canvas
- [x] First page mockups: Home, Release notes, Playground, Docs (strumming patterns), Nav, Footer
- [x] Three design directions compared; "Azulejo with serif headings" chosen
- [x] Design system built (tokens, 13 components, logo, tile motif, brand guide) and installed on
      the canvas
- [x] Nav, Footer and the four page mockups restyled from the design system
- [x] Phone (390px) and tablet (834px) mockups of the four pages; responsive rules, Chip, Menu and
      Segmented added to the design system; checked in headless Chrome at 390, 834 and 1440px
- [ ] Review the restyled mockups in the canvas, light and dark, desktop, tablet and phone; note
      changes here
- [ ] Mockups for `/features` and `/install` (or decide to build them straight from the system)
- [ ] Retake `docs/images/song.png` and `docs/images/print.png` with Obsidian's accent colour set to
      cobalt `#1f4fa8`, so chords match the site (the README uses them too)

## Phase S1: scaffold `site/` and guardrails

**Exit:** `npm run dev --prefix site` serves an empty Home with the nav and footer in both themes,
`npm run build --prefix site` passes, and the bundle check shows `main.js` and `styles.css`
unchanged.

- [ ] **Decide:** custom domain or `nastase.github.io/songfolio` (the plan assumes the latter;
      a custom domain changes `site`/`base` in the Astro config)
- [ ] `site/package.json` with Astro, its own lockfile; scripts `dev`, `build`, `preview`,
      `releases` (the same `gh api` call as the workflow, for local release notes)
- [ ] `site/astro.config.mjs` as planned above; `site/tsconfig.json` extending Astro's strict config
- [ ] `.gitignore`: `site/node_modules`, `site/dist`, `site/.astro`, `site/src/data/releases.json`
- [ ] Root ESLint config ignores `site/`; a `no-restricted-imports` pattern on `src/**` forbids
      imports from `site/`
- [ ] Root `tsconfig.json` still includes only `src`, `test`, `vitest.config.ts` (check `tsc` does
      not pick up `site/`)
- [ ] CLAUDE.md: add the `site` commit scope, the site commands, and a line pointing to this file
- [ ] Copy `tokens.css` and `components/bundle.css` from the design system into
      `site/src/styles/`; replace the Google Fonts `@import` with self-hosted Fraunces, DM Sans
      and DM Mono (`woff2` in `site/public/fonts`, `font-display: swap`), and add their OFL notices
- [ ] `<meta name="viewport" content="width=device-width, initial-scale=1">` in the layout, and
      no fixed widths in page CSS (the media queries come from `bundle.css`)
- [ ] `layouts/Base.astro`: `lang="en"`, title and description props, `class="sf-page"`, theme
      from `prefers-color-scheme` (no toggle unless decided otherwise), skip link to `main`
- [ ] `Nav` and `Footer` components from the mockups, with `aria-current` on the current section;
      the nav's two-row phone layout
- [ ] Favicon from the mark (`songfolio-mark.svg` in the design system's Logos)
- [ ] Bundle check

## Phase S2: plugin code on the site

**Exit:** a site page renders `dev-vault/Songs/Amazing Grace.md` with the plugin's own parser and
renderers: header with chord diagrams, strumming pattern, chords over lyrics, ASCII tab, and one
`%tab` example via alphaTab loaded lazily.

- [ ] `site/src/shim/obsidian.ts`: `setIcon` (inline SVGs for the icons the renderers ask for),
      `setTooltip` (`title` / `aria-label`), `Notice` (a small toast), `Modal` (a `<dialog>`),
      `MarkdownRenderChild` (a minimal lifecycle), and the types used
- [ ] `SongDemo.ts` island: takes a `songsheet` block and properties, parses and renders it
- [ ] Example songs loaded with `import.meta.glob('../../../dev-vault/Songs/*.md', { query: '?raw' })`;
      cut out the front matter and the `songsheet` block; never read `dev-vault/Private/`
- [ ] **Decide:** how the plugin's look maps onto the site. The renderers use Obsidian CSS
      variables (`--text-normal`, `--interactive-accent`, …): define those on the demo container
      in `site/src/styles/plugin.css`, mapped to design tokens (accent → `cobalt`), and load the
      root `styles.css` there, or copy the needed rules
- [ ] alphaTab loads only on pages with a `%tab` example, as in the plugin
- [ ] Chord diagram chooser (click a diagram) either works with the shim or is turned off on the
      site; note which
- [ ] Bundle check

## Phase S3: Home and Features

**Exit:** `/` matches `ui/Home`, `ui/HomeTablet` and `ui/HomePhone`, and `/features` shows each
feature with a live example, in light and dark, from 320px to 1440px.

- [ ] Home hero: badge with the latest version (from `releases.json` or `manifest.json`), title,
      lead, Install and Playground buttons, screenshot framed with the "What you type" code chip
- [ ] Instruments band: guitar, ukulele, baritone ukulele, cavaquinho, with the four diagrams
- [ ] Feature cards linking to their Features section
- [ ] PDF band (cobalt) with the print screenshot
- [ ] "Start in a minute" with the starter block, and the "New in <latest>" card from the newest
      release
- [ ] `/features`: chords over lyrics, chord diagrams, strumming, `%tab`, ASCII tab, transpose,
      autoscroll, PDF, song library and importer, ChordPro; each with a live `SongDemo` where it
      can render on the web, and a screenshot otherwise (autoscroll, PDF, commands)
- [ ] Install button target: `obsidian://show-plugin?id=songfolio`, with `/install` as the fallback
- [ ] Social image (1200×630) and Open Graph and Twitter meta

## Phase S4: docs

**Exit:** every page in the docs sidebar exists, nothing in the README is missing from the docs, and
each docs example renders live.

- [ ] Content collection `docs` with front matter `title`, `group`, `order`, `description`
- [ ] `docs/[...slug].astro` from `ui/Docs`: sidebar with groups, breadcrumb, "On this page" from
      the headings, previous/next, "Edit this page on GitHub"
- [ ] Tablet and phone: the sidebar as a "Docs menu" (`sf-menu`) at the top naming the current
      page; "On this page" hidden; wide tables scroll inside their box
- [ ] Docs styles: tables (`sf-table`), callouts (`sf-callout`), code (`sf-code`), inline code
- [ ] A Markdown way to render a live song in a page (a `songsheet` fence rendered by `SongDemo`)
- [ ] Getting started: Installing, Your first song
- [ ] Writing a song: Chords and lyrics, Sections, Strumming patterns, Chord diagrams and shapes,
      Tablature, ASCII tab, Errors
- [ ] Reference: Song properties, Instruments, Settings
- [ ] Library and playing: Song library, Importing a song, ChordPro, Transposing, Playing a song,
      Printing a song
- [ ] **Decide:** search (Pagefind at build time, no network) or none at first
- [ ] **Decide:** README stays the full reference too, or shrinks to a summary that links to the
      docs (the store page shows the README)

## Phase S5: playground

**Exit:** `/playground` matches `ui/Playground` and its phone and tablet boards: edit the block and
see it render, switch examples
and instrument, transpose, see slot-count errors, copy the block; nothing leaves the browser.

- [ ] `Playground.ts` island: textarea (labelled), debounced re-render with the real parser and
      renderers
- [ ] Examples: Amazing Grace and Oh! Susanna (public domain), from `dev-vault/Songs`
- [ ] Instrument select and transpose −/+ using the plugin's transpose code (`src/commands/transpose`
      logic, without its Obsidian wiring)
- [ ] Block errors shown as the plugin lists them, in an `sf-callout` with `role="status"`
- [ ] "Copy block" copies the full `songsheet` block with front matter
- [ ] **Decide:** keep the text in the URL hash so a playground can be shared, or not
- [ ] Phone: the Edit / Preview switch; the toolbar stacks; long song lines scroll inside the
      preview
- [ ] No network requests from the page (check the browser's network panel)

## Phase S6: release notes

**Exit:** `/releases` and `/releases/<tag>` list every published release, newest first, from GitHub,
and rebuild when a release is published.

- [ ] `releases` script in `site/package.json` (same `gh api` call as the workflow)
- [ ] Content collection or loader over `releases.json`: tag, date, Markdown body
- [ ] `/releases` from `ui/Releases`: versions sidebar, a card per release, "Latest" badge,
      "On GitHub" link; dates as "9 December 2026"
- [ ] Tablet and phone: the versions as a scrolling row of chips (`sf-chip`) instead of the sidebar
- [ ] `/releases/<tag>`: one release per page
- [ ] Release bodies render as Markdown in the site's style (`###` headings → `sf-eyebrow`, code)
- [ ] An empty or missing `releases.json` still builds (a short "No releases yet" state)
- [ ] Feed link (GitHub's `releases.atom`, or a site RSS feed if decided)

## Phase S7: install page, polish and checks

**Exit:** Lighthouse 95+ for accessibility, best practices and SEO on every page type; the keyboard
reaches everything with a visible focus ring; no horizontal scroll at 375px.

- [ ] `/install`: from Community plugins, from a release's files (`main.js`, `manifest.json`,
      `styles.css` into `.obsidian/plugins/songfolio/`); needs Obsidian 1.10+; PDF export desktop only
- [ ] `404.astro` in the site's style
- [ ] `sitemap` integration and `robots.txt`
- [ ] Images: Astro `<Image>` with widths and `alt` text from the mockups
- [ ] Accessibility: landmarks, one `h1` per page, `aria-current`, labels, 44px targets, contrast
      in both themes
- [ ] Performance: no layout shift from fonts or images, alphaTab only where needed
- [ ] Responsive pass on real devices: an iPhone-size phone, an Android phone, a tablet in both
      orientations (the Android tablet used for the plugin works); nothing scrolls sideways at 320px
- [ ] Touch: every target 44px or more; the playground's textarea does not zoom the page on focus
      on iOS (16px or more)
- [ ] Copy pass: sentence case, British spelling, the "not affiliated with Obsidian" line in the
      footer

## Phase S8: deploy

**Exit:** the site is live at https://nastase.github.io/songfolio, deploys on pushes to `main` that
touch its sources and when a release is published, and the README links to it.

- [ ] `.github/workflows/site.yml` as planned above (check action versions)
- [ ] Repo Settings › Pages › Source: GitHub Actions (not enabled yet as of 2026-12-16)
- [ ] First deploy from `main` with `workflow_dispatch`; check every page and asset under `/songfolio/`
- [ ] Publish a release (the next one, see below) and check the notes page rebuilds by itself
- [ ] README: link to the site at the top; `manifest.json` keeps `authorUrl` as it is unless decided
- [ ] `THIRD_PARTY_NOTICES.md`: note the site's fonts if they are committed to the repo
- [ ] Bundle check one last time, and confirm `release.yml` never builds the site

---

## Open notes

- **ChordPro is merged but not released.** Import and export are on `main` (#1, #2) and in the
  README, but `1.3.0` is not tagged yet (`docs/HANDOFF.md` Phase 16). The site's release notes
  and "New in" card will show 1.2.0 until it is, and the Features page should not promise
  ChordPro before it ships, or should say "coming in 1.3.0".
- **Screenshots** on the site and in the README were taken with Obsidian's violet accent; see S0.
- **Mockups are the reference, not the code.** The canvas HTML uses inline styles for speed; the
  real site should use the design system's classes and tokens, not copy those inline styles.
  Page-level layout classes in the mockups (`home-hero`, `rel-layout`, `docs-layout`, `pg-panes`…)
  show which media-query changes each page needs.
- **Design system changes** go in the design system artifact first, then are copied to
  `site/src/styles/`, so the two do not drift.
