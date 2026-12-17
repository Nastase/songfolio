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
     (phone), 834px (tablet) and 1440px (desktop), in light and dark, in English and Portuguese,
     with nothing scrolling sideways at 320px (see **Responsive rules**). New interface strings
     are in `src/i18n/ui.ts` in both languages, never written into a page. A page's own copy
     (Home, Features, Install) is in `src/i18n/pages/<page>.ts`: an English object and a
     Portuguese one typed to the same shape, with inline Markdown (`code`, **bold**) drawn by
     `src/i18n/inline.ts`.
4. Conventional Commits with the `site` scope (`feat(site): add release notes page`), one logical
   change per commit. Workflow changes use `ci(site): …`.
5. Tick the boxes here in the same commit as the work.
6. Work on a branch per phase (`feat/site-scaffold`, …); delete it locally and on the remote once
   it is merged.

## Roadmap

| Phase | What                                      | Exit in short                                             |
| ----- | ----------------------------------------- | --------------------------------------------------------- |
| S0    | Plan and design                           | Structure, workflow, design system and mockups            |
| S1    | Scaffold `site/`, i18n, theme, guardrails | Empty site builds in EN and PT; `main.js` unchanged       |
| S2    | Plugin code on the site (shim, demos)     | One real song renders on a site page                      |
| S3    | Layout, Home and Features                 | Both pages match the mockups, in EN and PT                |
| S4    | Docs                                      | Every docs page in the sidebar written, EN and PT         |
| S5    | Playground                                | Edit, transpose, errors, all in the browser               |
| S6    | Release notes                             | Built from GitHub releases                                |
| S7    | Install page, polish, accessibility       | Lighthouse and keyboard checks pass                       |
| S8    | Deploy with GitHub Pages                  | Live at nastase.github.io/songfolio (custom domain later) |

Every phase from S1 on is done only when its pages work in both languages: English (default) and
European Portuguese. See **Languages (i18n)** below.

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
  The site's own small inline scripts (theme, language) are fine; what they remember goes in
  `localStorage`, never a cookie.
- **Two languages from the first release: English (default) and European Portuguese** (decided
  2026-12-16). English at `/`, Portuguese at `/pt/`, same slugs in both. Browser language
  redirects once on the first visit; a selector in the nav overrides it. Everything is translated
  except release notes, which come from GitHub in English. Details in **Languages (i18n)**.
- **Light and dark: follow the system, with a toggle in the nav** (decided 2026-12-16). The
  choice is kept in `localStorage`; with nothing saved the site follows `prefers-color-scheme`.
- **Custom domain later** (decided 2026-12-16). The user wants one but has not registered it
  yet. Build and deploy for `nastase.github.io/songfolio` until then; keep `site` and `base` in
  `astro.config.mjs` the only places that know the address, and build every internal link from
  `import.meta.env.BASE_URL` (through the i18n helpers), so moving to `/` on a new domain is a
  config change. See the S8 task.
- **Plugin text stays English on Portuguese pages** (decided 2026-12-16). The renderers' own
  strings (block errors, tooltips, the chord chooser) come from the plugin, which has no i18n, so
  the demos show exactly what Obsidian shows. Translating the plugin would be a separate
  decision with its own phase in `docs/HANDOFF.md`.

### Pages

| Route | Page | Mockup |
| ----- | ---- | ------ |
| `/` | Home: hero with a screenshot and the source it came from, the four instruments, feature cards, PDF band, "Start in a minute", "New in" card | `ui/Home` |
| `/features` | Features: jump links, then one section per feature with a live example or a screenshot, "And the small things", a playground and install band | `ui/Features` |
| `/docs/…` | Syntax docs: sidebar, article, "On this page", previous/next | `ui/Docs` |
| `/playground` | Playground: editable block, examples, instrument, transpose, copy, live render | `ui/Playground` |
| `/releases`, `/releases/<tag>` | Release notes, newest first, one page per tag | `ui/Releases` |
| `/install` | Install: requirements, from Community plugins (recommended) or a release's three files, then your first song, good to know | `ui/Install` |

Every route above also exists under `/pt/` (`/pt/`, `/pt/features`, `/pt/docs/…`,
`/pt/playground`, `/pt/releases/…`, `/pt/install`). The 404 is one page in both languages (see
S7).

Nav order: Features, Docs, Playground, Release notes, then the language selector, the theme
toggle, a GitHub icon link and "Install".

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
│  ├─ public/                favicon, social image
│  └─ src/
│     ├─ pages/              index, features, docs/[...slug], playground,
│     │                      releases/index, releases/[tag], install, 404
│     │  └─ pt/              the same routes in Portuguese (thin wrappers, see i18n)
│     ├─ views/              one component per page, taking `locale`; pages/ and
│     │                      pages/pt/ render these
│     ├─ i18n/               config.ts (locales), ui.ts (strings, typed), utils.ts
│     │                      (t(), localised paths, dates)
│     ├─ content/docs/en/    syntax docs in English (Markdown)
│     ├─ content/docs/pt/    the same pages in Portuguese, same file names
│     ├─ data/releases.json  fetched in CI, gitignored
│     ├─ components/         Nav, LanguageSelect, ThemeToggle, Footer, SongDemo.ts,
│     │                      Playground.ts, ReleaseNote.astro
│     ├─ scripts/            head.ts (theme and language before paint, inlined)
│     ├─ shim/obsidian.ts    stand-ins for the Obsidian APIs the renderers use
│     ├─ layouts/Base.astro
│     ├─ fonts/              self-hosted woff2 (Fraunces, DM Sans, DM Mono)
│     └─ styles/             tokens.css, bundle.css (from the design system), fonts.css,
│                            site.css, plugin.css
└─ .github/workflows/
   ├─ lint.yml, release.yml  unchanged
   └─ site.yml               new: build Pages; deploy when a release is published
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

### Languages (i18n)

Decided 2026-12-16. English is the default language; European Portuguese is the second.

| | English | Portuguese |
| - | ------- | ---------- |
| Locale code (Astro, content folders) | `en` | `pt` |
| `<html lang>`, `hreflang`, `og:locale` | `en`, `en`, `en_GB` | `pt-PT`, `pt-PT`, `pt_PT` |
| URL prefix | none (`/songfolio/docs/sections`) | `/pt/` (`/songfolio/pt/docs/sections`) |
| In the selector (shown, then read out) | `EN`, "English" | `PT`, "Português" |
| Dates | 9 December 2026 | 9 de dezembro de 2026 |

**Routing.** Astro's built-in i18n routing, `defaultLocale: 'en'`, `locales: ['en', 'pt']`,
`prefixDefaultLocale: false`. Slugs stay in English in both languages, so switching language
only adds or removes `/pt`. Each page body lives once in `src/views/` and takes a `locale` prop;
`pages/x.astro` and `pages/pt/x.astro` are two-line wrappers. Dynamic routes (docs, releases)
return both locales from `getStaticPaths`. Every page sets `<html lang>`, a canonical URL and
`<link rel="alternate" hreflang>` for `en`, `pt-PT` and `x-default` (English).

**Interface strings.** One typed dictionary in `src/i18n/ui.ts`: English is the source, and the
Portuguese object must have every key (a TypeScript type built from the English keys makes a
missing string a build error). A `t(locale, key)` helper reads it; `localePath(locale, path)`
builds every internal link from `import.meta.env.BASE_URL`; `formatDate(locale, date)` uses
`Intl.DateTimeFormat` with `en-GB` and `pt-PT`.

**First visit and the selector.**

- An inline script in `<head>`, on English pages only: if `localStorage['songfolio-lang']` is
  not set and the first entry of `navigator.languages` starts with `pt` (`pt-PT`, `pt-BR`, `pt`),
  replace the location with the `/pt/` version of the same page, keeping the hash. It runs once:
  anything already saved wins, and nothing redirects from `/pt/` to English.
- The selector (`sf-lang` in the design system's Site nav) is a pair of real links, one per
  language, each pointing to the same page in that language, with `lang`, `hreflang` and
  `aria-current="true"` on the current one. Each shows its code (`EN`, `PT`) followed by the
  language's own name for screen readers only, so it is read as "EN English". On phones only the
  other language shows. It works without JavaScript; with it, a click also saves
  `songfolio-lang`, so the choice sticks.
- Shared links and search engines are never redirected: a `/pt/…` link always opens in
  Portuguese, and crawlers find both versions through the `hreflang` links and the sitemap.

**What is translated.** Interface (nav, footer, buttons, labels, `aria-label`s, page titles and
descriptions, 404), Home, Features, Install, the Playground's interface, and every docs page.
Not translated:

- **Release notes:** bodies come from GitHub in English. `/pt/releases` shows them as they are,
  under a short Portuguese note, with Portuguese headings, dates and buttons around them.
- **Plugin text** inside demos (block errors, tooltips, chord chooser): English, as in Obsidian.
- **Songs:** the public-domain example songs keep their original lyrics.
- **Song syntax:** directives, property names and chord names (`%tab`, `instrument:`, `Am7`) are
  code and stay as they are; the Portuguese docs explain them in Portuguese.

**Docs in two languages.** `content/docs/en/` and `content/docs/pt/` hold the same file names.
A build check fails when a page exists in one language and not the other, or when their `group`
and `order` differ, so the sidebars always match. Each Portuguese page records
`translatedFrom` (the English page's last commit when it was translated), so a stale translation
can be found with `git log`.

**Writing Portuguese.** European Portuguese, current spelling (Acordo Ortográfico de 1990, as
used in Portugal), sentence case, no emoji or exclamation marks, as in English. Address the
reader without `tu` or `você` where possible (imperative or impersonal: "Instale o plugin",
"Escreva os acordes sobre a letra"). Decided 2026-12-17: the native-speaker review covered
every page and kept this form. A glossary
in `src/i18n/GLOSSARY.md` fixes the music and Obsidian terms (acorde, letra, secção, padrão
rítmico, tablatura, cavaquinho, cofre/vault, plugin da comunidade, …) so every page uses the
same word; Obsidian's own Portuguese interface is the reference for its terms. A native
European Portuguese speaker reviews each page before its phase is closed.

### Theme toggle

- `data-theme="light"` or `"dark"` on `<html>`, set before first paint by the same inline head
  script: the saved `localStorage['songfolio-theme']` if there is one, else
  `prefers-color-scheme`. No flash of the wrong theme.
- The toggle (`sf-theme` in the design system's Site nav) is a `<button>` in the nav with a
  moon icon, a fixed, translated `aria-label` and `title` ("Dark theme" / "Tema escuro") and
  `aria-pressed="true"` while the dark theme is on (glaze ground, filled moon). The label never
  changes; only the pressed state does. A click switches and saves the choice. With nothing saved, a change of the system theme is
  followed live (`matchMedia` listener).
- Without JavaScript the site follows `prefers-color-scheme` through CSS and the toggle stays
  hidden: it is marked `data-needs-script`, which `site.css` hides unless the head script has set
  `data-script` on `<html>` (S7; the same for the playground's controls and the docs search).
- The design system keys dark on `data-theme="dark"`; check that `tokens.css` also covers
  `prefers-color-scheme: dark` for the no-script case, or add that rule in the site's styles.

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

- **Nav on tablets and phones** (1024px and below): brand, language selector, theme toggle and
  Install on the first row, the four links on a second row. Links are never hidden behind a menu
  button. On phones the links spread across the row, GitHub moves to the footer (which has the
  same link), and the language selector shows only the other language as one 44px square. Below
  380px the mark stands alone (the word "Songfolio" is still read out) and the links step down to
  14px; links that still do not fit wrap to a third line instead of scrolling out of sight.
  Measured in headless Chrome: the first row fits from 320px in both languages. The English
  links fit one row from 320px. The Portuguese links (with "Funcionalidades", S7) need 381px, so
  on phones up to 412px "Novidades" wraps to a line of its own (at 320px, two links per line);
  they fit one row from tablet width. Smaller text does not help: even 13px wraps at 360 and
  375px.
- **Portuguese nav labels:** "Funcionalidades", "Documentação", "Playground", "Novidades", and
  "Instalar". "Funções" was proposed to keep the phone's links on one row; the native-speaker
  review (S7) chose "Funcionalidades" for the nav and the Features page title, accepting the
  wrapped "Novidades" on phones. "Notas de versão" stays the page title only: as a nav label it
  would wrap further. Page titles can be longer than nav labels.
- **Portuguese runs longer:** nav links, buttons and card titles are checked in both languages at
  every width; nothing may rely on English word lengths.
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
	// Custom domain later: set site to it and base to '/', and add public/CNAME.
	site: 'https://nastase.github.io',
	base: '/songfolio',
	i18n: {
		defaultLocale: 'en',
		locales: ['en', 'pt'],
		routing: { prefixDefaultLocale: false },
	},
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
- Changed after S8 went live: the site deploys only when a release is published or by hand,
  not on pushes to `main` (see the last S8 task and **Open notes**).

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
- [x] Review the restyled mockups in the canvas, light and dark, desktop, tablet and phone; note
      changes here (2026-12-16: approved as drawn, no changes)
- [x] Mockups for `/features` and `/install`: `ui/Features` and `ui/Install` at 1440px, with tablet
      (834px) and phone (390px) boards; the nav takes `current="features"` and `"none"`, and the
      footer's Features and Install links point at the new pages (2026-12-16). Measured in headless
      Chrome: nothing scrolls sideways from 320px. Features has two picture slots that need real
      screenshots: autoscroll playing on a tablet, and the starter songs base's "Learning now" view
- [ ] Retake `docs/images/song.png` and `docs/images/print.png` with Obsidian's accent colour set to
      cobalt `#1f4fa8`, so chords match the site (the README uses them too), and take the two
      Features screenshots (autoscroll, songs base) the same way. Postponed (2026-12-16); does not
      block S1
- [x] Design system: styles for the nav's language selector and theme toggle, as part of
      `sf-nav` (`sf-lang`, `sf-theme`, `sf-nav__wordmark`, `sf-visually-hidden`); the nav on two
      rows at 1024px and below; Site nav guidelines and preview (English light, Portuguese dark);
      a "Languages" section in the brand guide (2026-12-16). The selector shows `EN` / `PT` at
      every width rather than full names, so the nav keeps one row on desktop in Portuguese
- [x] Canvas: `ui/Nav` takes `locale` and `theme` props and every page board passes its theme;
      `ui/Footer` takes `locale`; new boards `ui/HomePt` (desktop), `ui/HomePtPhone` (390px) and
      `ui/NavNarrow` (both languages at 320px); the design system copy on the canvas updated, and
      the tablet Playground board grown by 60px for the taller tablet nav (2026-12-16)

## Phase S1: scaffold `site/`, i18n, theme and guardrails

**Exit:** `npm run dev --prefix site` serves an empty Home at `/` (English) and `/pt/`
(Portuguese) with the nav and footer, in both themes; the language selector and theme toggle
work and remember the choice; a first visit with a Portuguese browser lands on `/pt/`;
`npm run build --prefix site` passes; and the bundle check shows `main.js` and `styles.css`
unchanged.

- [x] **Decide:** custom domain or `nastase.github.io/songfolio`. 2026-12-16: a custom domain
      later, not registered yet; build for `nastase.github.io/songfolio` until then (see
      **Decisions so far** and S8)
- [x] `site/package.json` with Astro, its own lockfile; scripts `dev`, `build`, `preview`,
      `releases` (the same `gh api` call as the workflow, for local release notes). Astro 7.5;
      `build` runs `astro check` first. Astro 7 needs Node 22.23.4 or later (`engines`); CI uses 24
- [x] `site/astro.config.mjs` as planned above, with the `i18n` block and `trailingSlash:
      'always'` (as GitHub Pages serves folders); the `vite` alias and `fs.allow` come in S2 with
      the shim. `site/tsconfig.json` extends Astro's strict config
- [x] `.gitignore`: `site/node_modules`, `site/dist`, `site/.astro`, `site/src/data/releases.json`
- [x] Root ESLint config ignores `site/`; a `no-restricted-imports` pattern on `src/**` forbids
      imports from `site/`. The blocks that already set the rule for `obsidian` repeat the pattern,
      as a later block replaces the rule's options; checked with a probe file in `src/render` and
      `src/parser`
- [x] Root `tsconfig.json` still includes only `src`, `test`, `vitest.config.ts` (`tsc
      --listFilesOnly` lists nothing from `site/`)
- [x] CLAUDE.md: add the `site` commit scope, the site commands, and a line pointing to this file
- [x] Copy `tokens.css` and `components/bundle.css` from the design system into
      `site/src/styles/`; replace the Google Fonts `@import` with self-hosted Fraunces, DM Sans
      and DM Mono (`font-display: swap`), and add their OFL notices. The latin `woff2` files are in
      `site/src/fonts` rather than `public/`, so Vite fingerprints them and adds the base path
      (`npm run fonts` copies them from Fontsource); Fraunces and DM Sans are the variable files
      with the optical-size axis the type scale uses. Notices in `site/THIRD_PARTY_NOTICES.md`
- [x] `<meta name="viewport" content="width=device-width, initial-scale=1">` in the layout, and
      no fixed widths in page CSS (the media queries come from `bundle.css`)
- [x] `src/i18n/`: `config.ts` (locales, codes from the table in **Languages (i18n)**), `ui.ts`
      (English strings and a Portuguese object typed to have every key), `utils.ts` (`t`,
      `localePath`, `alternatePath`, `formatDate`); the site has no unit tests yet, so `astro
      check` in the build catches a missing key, and the browser checks below cover the paths
- [x] `src/i18n/GLOSSARY.md` with the first terms (nav, footer, Home); grows with each phase
- [x] `src/views/` and the thin wrappers in `pages/` and `pages/pt/` for Home and 404, the
      pattern every later page follows. Home shows the mockup's hero heading and lead for now; the
      404 is one page in both languages (English, then Portuguese with its own `lang`), with
      `noindex`, no alternates, and a language selector that links to each home page
- [x] `layouts/Base.astro`: `lang` from the locale (`en` / `pt-PT`), translated title and
      description props, canonical and `hreflang` alternates (`en`, `pt-PT`, `x-default`),
      `og:locale`, `class="sf-page"`, skip link to `main` (translated), and the inline head script
      (`src/scripts/head.ts`): theme before paint, first-visit language redirect on English pages.
      The redirect saves `pt` as it happens, so it runs once; it keeps the query and hash
- [x] Dark theme without JavaScript: `prefers-color-scheme: dark` gives the dark tokens when no
      `data-theme` is set. `tokens.css` has no such rule, so `site/src/styles/site.css` repeats
      the dark block under that media query: keep the two in step when the tokens change
- [x] `ThemeToggle` component as in **Theme toggle**: saves `songfolio-theme`, follows the system
      while nothing is saved, hidden without JavaScript
- [x] `LanguageSelect` component as in **Languages (i18n)**: links to the same page in the other
      language, `aria-current` on the current one, saves `songfolio-lang` on click
- [x] `Nav` and `Footer` components from the mockups, in both languages, with `aria-current` on
      the current section; the nav's two-row phone layout with the selector and toggle on the
      first row. Nav "Install" goes to `/install/`, not straight to Obsidian. Measured in headless
      Chrome, both languages: the nav is 73px tall from 1025px, 125px at 834–1024px and 106px on
      phones, as in the mockups; the Portuguese links wrap only at 320px; nothing scrolls sideways
      from 320px; all three fonts load from the site
- [x] Check by hand: a fresh profile with Portuguese first in the browser's languages opens `/`
      and lands on `/pt/`; choosing English then sticks across reloads; a `/pt/` link opened
      with an English browser stays in Portuguese; the theme survives reloads with no flash.
      Scripted with Puppeteer against `astro preview` (2026-12-16), 21 checks passing: those four,
      plus `pt-BR`, the hash kept, live system-theme changes while nothing is saved, a saved
      choice ignoring them, and without JavaScript (no redirect, dark from the system, toggle
      hidden). Worth one look in a real browser too
- [x] Favicon from the mark: `site/public/favicon.svg`, drawn from the nav's inline mark in the
      fixed light colours (the design system's Logos folder describes `songfolio-mark.svg` but does
      not hold the file)
- [x] Bundle check: `main.js` and `styles.css` hashes match `main` (2026-12-16)

## Phase S2: plugin code on the site

**Exit:** a site page renders `dev-vault/Songs/Amazing Grace.md` with the plugin's own parser and
renderers: header with chord diagrams, strumming pattern, chords over lyrics, ASCII tab, and one
`%tab` example via alphaTab loaded lazily.

- [x] `site/src/shim/obsidian.ts`: `setIcon` (inline SVGs for the icons the renderers ask for),
      `setTooltip` (`title` / `aria-label`), `Notice` (a small toast), `Modal` (a `<dialog>`),
      `MarkdownRenderChild` (a minimal lifecycle), and the types used. Also Obsidian's DOM
      helpers on elements (`createDiv`, `createSvg`, `empty`, `toggleClass`, `setAttrs`,
      `setCssProps`, `doc`, `win`, `instanceOf`, `isShown`, …, checked against the globals in
      `obsidian.d.ts`), and inert `MarkdownView`, `TFile`, `TFolder`, `normalizePath` and `moment`
      for the transpose and note code the render graph reaches. The site's Vite config aliases
      `obsidian` to it, allows `..`, and loads alphaTab's `Bravura.woff2` as base64 as the
      plugin's esbuild loader does
- [x] `SongDemo` island (`components/SongDemo.astro`, `demo/mount.ts`): takes a `songsheet` block
      and properties and draws it with the plugin's own `SongBlock`, given a stand-in host (the
      plugin's `DEFAULT_SETTINGS`) and a context with no place in a note. The plugin code is a
      dynamic import, fetched only on pages with a demo; until it runs, and without JavaScript,
      the song's source shows. A theme change triggers the plugin's `css-change` redraw of tabs
- [x] Example songs loaded with `import.meta.glob('../../../dev-vault/Songs/*.md', { query: '?raw' })`;
      cut out the front matter and the `songsheet` block; never read `dev-vault/Private/`
      (`demo/songs.ts`, at build time; front matter read with `yaml`; a missing song fails the build)
- [x] **Decide:** how the plugin's look maps onto the site. The renderers use Obsidian CSS
      variables (`--text-normal`, `--interactive-accent`, …): define those on the demo container
      in `site/src/styles/plugin.css`, mapped to design tokens (accent → `cobalt`), and load the
      root `styles.css` there, or copy the needed rules. 2026-12-16: the first: `plugin.css`
      imports the root `styles.css` as users install it and maps every Obsidian variable it reads
      to tokens on `.sf-demo` (and on the site's modal and notices), so demos follow the site
      theme. It adds only what Obsidian's own stylesheet would give: `.clickable-icon`, the
      `<dialog>` and the notice. The song title uses the site's display face
- [x] alphaTab loads only on pages with a `%tab` example, as in the plugin: its own 1.2 MB chunk,
      fetched when a tab is drawn; a page with no demo fetches neither it nor the plugin code. The
      plugin chunk is 592 kB, most of it the Bravura font inlined as in `main.js`: worth moving into
      the alphaTab chunk in S7's performance pass
- [x] Chord diagram chooser (click a diagram) either works with the shim or is turned off on the
      site; note which. It works: the shapes open in a `<dialog>` (Escape and the backdrop close
      it); picking another shows the plugin's notice "Chord shapes can only be changed from the
      note itself.", and so do the transpose buttons for transposing. Autoscroll finds no note to
      scroll and does nothing. The playground (S5) will need transpose and shapes to work there
- [x] The demo page works under `/pt/` too: the site's own text around the demo is translated,
      the plugin's text inside it stays English (see **Decisions so far**); the shim's `Notice`
      and `Modal` add no English of their own beyond what the renderers pass them. The demo is on
      Home in both languages for now (S3 places it in the real page)
- [x] Bundle check: `main.js` and `styles.css` hashes match `main` (2026-12-16)

## Phase S3: Home and Features

**Exit:** `/` and `/pt/` match `ui/Home`, `ui/HomeTablet` and `ui/HomePhone`, and `/features` and
`/pt/features` show each feature with a live example, in light and dark, from 320px to 1440px.

- [x] Home hero: badge with the latest version (from `releases.json` or `manifest.json`), title,
      lead, Install and Playground buttons, screenshot framed with the "What you type" code chip.
      `src/data/releases.ts` reads `releases.json` when it exists (`import.meta.glob`), else the
      root `manifest.json`, so a fresh clone still builds. Screenshots go through Astro's
      `<Image>` (WebP, `srcset`, width and height set). Home runs no plugin code: the S2 demo
      moved to Features
- [x] Instruments band: guitar, ukulele, baritone ukulele, cavaquinho, with the four diagrams
      (`InstrumentDiagram`, drawn at build time from strings and frets, a C chord on each)
- [x] Feature cards linking to their Features section (the whole card is the link)
- [x] PDF band (cobalt) with the print screenshot
- [x] "Start in a minute" with the starter block, and the "New in <latest>" card from the newest
      release. The starter block's placeholder lyrics and names are translated; its chords are
      coloured by the plugin's parser. The card's title is the first sentence of the release
      notes ("ChordPro import and export"); its text is the paragraph after it when there is
      one, else the first three list items. With no `releases.json` the card is left out
- [x] `/features`: chords over lyrics, chord diagrams, strumming, `%tab`, ASCII tab, transpose,
      autoscroll, PDF, song library and importer, ChordPro; each with a live `SongDemo` where it
      can render on the web, and a screenshot otherwise (autoscroll, PDF, commands). 2026-12-17:
      `SongDemo` also takes a snippet (`source`, `properties`) and a `focus` (`body`, `diagrams`,
      `strumming`) that hides the rest of what the plugin draws. Live: chords over lyrics,
      diagrams (the chooser opens), strumming, `%tab` and `%ascii`, and **autoscroll**: the demo
      sits in a scrolling `.markdown-preview-view` box, which is what the plugin scrolls, so the
      play button works and no screenshot is needed. Worked out at build time by the plugin's
      pure code (`demo/examples.ts`): transpose (before and after from `transposeSong`), what
      "New song" writes (`songProperties`), and the ChordPro import (`readChordPro`), so none
      can drift from the plugin. Only PDF is a screenshot. The songs base screenshot slot became
      the "New song" properties card
- [x] Install button target: `obsidian://show-plugin?id=songfolio`, with `/install` (or
      `/pt/install`) as the fallback. `InstallButton`: a real link to the install page; with
      JavaScript a plain click tries `obsidian://` first and opens the install page when the
      page is still in front 1.5 s later (no blur or hide). Modified clicks go straight to the
      install page. Safari may show its "cannot open the page" alert first when Obsidian is
      not installed; check in S7
- [x] Social image (1200×630) per language, and Open Graph and Twitter meta with `og:locale` and
      `og:locale:alternate`. `public/og/en.png` and `pt.png`, drawn by `npm run social`
      (`scripts/social-images.mjs`: headless Chrome through `puppeteer-core`, a dev dependency,
      with the site's tokens, fonts and Home heading, the song screenshot and the address from
      `astro.config.mjs`). Committed; run it again after changing Home's heading, the look or
      the address (custom domain). `Base.astro` adds `og:image` (with size and translated
      `alt`) and the `summary_large_image` Twitter card
- [x] Portuguese copy for Home and Features reviewed by a native speaker; glossary updated.
      Reviewed 2026-12-17 (with S7): "Funcionalidades" for Features, "padrões rítmicos" and
      "ritmo" for strumming, "Procurar" for **Browse**

## Phase S4: docs

**Exit:** every page in the docs sidebar exists in English and Portuguese, nothing in the README is
missing from the docs, and each docs example renders live.

- [x] Content collection `docs` over `content/docs/{en,pt}/` with front matter `title`, `group`,
      `order`, `description`, and `translatedFrom` on Portuguese pages; group names translated
      through `ui.ts`. `src/content.config.ts` (glob loader, `{en,pt}/*.md`); the groups and their
      order are in `src/docs/groups.ts`, their names `docs.group.<id>` in `ui.ts`. `description`
      is both the meta description and the lead under the title (inline Markdown)
- [x] Build check: every docs page exists in both languages with the same `group` and `order`
      (`src/docs/pages.ts`, run by every docs route: a page missing in one language, a different
      group or order, two pages in one place, or a Portuguese page without `translatedFrom` fails
      the build). **Changed:** `translatedFrom` records the **date** the English page was
      translated from (`2026-12-17`), not a commit: PRs are squash-merged, so a branch commit never
      reaches `main`. Find stale translations with
      `git log --since=<translatedFrom> -- site/src/content/docs/en/<slug>.md`
- [x] `docs/[slug].astro` from `ui/Docs`: sidebar with groups, breadcrumb, "On this page" from
      the headings, previous/next, "Edit this page on GitHub". Views `Doc.astro` and
      `DocsIndex.astro` (`/docs/` lists every page by group with its description), frame
      `layouts/DocsLayout.astro`, sidebar `components/docs/DocsNav.astro`. "On this page" marks
      the section being read (`docs/toc.ts`). The sidebar is not sticky: at 900px high it is
      taller than the screen
- [x] Tablet and phone: the sidebar as a "Docs menu" (`sf-menu`) at the top naming the current
      page; "On this page" hidden; wide tables scroll inside their box (tables of four columns or
      more keep a 720px minimum width there rather than squeeze)
- [x] Docs styles: tables (`sf-table`), callouts (`sf-callout`), code (`sf-code`), inline code
      (`styles/docs.css`; Markdown rules reach only the page's own blocks, never the songs drawn
      inside it)
- [x] A Markdown way to render a live song in a page (a `songsheet` fence rendered by `SongDemo`).
      Astro 7 renders Markdown with Sätteri, not remark/rehype: `src/docs/markdown.ts` is a
      Sätteri hast plugin (registered in `astro.config.mjs`, so it imports only pure code) that
      turns a `songsheet` fence into "You write" beside "Songfolio draws", the same `.sf-demo`
      markup `SongDemo` makes, mounted by the shared `demo/hydrate.ts`. Words after `songsheet`
      are note properties (`time=3/4 instrument="baritone ukulele"`), plus `focus=…` and `stack`;
      a source line over 28 characters stacks by itself. Other fences get `sf-code` (no syntax
      highlighter), tables `sf-table`, and `> [!NOTE]` / `> [!WARNING]` become callouts. Code
      colouring moved to `demo/highlight.ts` (parser only)
- [x] Getting started: Installing, Your first song
- [x] Writing a song: Chords and lyrics, Sections, Strumming patterns, Chord diagrams and shapes,
      Tablature, ASCII tab, Errors
- [x] Reference: Song properties, Instruments, Settings
- [x] Library and playing: Song library, Importing a song, ChordPro, Transposing, Playing a song,
      Printing a song. Every README section has a home: Editing help is in "Your first song";
      Privacy, Limits, Feedback and Credits are in "Installing". Development and Releasing stay in
      the README only (for contributors, not users)
- [x] The Portuguese version of every page above, reviewed by a native speaker; glossary updated.
      Translated and glossary updated (2026-12-17); reviewed by a native speaker 2026-12-17
- [x] "Edit this page on GitHub" points to the file in the page's own language
- [x] **Decide:** search (Pagefind at build time, no network, one index per language) or none at
      first. 2026-12-17: Pagefind. `npm run build` runs `pagefind --site dist` after Astro; only
      the docs articles are indexed (`data-pagefind-body`, demos and page furniture
      `data-pagefind-ignore`), one index per `<html lang>`. The field (`DocsSearch.astro`) uses
      Pagefind's JS API with the site's own result list, loads the index on first focus, and is
      hidden without JavaScript; under `astro dev` there is no index, and it says so. Results
      link to the page in the reader's language
- [x] **Decide:** README stays the full reference too, or shrinks to a summary that links to the
      docs (the store page shows the README). 2026-12-17: the README stays the full reference;
      revisit after the site is live (S8). A change to a feature updates both
- [x] Link check: `scripts/check-links.mjs` runs at the end of `npm run build` (and alone as
      `npm run links`): every internal link and `#anchor` in `dist/` must exist. Routes of later
      phases (`/playground/`, `/releases/`, `/install/`) are listed in its `PENDING` until built:
      remove each in its phase

## Phase S5: playground

**Exit:** `/playground` matches `ui/Playground` and its phone and tablet boards: edit the block and
see it render, switch examples
and instrument, transpose, see slot-count errors, copy the block; nothing leaves the browser.

- [x] `Playground.ts` island: textarea (labelled), debounced re-render with the real parser and
      renderers. `views/Playground.astro` and `playground/island.ts` (300 ms after typing pauses).
      The note's text (properties and one block) is the only state; each change draws a new
      `SongBlock` and unloads the old one (alphaTab with it). The box keeps its height until the
      new song's tabs are drawn, so the view does not jump. A line of three or more backticks
      typed into the block lengthens the fence instead of closing it early
- [x] Examples: Amazing Grace and Oh! Susanna (public domain), from `dev-vault/Songs`.
      `playground/examples.ts` keeps only `title`, `artist` (a wikilink made plain), `key`,
      `instrument` and `time`, written with the plugin's `setProperty`; Oh! Susanna starts on
      ukulele, as in the mockup
- [x] Instrument select and transpose −/+ using the plugin's transpose code (`src/commands/transpose`
      logic, without its Obsidian wiring). `playground/note.ts`: `transposeSong` and
      `setProperty`, line-based, so no YAML library reaches the browser. **And** the song's own
      buttons work: `demo/mount.ts` takes an `EditableNote`, and its stand-in vault
      (`getFileByPath`, `process`) and `getSectionInfo` let the plugin's transpose buttons and
      shape chooser write to the playground's block, with the plugin's own notices. Note that
      transposing keeps chord columns, so up then down can respace a chord line (as in Obsidian)
- [x] Block errors shown as the plugin lists them, in an `sf-callout` with `role="status"`: the
      plugin's own `.songfolio-errors` list, moved into the callout after each draw
- [x] "Copy block" copies the full `songsheet` block with front matter; the label reads
      "Copied" (or "Could not copy") for 2 s
- [x] **Decide:** keep the text in the URL hash so a playground can be shared, or not (if so, the
      language selector and the first-visit redirect keep the hash). 2026-12-17: yes. Nothing for
      the first example as it is, `#example=<id>` for another, else `#note=<base64url of the
      note>` (`history.replaceState`, so no history entries). The head script's redirect already
      kept the hash; the language selector now takes it along on pages marked `data-keep-hash`
- [x] Phone: the Edit / Preview switch; the toolbar stacks; long song lines scroll inside the
      preview. The preview is a `.markdown-preview-view` box (at most 85vh, 80vh on phones), so
      the plugin's autoscroll button scrolls it. The textarea is 16px, so iOS does not zoom
- [x] `/pt/playground`: toolbar, labels and messages in Portuguese; example songs and the plugin's
      block errors in English. Glossary updated; reviewed by a native speaker 2026-12-17
- [x] No network requests from the page (check the browser's network panel). Scripted with
      Puppeteer against `astro preview` (2026-12-17), 40 checks passing: drawing, toolbar and
      in-block transpose, examples, instrument, a slot-count error, the fence, the shape chooser,
      copy, reload and language switch keeping the note, no request outside the site, no console
      errors, the phone switch, no sideways scroll at 320 and 360px in both languages, and
      without JavaScript (block shown, controls hidden, a note in the preview). Screenshots at
      390, 834 and 1440px, light and dark, EN and PT; at 834px the panes stack, as the mockup's
      layout does. `/playground/` left the link checker's `PENDING`

## Phase S6: release notes

**Exit:** `/releases` and `/releases/<tag>`, and their `/pt/` versions, list every published
release, newest first, from GitHub, and rebuild when a release is published.

- [x] `releases` script in `site/package.json` (same `gh api` call as the workflow). Added in S3
      for the "New in" card
- [x] Content collection or loader over `releases.json`: tag, date, Markdown body. The `releases`
      collection in `content.config.ts` has its own loader: `splitNotes` (`data/releases.ts`) cuts
      the opening paragraph off as the lead, takes its "Needs Obsidian 1.10 or later" sentence
      for the date line, and renders the rest with the site's Markdown processor
- [x] `/releases` from `ui/Releases`: versions sidebar, a card per release, "Latest" badge,
      "On GitHub" link; dates as "9 December 2026". `views/Releases.astro` and
      `components/ReleaseNote.astro`; the version being read is marked in the sidebar and chips
      as the page scrolls (`releases/spy.ts`), and each card's version links to its own page
- [x] Tablet and phone: the versions as a scrolling row of chips (`sf-chip`) instead of the sidebar
- [x] `/releases/<tag>`: one release per page, with "All release notes" and newer and older links
- [x] Release bodies render as Markdown in the site's style (`###` headings → `sf-eyebrow`, code).
      GitHub's notes use bold lines (`**Fixes**`) as headings; those and headings of any level
      become eyebrow `h3`s without ids (the same ones recur on one page). The lead is the
      release's title (bold, `lead` size) when the notes have sections, plain text otherwise
- [x] An empty or missing `releases.json` still builds (a short "No releases yet" state, with a
      link to the releases on GitHub; no `/releases/<tag>` pages)
- [x] `/pt/releases`: Portuguese headings, buttons and dates ("9 de dezembro de 2026"), English
      bodies with `lang="en"` on their container, under a short note saying the notes are
      published in English. Glossary updated; reviewed by a native speaker 2026-12-17
- [x] Feed link (GitHub's `releases.atom`, or a site RSS feed if decided). 2026-12-17: GitHub's
      `releases.atom`, as in the mockup; no feed of the site's own
- Checked 2026-12-17 with Puppeteer against `astro preview`: no sideways scroll at 320, 360, 390,
  834, 1024, 1025 and 1440px in light and dark, both languages, list and single pages; no
  request outside the site, no console errors; the sidebar and chips follow the scroll.
  Rebuilding when a release is published is the `release: published` trigger of `site.yml` (S8).
  `/releases/` left the link checker's `PENDING`

## Phase S7: install page, polish and checks

**Exit:** Lighthouse 95+ for accessibility, best practices and SEO on every page type in both
languages; the keyboard reaches everything with a visible focus ring; no horizontal scroll at
320px.

- [x] `/install` and `/pt/install`: from Community plugins, from a release's files (`main.js`,
      `manifest.json`, `styles.css` into `.obsidian/plugins/songfolio/`); needs Obsidian 1.10+;
      PDF export desktop only. `views/Install.astro`, copy in `i18n/pages/install.ts`; the
      Obsidian version comes from the root `manifest.json` (`minAppVersion`), the badge from the
      newest release. The nav's Install button is `aria-current="page"` there. The link checker's
      `PENDING` list is gone: every route exists. Home's "Explorar" became "Procurar", as in the
      docs (Obsidian's **Browse**; confirmed in the native-speaker review)
- [x] 404 in the site's style, in both languages: one static `404.html` (GitHub Pages serves only
      one) that shows the Portuguese text when the path starts with `/pt/` or `songfolio-lang`
      is `pt`. Built in English with the whole Portuguese page (nav, text, footer) in a
      `<template>`; an inline script at the end of the body (`Base`'s new `end` slot) swaps it in
      before the first paint and sets `lang` and the title. The nav's scripts are modules, so they
      bind to the swapped-in page. Without JavaScript it stays English. Still `noindex`
- [x] `sitemap` integration with its `i18n` option (both languages, `hreflang` alternates) and
      `robots.txt`. `@astrojs/sitemap` leaves out the 404; `pages/robots.txt.ts` builds the
      sitemap's address from `site` and `base`, so a custom domain needs no change there. Every
      page's head has `<link rel="sitemap">`
- [x] SEO check: every page has `lang`, canonical and `hreflang` links pointing at pages that
      exist; no page is reachable only through the redirect. Scripted in
      `scripts/check-links.mjs`, so every build checks it: `lang` matches the page's language,
      one canonical that is the page's own address, `en`, `pt-PT` and `x-default` alternates
      pointing at pages that exist, the page is in the sitemap, and another page links to it.
      Checked that it fails on a wrong canonical, alternate, `lang` and sitemap entry
- [x] Images: Astro `<Image>` with widths and `alt` text from the mockups. Every `<img>` has
      `alt`, `width` and `height`; Home and Features use `<Image>` with `srcset`. The Printing
      docs page's screenshot is a Markdown image: one 34 KB WebP sized for the prose column, no
      `srcset` needed. Its Portuguese `alt` now matches Home's wording
- [x] Accessibility: landmarks, one `h1` per page, `aria-current`, labels, 44px targets, contrast
      in both themes. Scripted with axe-core (WCAG 2.2 AA and best practice) over all 60 pages,
      light and dark, at 390 and 1440px: no violations, contrast included. Every page has one
      `h1`, one `main`, the nav and the footer, and `aria-current` on its nav section and
      language. Fixed on the way: song demos were `<section>`s with the same label (now labelled
      groups, not landmarks); wide code blocks and tables could not be scrolled with the keyboard
      (`scripts/scroll-boxes.ts` makes them focusable while they overflow); a release's own page
      skipped from `h1` to `h3` (its title line is the card's `h2` there). Tab through one page
      of each type, both languages and themes, 390 and 1440px: 1,902 stops, every one visible
      with a focus ring of 3:1 or more; the footer's ring was 2.1:1 in the light theme and now
      uses `code-chord`. Lighthouse accessibility, best practices and SEO are 100 on every page
      type in both languages (mobile and desktop presets); the 404 scores 60 for SEO only because
      it is `noindex` on purpose
- [x] Performance: no layout shift from fonts or images, alphaTab only where needed. Fonts:
      fallback faces sized to match (`fonts.css`, Capsize's formula against Arial, Times New Roman
      and Courier New), and Fraunces and DM Sans preloaded in `Base.astro` (every page uses both;
      DM Mono's fallback is within 0.02% in width, so it is not preloaded). The fallbacks alone
      still let headings rewrap with Lighthouse's desktop preset (Features 0.2). Controls that need
      JavaScript (playground toolbar and Edit / Preview switch, theme toggle, docs search) no
      longer ship `hidden` and appear when their module runs: the head script sets `data-script`
      on `<html>` before the first paint and `site.css` hides `[data-needs-script]` without it
      (the playground's 0.23 shift). Lighthouse layout shift, mobile and desktop presets, is now
      0.007 or less on every page type in both languages (the rest is the Tablature page's `%tab`
      demo drawing). alphaTab is fetched only by pages drawing a `%tab` (Tablature, Your first
      song, Features) and the playground when its song has one; images already had width and
      height from `<Image>`
- [x] Responsive pass on real devices: an iPhone-size phone, an Android phone, a tablet in both
      orientations (the Android tablet used for the plugin works); nothing scrolls sideways at 320px.
      Emulated so far: all 60 pages at 320, 360, 390, 834, 1024, 1025 and 1440px, nothing scrolls
      sideways (the Installing page did at 320px: long inline code now wraps). Then checked on real
      devices, with S3's open question: does Safari on iOS show its "cannot open the page" alert
      for "Install in Obsidian" and "Open in Obsidian" when Obsidian is not installed. Confirmed on
      real devices by the user (2026-12-17)
- [x] Touch: every target 44px or more; the playground's textarea does not zoom the page on focus
      on iOS (16px or more). At 1024px and below, and on any coarse pointer: buttons, chips, the
      language option, the Edit / Preview switch, the skip link, footer links, release version
      links and the plugin's icon buttons in demos are 44px; short nav links ("Docs") get a 44px
      tap area from a centred `::before` without widening, so the English links still fit one
      row at 320px. Text links inside sentences are exempt (WCAG 2.5.8). The textarea is 16px
- [x] Copy pass: sentence case, British spelling, the "not affiliated with Obsidian" line in the
      footer. Scanned the built text: headings, buttons, chips and titles are sentence case; no
      American spellings ("dialog" is kept, as Obsidian names its dialogs); the line is in every
      page's footer
- [x] Portuguese copy pass: European Portuguese throughout (no Brazilian forms such as "você
      pode", "arquivo", "tela"), glossary terms used consistently, the footer's "not affiliated"
      line translated. Scanned the built Portuguese text (English release notes left out) for
      Brazilian words and the progressive gerund: none. Home said "Explorar" and the docs
      "Procurar" for Obsidian's **Browse**; both say "Procurar" now, and the glossary lists it and
      "Verificar atualizações". The native-speaker review of every page followed (2026-12-17),
      ticked under S3 and S4
- [x] Theme toggle and language selector: keyboard, focus ring, `aria-pressed` and
      `aria-current` announced by a screen reader (VoiceOver), and both work on the Android tablet.
      Keyboard checked in headless Chrome at 390 and 1440px: Tab reaches both with a ring; Enter
      and Space flip the toggle's `aria-pressed` (label fixed) and save the theme; Enter on the
      other language opens the same page there, saves it, and marks it `aria-current`. VoiceOver
      and the Android tablet confirmed by the user (2026-12-17)

## Phase S8: deploy

**Exit:** the site is live at https://nastase.github.io/songfolio, deploys when a release is
published (pushes to `main` only build it), and the README links to it.

**Status (2026-12-17):** live at https://nastase.github.io/songfolio/, and deploys on release
(checked with 1.3.1). Open: the custom domain (needs a registered domain).

- [x] `.github/workflows/site.yml` as planned above (check action versions). Versions as of
      2026-12-17: checkout v7, setup-node v7, configure-pages v6, upload-pages-artifact v5,
      deploy-pages v5 (their major releases move to Node 24; upload-pages-artifact leaves out
      dot-files by default, and `dist/` has none). Changed from the plan: `ASTRO_TELEMETRY_DISABLED`
      set; the paths are `src/**` (the site also imports `src/commands` and `src/chordpro`),
      `manifest.json`, `package.json` and `package-lock.json` besides the planned ones; pull
      requests touching those paths get a build (with the link and SEO checks) and no deploy;
      the `pages: write` and `id-token: write` permissions and the `pages` concurrency group
      are on the deploy job only. Its steps ran in a clean clone (Node 25): releases fetched,
      59 pages built, checks passed. **Release events:** the `github-pages` environment only
      deploys from `main` (its branch policy), and a `release` run is on the tag, whose tree may
      be older than `main`'s site; so on `release: published` a small job runs
      `gh workflow run site.yml --ref main` (the workflow's own token may start
      `workflow_dispatch` runs), and that run fetches the new notes and deploys `main`
- [x] Repo Settings › Pages › Source: GitHub Actions. Set by the user on 2026-12-17; the API
      reports `build_type: workflow` and https://nastase.github.io/songfolio/
- [x] First deploy from `main` with `workflow_dispatch`; check every page and asset under
      `/songfolio/` and `/songfolio/pt/`. Live 2026-12-17: the merge of #18 deployed by itself
      (the push touched the workflow), so no `workflow_dispatch` was needed. All 146 files of
      the Pages artifact are served byte for byte; unknown paths get the 404 page in both
      languages; 58 pages load with no console errors or failed requests; tablature draws,
      search finds results in both languages, the playground renders and transposes; Lighthouse
      on the live home (both languages) and tablature pages: 100 in all four categories.
      Found on the way: the npm that comes with Node 24 on GitHub is stricter than npm 11.6
      and fails `npm ci` when `site/package-lock.json` lacks an entry the older npm accepts
      missing (`@types/node`, on `main` before #17); #17's lockfile already had it. If CI's `npm ci` fails
      with "Missing: … from lock file", run `npm install --prefix site` and commit the lock
- [x] Publish a release (the next one after 1.3.0) and check the notes page rebuilds by itself,
      in both languages (2026-12-17, 1.3.1: publishing ran the `release` job, which started a
      `workflow_dispatch` run on `main` that built and deployed. Live, both languages: the
      releases list and `/releases/1.3.1/` show the new notes, and the settings and ChordPro docs
      pages show the ChordPro export folder, merged in #19 and held back until the release)
- [x] README: link to the site at the top; `manifest.json` keeps `authorUrl` as it is unless decided.
      A "Website" line under the opening paragraph; `authorUrl` unchanged
- [x] `THIRD_PARTY_NOTICES.md`: note the site's fonts if they are committed to the repo. A
      separate "The website" section: Fraunces, DM Sans and DM Mono (SIL OFL 1.1), and Pagefind
      (MIT), whose search code is published with the site. The plugin's notices in `main.js`
      come from `@license` comments, not from this file, so the bundle is unchanged
- [x] Bundle check one last time, and confirm `release.yml` never builds the site. `main.js`
      and `styles.css` identical to `main` (2026-12-17). `release.yml` and `lint.yml` run only
      the root install, build, tests and lint; the root `tsconfig.json` covers `src/` and
      `test/`, and the root ESLint config ignores `site/`
- [ ] Custom domain, once registered (not yet as of 2026-12-16): DNS records for GitHub Pages,
      `site/public/CNAME`, Settings › Pages › Custom domain and "Enforce HTTPS"; in
      `astro.config.mjs` set `site` to the domain and `base` to `/`; check no link still contains
      `/songfolio/`; GitHub redirects the old `nastase.github.io/songfolio` address by itself
- [x] Deploy only on release (2026-12-17): merging a feature with its docs (#19, the ChordPro
      export folder) would have put them on the site while the store still had 1.3.0, and the
      playground runs `main`'s code. `site.yml` now builds on pushes to `main` and pull requests
      (checks only) and deploys only `workflow_dispatch` runs: the one the release job starts
      when a release is published, or one run by hand. The exit above was "deploys on pushes
      to `main` that touch its sources and when a release is published"; the release check
      above now also confirms the deploy

---

## Open notes

- **The site follows releases:** it deploys when a release is published, so the docs and the
  playground match the plugin in the store. A feature's docs go in its own PR, with the code,
  and appear on the site with its release. To fix the site between releases, run **Deploy site**
  by hand (Actions › Deploy site › Run workflow, on `main`), but only while `main` holds no docs
  for unreleased features: it deploys `main` as it is.

- **Node for the site:** Astro 7 needs Node 22.23.4 or later. The nvm default here was 22.18.0,
  so S1 was built with Homebrew's Node 25 (`PATH=/opt/homebrew/bin:$PATH`); `nvm install 22`
  or 24 also works. The plugin itself is unaffected.
- **Astro telemetry:** Astro sends anonymous usage data from developer machines unless
  `npx astro telemetry disable` is run once per machine. Set `ASTRO_TELEMETRY_DISABLED: 1` in
  `site.yml` (S8).
- **Portuguese copy:** reviewed by a native speaker on 2026-12-17, every page and the S1
  strings (nav, footer, Home hero, 404, skip link) included. The imperative or impersonal form
  of address stays (see **Languages (i18n)**). New Portuguese copy needs the same review before
  its phase closes.

- **ChordPro shipped in 1.3.0** (released 2026-12-16), so the Features page and the "New in"
  card can show it as available.
- **Screenshots** on the site and in the README were taken with Obsidian's violet accent; see S0.
  They show Obsidian's interface in English, and the Portuguese pages reuse them as they are
  (with Portuguese `alt` text) unless a later decision adds Portuguese screenshots.
- **The "New in" card on the Portuguese Home** takes its title and bullets from the newest GitHub
  release, so they stay in English (marked `lang="en"`, as in `ui/HomePt`) under a Portuguese
  eyebrow and link. If that reads badly, the alternative is a short hand-written summary per
  language in the site's content, updated with each release.
- **Plugin i18n is out of scope.** If the plugin is ever translated, the demos on `/pt/` should
  switch to its Portuguese strings, and this file's "plugin text stays English" decision goes.
- **Mockups are the reference, not the code.** The canvas HTML uses inline styles for speed; the
  real site should use the design system's classes and tokens, not copy those inline styles.
  Page-level layout classes in the mockups (`home-hero`, `rel-layout`, `docs-layout`, `pg-panes`…)
  show which media-query changes each page needs.
- **alphaTab scrolls the page on the site** (found in S3). alphaTab's scroll handler calls
  `scrollTo` on its `player.scrollElement` (default `html,body`) even with the player
  disabled, so a `%tab` inside the scrolling autoscroll demo pulled the whole page down. In
  Obsidian the body never scrolls, so nothing shows there. The autoscroll demo uses Scarborough
  Fair, which has no `%tab`. Fixed in the plugin (`settings.player.scrollMode =
  ScrollMode.Off` in `src/render/tab`, its own `fix(tab)` commit); it changes `main.js`, so it
  reaches Obsidian users with the next plugin release. The playground (S5) can show a `%tab` in
  a scrolling pane.
- **Docs links from Home and Features** point at the S4 slugs, which exist since S4; the link
  check keeps them working. `/playground/`, `/releases/` and `/install/` 404 until S5, S6 and S7.
- **Astro caches rendered Markdown** in `site/node_modules/.astro/data-store.json`, keyed on the
  page's content, not on `src/docs/markdown.ts`. After changing that plugin (or code it imports),
  delete the file before building, or the docs keep the old markup (found in S7). CI builds from
  a clean checkout, so the published site is not affected.
- **Docs and the plugin move together:** a change to a feature updates `README.md`, the English
  docs page, and the Portuguese page (or leaves it for translation: `translatedFrom` shows it is
  older). Docs examples are live, so a syntax change shows up on the page at once.
- **Design system changes** go in the design system artifact first, then are copied to
  `site/src/styles/`, so the two do not drift.
