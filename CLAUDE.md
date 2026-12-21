# Songfolio

Obsidian plugin that renders a full song for guitar, ukulele, baritone ukulele or cavaquinho
(chords over lyrics, sections, strumming patterns, alphaTab tablature, ASCII tab, header with
chord diagrams) from one `songsheet` code block, with PDF export on desktop and ChordPro import
and export.

The spec is `docs/SPEC.md`: syntax, properties, requirements
R1–R17, architecture, risks and the phased plan. Read the relevant section before starting
a phase. Work one phase per session, starting from that phase's exit criteria.
General Obsidian plugin guidelines (manifest, releases, store policies, UX copy) are in
`AGENTS.md`.

## Commands

- `npm run dev`: watch build straight into `dev-vault/.obsidian/plugins/songfolio`
  (Hot Reload picks it up; run `npm run setup:vault` once after cloning).
- `npm run build`: `tsc` check + production `main.js` at the repo root.
- `npm run build:vault`: production build into the dev vault, for checks on the Android tablet
  (the dev build's inline source maps make `main.js` much larger).
- `npm test` / `npm run test:watch`: Vitest, tests in `test/`, fixtures in `test/fixtures/`.
- `npm run lint`, `npm run typecheck`.
- `scripts/export-pdf.sh <note> <out dir> [page size …]`: runs Obsidian's "Export to PDF" on a
  dev-vault note (Obsidian open on `dev-vault`), checks the export window and writes the pages as
  PNGs. Run it after print changes and after Obsidian updates.

Run `npm run typecheck && npm test && npm run lint` before calling a change done.

Website (`site/`, Astro; needs Node 22.23.4 or later, CI uses 24):

- `npm ci --prefix site` once, then `npm run dev --prefix site` (http://localhost:4321/songfolio/).
- `npm run build --prefix site`: `astro check` + static build into `site/dist`.
- `npm run releases --prefix site`: fetch release notes with `gh` for local builds.
- `npm run fonts --prefix site`: copy the self-hosted fonts from Fontsource into `site/src/fonts`.
- `npm run social --prefix site`: redraw the social images (`site/public/og/*.png`) in headless
  Chrome after changing Home's heading or the look.

The website's plan and checklist are in `docs/SITE-HANDOFF.md`; read it before site work.

## Architecture

One parser feeds every renderer, on screen and in the PDF.

- `src/parser/`: the only code that understands the block syntax; produces the song model.
- `src/model/`: song model types.
- `src/render/{header,lyrics,strum,tab,ascii,scroll}`: renderers that read the model, and
  autoscroll.
- `src/play/metronome/`: the metronome, count-in and practice speed; timing is pure.
- `src/chordpro/`: ChordPro reading (and, later, writing); pure, no `obsidian`.
- `src/commands/{import,chordpro,transpose,template,scroll,metronome}`: commands (importer,
  ChordPro import, transpose, template/base, autoscroll, metronome).
- `src/editor/`: editor helpers that are not editor extensions (autocomplete).
- `src/print/`: PDF / print styling and export.
- `src/main.ts`: lifecycle only (register code block processor, commands, settings).
- `site/`: the website. It may import from `src/`; `src/` never imports from `site/` (ESLint),
  and nothing in `site/` changes `main.js` or `styles.css`.

## Rules

- `src/parser`, `src/model` and `src/chordpro` must not import `obsidian` (enforced by ESLint)
  so they stay unit-testable in Node.
- Must run on Android: no Node or Electron APIs outside the desktop-only PDF code; guard
  those with `Platform.isDesktop`. Keep `isDesktopOnly: false`.
- alphaTab is loaded lazily, only when a song contains `%tab`.
- Rendering uses the code block processor only; no CodeMirror editor extension.
- Use Obsidian CSS variables so blocks follow the theme; print uses its own light style.
- Store-ready from day one: sentence-case UI text, stable command IDs, no network calls.
- Bundled third-party code and data keep their licence notice in `THIRD_PARTY_NOTICES.md`.
- Tabs for indentation, single quotes (see `.editorconfig`).

## Commits

Every commit message follows [Conventional Commits](https://www.conventionalcommits.org/):

```
<type>(<optional scope>): <short imperative summary>

<optional body: what and why>

<optional footer: BREAKING CHANGE: ..., refs>
```

- Types: `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`,
  `chore`, `revert`.
- Scopes follow the source layout: `parser`, `model`, `header`, `lyrics`, `strum`, `tab`,
  `ascii`, `scroll`, `metronome`, `import`, `chordpro`, `transpose`, `template`, `editor`, `print`,
  `settings`, `vault`, `deps`, and `site` for the website.
  Spikes use `spike`, e.g. `feat(spike): render one %tab block with alphaTab`.
- Summary in lowercase, imperative, no trailing period, about 72 characters max.
- Breaking changes (for example to block syntax or property names) use `!` after the
  type/scope and a `BREAKING CHANGE:` footer.
- One logical change per commit.

## Dev vault

`dev-vault/` holds public-domain test songs in `Songs/`; each note says which features it
exercises (one has a deliberate wrong slot count for R7, "Syntax errors" shows block errors).
Built plugins and workspace state are gitignored. `dev-vault/Private/` is gitignored too: it
holds the user's own copyrighted songs for the Phase 1 exit check, never commit
them or copy their lyrics into fixtures.

## Status

Progress is tracked in `docs/HANDOFF.md`: one checkbox per task, phase by phase. Read it at the
start of each session and tick tasks as they are done.

Ideas that are not planned yet are in `docs/IDEAS.md`, which is gitignored and private: never commit
it or copy its contents into public files, issues or PRs. It may be missing in a fresh clone. When an
idea is ready, it moves to the spec and `docs/HANDOFF.md`.
