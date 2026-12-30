# Songfolio handoff

Checklist for building Songfolio, following `docs/SPEC.md` (the spec).
Same phases and order as the spec. Tick a box when the task is done and committed.

**Legend**

- `- [ ]` task from the spec · `- [ ] ➕` addition to the spec found while reviewing it
- **Decide:** a choice the spec leaves open; record the answer next to the task when made
- `(R7)` requirement ID from the spec

## How to work a phase

Applies to every phase; not repeated below.

1. Read the phase's section of the spec and this checklist, starting from the exit criteria.
2. One phase per session. Settle the phase's **Decide** tasks first.
3. Before calling a task done: `npm run typecheck && npm test && npm run lint`.
4. ➕ Check the result in the dev vault on desktop **and** on the Android tablet (synced vault),
   in reading view and live preview, light and dark theme.
5. ➕ Update or add dev-vault songs so each new feature is exercised by at least one song.
6. Conventional Commits, one logical change per commit (see CLAUDE.md).
7. Tick the boxes here in the same commit as the work.

## Roadmap and gates

| Stage          | Phases | Gate at the end                                   |
| -------------- | ------ | ------------------------------------------------- |
| Prove it       | 0      | Spikes pass                                       |
| Core v1        | 1–5    | First binder pages                                |
| Complete       | 6–7    | v1 stable in use                                  |
| Publish        | 8      | Optional                                          |
| ➕ Instruments | 9–13   | `1.2.0` released                                  |
| ➕ ChordPro    | 14–16  | `1.3.0` released                                  |
| ➕ Play mode   | 17–21  | 2 weeks playing on the tablet, `1.4.0` released   |

---

## Phase 0: setup and spikes

**Exit:** alphaTab renders on both devices, and the PDF route is chosen.

### Setup

- [x] Repo created from Obsidian's sample plugin template (TypeScript, esbuild)
- [x] Dev vault with 5 public-domain songs in `dev-vault/Songs/`, each listing what it exercises
- [x] Hot reload (`npm run setup:vault`, `npm run dev` builds into the dev vault)
- [x] Vitest with fixtures in `test/fixtures/`
- [x] ESLint boundary: `src/parser` and `src/model` cannot import `obsidian`
- [x] `isDesktopOnly: false`, block name setting (`songsheet` by default)

### Spike S1: alphaTab on desktop and Android

Risks covered: alphaTab inside Obsidian (workers, music font loading, large bundle) and speed on
the Android tablet.

- [x] ➕ Work on a throwaway branch `spike/s1-alphatab`; spike code is not merged
- [x] Study how the Tab Flow plugin loads alphaTab: fonts, assets, workers (it downloads assets
      from GitHub, so not reusable; font inlined instead)
- [x] ➕ Check the licences of alphaTab and its music font for store publishing (spec: before
      Phase 4; done here because it can stop the plan)
- [x] Add `@coderline/alphatab` and render one `%tab` block on desktop (Wayfaring Stranger)
- [x] Disable the player and workers
- [x] Tab-only staff with rhythm (TabRhythmMode)
- [x] ➕ Bundle the music font and any assets inside the plugin's release files: the store
      installs only `main.js`, `manifest.json` and `styles.css`, and network calls are not allowed
- [x] Load alphaTab only when a song contains `%tab`
  - [x] ➕ Confirm how this works in a single CommonJS `main.js` (deferred initialisation vs a
        separate chunk) and measure plugin startup on a note without tab
- [x] ➕ Measure the size `main.js` gains from alphaTab
- [x] Confirm alphaTex's chord beat effect can show chord names above tab bars
- [x] ➕ Check tab colours in dark theme (follow the theme or can be set from CSS variables)
- [x] ➕ Set up syncing of `dev-vault/` to the Android tablet, including
      `.obsidian/plugins/songfolio` (the community plugins folder must be synced)
- [ ] ➕ Set up remote debugging of the tablet (Chrome `chrome://inspect`) to read console timing
      (skipped: not needed, the timing is shown in the block)
- [x] Render the `%tab` block on the Android tablet
- [x] Time a song with 4 tab blocks on the tablet; target under 1 second (median 28–63 ms)
  - [x] ➕ Define the measurement: from processor call to the last render-finished event, logged
        to the console, median of 5 note opens (shown in the block instead of the console)
- [x] Try rendering tabs only when scrolled into view, and measure the difference
- [x] ➕ Write findings and the go/no-go in `docs/spikes/s1-alphatab.md`

### Spike S2: native PDF export of a song with tab

Risks covered: Obsidian's "Export to PDF" capturing the page before tabs finish or at the wrong
width; page breaks splitting a tab or strum block.

- [x] ➕ Work on a throwaway branch `spike/s2-pdf` (on top of the S1 branch)
- [x] Export a test song with tab using Obsidian's native "Export to PDF"
- [x] Check tabs are complete (not blank), at the right width, and not cut (as-is: blank and cut;
      fixed by returning a promise from the handler and a fixed print width)
- [x] ➕ Check S1's render-when-visible does not leave off-screen tabs blank in the PDF (it does:
      bypass it while printing)
- [x] Try print CSS that avoids page breaks inside blocks (alphaTab rows put back in normal flow)
- [x] ➕ Check what native export allows: page size, margins, whether properties are printed
      (properties are never printed)
- [x] If native export fails: prototype the plugin's own export (not needed: native export
      works with plugin-side fixes)
- [x] ➕ Write findings and the chosen PDF route in `docs/spikes/s2-pdf.md`

### Phase 0 exit

- [x] alphaTab renders on desktop and on the Android tablet (S1: go)
- [x] PDF route chosen: Obsidian's native "Export to PDF" with print-aware rendering (S2)
- [x] **Gate: spikes pass** (S1 go, S2 native export)

---

## Phase 1: parser and lyrics

**Exit:** your existing songs render the same in a `songsheet` block.

- [x] **Decide:** inline shapes such as `C[x32010]`, which the spec does not support. Ignore
      silently, keep as text, or show an error? (Show the chord name and drop the shape silently:
      `C[x32010]` renders as `C`.)
- [x] **Decide:** behaviour for unknown `%` directives and for an unclosed `%tab` / `%ascii`
      (Both are errors on the block with the line number; the rest still renders. An unknown
      directive line is hidden; an unclosed block runs to the end of the song.)
- [x] ➕ **Decide:** `[Name] text` (e.g. `[Intro] (Piano Riff)`, used in real songs): a section
      titled Name with the text as a muted note, when Name is not a chord (rather than a chord
      line).
- [x] ➕ **Decide:** raw ASCII tab lines without `%ascii` (`e|--3--|`, used in real songs):
      consecutive lines become one monospace box that scrolls instead of wrapping.
- [x] ➕ **Decide:** lyrics font: a "Lyrics font" setting, monospace by default (chords line up
      with the lyrics), or the theme text font. Error line numbers count from the first line inside the block.
- [x] Gather your existing songs for the exit check (7 songs from the personal vault,
      copied into `dev-vault/Private/`, which is gitignored: the lyrics are copyrighted; committed
      fixtures only copy their syntax)
- [x] ➕ A third-party notices file for bundled code and data
- [x] Song model in `src/model`: sections, chord lines, lyric lines, directives, errors with line
      numbers, metadata from properties
- [x] Parser: `[Name]` on its own line starts a section
- [x] ➕ Parser: lines before the first section header
- [x] Parser: chord lines over lyric lines, auto-detected
- [x] Parser: `%c` forces a chord line, `%t` forces a lyric line
- [x] Parser: collect `%pattern`, `%strum`, `%shape`, `%tab`…`%endtab`, `%ascii`…`%endascii` as
      structured nodes (rendered in later phases)
- [x] Unit tests against fixtures, including `plain-song.songsheet`
- [x] Chords-and-lyrics renderer
- [x] Chord and lyric alignment kept when lines wrap (R1)
- [x] ➕ Check wrapping at phone width (desktop, note narrowed to 340 px; recheck on the phone)
- [x] Section titles (R2)
- [x] Header text from properties: title (file name when empty), artist, key, capo, tuning, tempo,
      difficulty (R3; sounding key comes in Phase 3)
- [x] ➕ Re-render the header when the note's properties change (a code block processor does not
      re-run on frontmatter changes); clean up listeners when the block unloads
- [x] Errors shown on the block, with line numbers
- [x] Obsidian CSS variables so the block follows the theme
- [x] Renders in reading view and live preview (R1)
- [x] ➕ Check it works with another chord plugin enabled at the same time
- [x] Exit check: your existing songs render the same in a `songsheet` block

---

## Phase 2: strumming

**Exit:** your example song's two 8th-note patterns render correctly, plus a 16th test pattern
with accents and mutes.

- [x] **Decide:** what happens when the `time` property is not 4/4 (v1 supports only 4/4)
      (Any n/4 is supported: 2/4, 3/4, 5/4… Other values such as 6/8 give one error on the
      block, only when the song has patterns; the patterns are still drawn but their slot counts
      are not checked. No `time` means 4/4.)
- [x] **Decide:** edge cases: duplicate pattern names, `%strum` not on the line after a section
      header, a pattern defined after it is used (A duplicate name is an error on the later
      line and the first definition is kept. `%strum` may go anywhere: before the section's
      first line it shows beside the title, further down it switches the pattern at that point;
      before any header it labels the untitled opening part. A pattern may be defined after its
      use.)
- [x] ➕ **Decide:** patterns longer than a bar (a real song uses a 2-bar pattern): any whole
      number of bars is valid; counts restart each bar and each bar wraps on its own
- [x] ➕ **Decide:** pattern names: may contain spaces, cannot contain `+`, matched in any case
- [x] ➕ **Decide:** extra slot symbols: `-` means the same as `.`; `|` is an optional bar line,
      ignored like a space, an error when it is not on a bar boundary
- [x] ➕ **Decide:** pattern drawing in sections: a tag with the name by default;
      `%strum <name> +draw` also draws a compact pattern (a word starting with `+` is an option;
      unknown options are errors)
- [x] Gather your example song for the exit check (Oh! Susanna in the dev vault stands in: two
      8th patterns)
- [x] Parse `%pattern <name> <grid>: <slots>`, grid `8` or `16`
- [x] Slots in groups of 4; spaces ignored
- [x] Slot symbols: `d` down, `u` up, `x` muted (direction from slot position), `.` no stroke,
      `D` `U` `X` accented
- [x] ➕ Pattern names with spaces, any case; `-` and `|` in slots
- [x] Check slot count against grid and time signature (R7)
  - [x] ➕ Read the `time` property; any n/4, a whole number of bars
  - [x] ➕ Errors from properties shown without a line number
- [x] `%strum <name>` after a section header applies the pattern until the next section
  - [x] ➕ A later `%strum` in a section switches the pattern at that point
  - [x] ➕ A `%strum` before the first header keeps the untitled opening part
  - [x] ➕ `+draw` option
- [x] Unknown pattern name shown as an error on the block (R7)
- [x] Wrong slot count shown as an error on the block (R7)
- [x] Parser unit tests for every rule above
- [x] SVG renderer: beat counts (1 e & a), stroke arrows, accents, muted strokes, rests (R6)
- [x] ➕ Beat counts for the 8th grid (1 & 2 &)
- [x] ➕ SVG colours from the theme (current colour / CSS variables); readable at phone width
- [x] ➕ An `aria-label` describing each pattern
- [x] Every named pattern drawn in the song header (R5)
- [x] Pattern name beside each section title (R2)
- [x] ➕ Re-render the whole block when its properties change (`time` changes the errors)
- [x] ➕ Swing Low, Sweet Chariot shows the deliberate slot-count error
- [x] ➕ Dev-vault songs for the extras (2-bar pattern, switch, `+draw`, 3/4, 6/8, errors)
- [x] Exit check: your example's two 8th patterns plus the 16th test pattern (When the Saints)
      (checked on desktop and on the Android tablet)

---

## Phase 3: chord diagrams

**Exit:** every chord in 5 test songs shows a diagram or a clear placeholder.

### Decisions

- [x] **Decide:** chord diagrams when `tuning` is not standard (e.g. drop D in Red River Valley)
      (A tuning that moves every string by the same amount, such as Eb or D standard, uses the
      library shapes unchanged. Other tunings move each library shape string by string: drop D
      adds 2 frets on the low string. Moved shapes lose their finger numbers; shapes that become
      unplayable (a fret below 0, or a span over 4 frets) are skipped, and a chord with none left
      shows the placeholder. `%shape` lines are always drawn as written.)
- [x] **Decide:** sharps or flats for the sounding key (fewest accidentals, as key signatures
      do: Db, Eb, F#, Ab, Bb major; C#m, D#m, F#m, G#m, Bbm minor. Ties go to sharps: F#, D#m.)
- [x] **Decide:** how `%shape` writes frets 10 and above (always one number per string,
      separated by spaces: `%shape C 8 10 10 9 8 8`; the picker writes this form. The compact form
      `%shape C x32010` is still read when it has exactly 6 characters, as in the spec example.)
- [x] ➕ **Decide:** diagram drawing (own SVG, like the strum renderer, instead of Vexchords or its
      fork `@chordbook/charts`; either adds about 96 KB of svg.js to a 54 KB `main.js` for a simple
      drawing.)
- [x] ➕ **Decide:** chord data (chords-db with corrected guitar data; only the guitar data is
      bundled. Now chords-db by Tabsy: see "Own chord code" below.)
- [x] ➕ **Decide:** picking a fingering (tap a header diagram: a dialog shows every fingering of
      that chord, the current one marked; tapping one saves it. Picking the library's first
      fingering removes the chord's `%shape` line.)
- [x] ➕ **Decide:** sounding key (written key + capo + a tuning that moves every string by the
      same amount; drop D does not move it. Shown only when it differs from `key`. A `key` that
      cannot be read is shown as written, without a sounding key.)
- [x] ➕ **Decide:** `%shape` rules (may go anywhere in the block, like `%pattern`; matched to
      chords by the exact symbol, case-sensitive; a repeated chord is an error on the later line
      and the first is kept; a shape for a chord not in the song is ignored; 6 strings, frets
      0–24, `x` muted. Inline shapes stay dropped, as decided in Phase 1.)

### Check first

- [x] ➕ With a throwaway button inside a rendered block, on desktop and the tablet, in live
      preview: does a tap switch the block to source? Do `ctx.getSectionInfo` and a write through
      the editor work, and does Ctrl+Z undo the write? (Branch `spike/s3-picker`, not merged.
      A tap or click stays in the rendered block, in live preview, reading view and an embed.
      `getSectionInfo` gives the block's lines in all three; in an embed, the embedded note's.
      Writing through the editor is undoable in live preview but does nothing useful in reading
      view: the hidden editor changes, the file is not saved. `vault.process` works everywhere,
      without undo. So: editor when the note is open in live preview or source mode, otherwise
      `vault.process`.)

### Data and parsing

- [x] Add chords-db (fingerings), from the fork above, guitar data only (the lockfile says
      `git+ssh`, but `npm ci` fetches public GitHub repos over https: checked with SSH blocked)
- [x] ➕ Record the chords-db licence in the third-party notices
- [x] ➕ Measure what `main.js` gains (+333 KB minified, about 4 ms to compile on desktop).
      Dropping `midi` would save 43 KB and loading the data lazily would need a custom loader:
      neither is worth it next to alphaTab's 1.67 MB
- [x] Parse `%shape <chord> <frets>`: low E to high E, `x` muted, `0` open
  - [x] ➕ Separated form for any fret; compact form read when it has 6 characters
- [x] ➕ Invalid `%shape` lines (wrong string count, bad characters, fret over 24, repeated
      chord) shown as errors; the chord falls back to the library
- [x] ➕ Parse the `tuning` property (moved from Phase 4): `EADGBE`, `E A D G B E`,
      `Eb Ab Db Gb Bb Eb`; 6 notes, low to high; offset of each string from standard (nearest,
      ties down). An invalid tuning is a property error and diagrams use standard tuning
      (also read: `eadgbe`, octaves such as `E2`, and names such as Standard, Drop D, Half step
      down, Open G)
- [x] Collect every distinct chord in the song (R4): chord lines and inline chords, by symbol,
      in order of first appearance; rhythm marks and `N.C.` left out
- [x] Capo-aware sounding key in the header (R3), plus the tuning shift (see Decisions)

### Diagrams

- [x] Chords without `%shape` use the first fingering in the library
  - [x] ➕ Library lookup: tonic spellings, slash chords, other spellings of a chord (now by the
        chord's notes, see "Own chord code")
  - [x] ➕ Library shapes moved string by string for a non-standard tuning
- [x] `%shape` fingering used on screen and in the PDF
  - [x] ➕ When the frets match a library fingering, draw its finger numbers and barre;
        otherwise draw a barre where the lowest fret is held across strings
- [x] ➕ SVG diagram: strings, frets, nut or base-fret label, dots, barres, `x` and `o`, finger
      numbers; colours from CSS (theme and print); an `aria-label`; pure layout unit-tested
- [x] Clear placeholder for chords missing from the library (says to add `%shape`)
- [x] Diagram row in the header (R4), between the facts and the patterns; wraps at phone width

### Picking a fingering

- [x] Pick an alternative fingering from a diagram (R4)
  - [x] Writes or updates the chord's `%shape` line at the top of the block (a pure edit
        function in `src/parser`: replace the chord's line, or insert it after the `%pattern`
        and `%shape` lines that open the block; remove it on the default pick; repeats of the
        chord's line are removed too)
  - [x] ➕ Works with touch on Android
  - [x] ➕ Edits only the block it belongs to and leaves the rest of the note unchanged
        (`ctx.getSectionInfo`; write only if the block text still matches what was parsed)
  - [x] ➕ Ctrl+Z undoes a pick in live preview (write through the editor when the note is open
        in live preview or source mode; `vault.process` otherwise, e.g. reading view or an embed)
  - [x] ➕ Diagrams are read-only where `getSectionInfo` returns null (embeds work; a tap
        there shows a notice)
- [x] ➕ The chooser's tap affordances are hidden in print

### Dev vault and exit

- [x] ➕ A dev-vault song for diagrams: separated frets, a custom shape, a chord missing from the
      library, slash chords, Eb tuning (sounding key); `%shape` errors in "Syntax errors"
- [x] ➕ One native PDF export of a song with `%shape` (the print style itself is Phase 5)
      ("Chord diagrams": diagrams print in the light style with their `%shape` fingerings)
- [x] ➕ Exit extra: library coverage on the 7 private songs; list the chords that get a
      placeholder (81 chords across the dev-vault and private songs; only `Dmadd11` in Walk has
      none. Read from the source: the private songs still used their old `chords` block)
- [x] ➕ Exit extra: pick a fingering on desktop and on the tablet, reading view and live preview
- [x] Exit check: all 5 dev-vault songs show a diagram or placeholder for every chord (every
      dev-vault song has a diagram for every chord; the only placeholder is the deliberate C/D#
      in "Chord diagrams", now Am7/G; checked on desktop and on the Android tablet)

---

## Phase 4: tablature

**Exit:** the solo from your example, rewritten in alphaTex, renders; the tablet speed target is
met. (The private songs have no solo: the Walk intro riff stands in.)

**Status:** built and checked on desktop (reading view, live preview, light and dark theme, PDF
export). Two exit checks carried over to Phase 5, the tablet speed check and confirming the Walk
rhythm by ear (and on the tablet), with the recheck of wrapping at phone width (340 px): all
confirmed during Phase 5.

### Decisions

- [x] ➕ **Decide:** which riff is the exit check (the Walk intro, rewritten in alphaTex in the
      private Songfolio copy only: copyrighted, never committed)
- [x] **Decide:** do chords named only in `%tab` also get header diagrams? (Only in a song with
      no chord lines or inline chords: then the `{ch "Am"}` names make the diagram row, in order
      of first appearance, and `%shape` applies to them too. In a song with chord lines they are
      left out, because transposing renames the chord lines but never the tab, and the header
      would gain the old key's chords.)
- [x] ➕ **Decide:** what the plugin adds around the beats, and what a `%tab` may not contain
      (The plugin adds the track, the tab staff, the tuning and the time signature. Score, track
      and staff metadata in a `%tab` (`\title`, `\track`, `\staff`, `\tuning`…) are an error on
      that line; the line is ignored and the tab still renders. Bar metadata such as `\ts`,
      `\ks`, `\tempo`, `\section`, repeats, and `\chord`, stay allowed.)
- [x] ➕ **Decide:** time signature of a tab (the `time` property, any n/d including 6/8; an
      unreadable `time` means 4/4. Strumming keeps its own n/4 rule.)
- [x] ➕ **Decide:** alphaTab's "rendered by alphaTab" footer (hidden; alphaTab is credited in
      the README and the third-party notices)
- [x] ➕ **Decide:** where alphaTex errors show (in place of the tab, with block line numbers;
      an empty `%tab` draws nothing)
- [x] ➕ **Decide:** render tabs only when scrolled into view (yes, as S1 recommends: it also
      keeps alphaTab out of Obsidian's hidden copy of the other view)
- [x] ➕ **Decide:** the export handler returning a promise moves here from Phase 5 (the print
      mode cannot be checked without it); Phase 5 keeps the print style

### Tasks

- [x] alphaTab licence checked (spec: before Phase 4; see S1)
- [x] Gather the solo from your example and rewrite it in alphaTex (Walk intro: three bars of
      8ths grouped 3+3+2, read from the ASCII tab, added under it in the private Songfolio copy)
- [x] Move what worked in S1 into `src/render/tab` as production code
  - [x] ➕ alphaTab pinned at 1.8.4, Bravura inlined; both licences in the third-party notices
- [x] alphaTab loaded only when a song contains `%tab`
- [x] `%tab`…`%endtab` holds beats only; the plugin adds the tab-only staff (R8)
  - [x] ➕ Score, track and staff metadata inside `%tab` shown as errors and ignored
- [x] Tab staff tuning from the `tuning` property (R8)
  - [x] ➕ Map the property (low to high, no octaves) to alphaTex tuning (with octaves), from
        the Phase 3 string offsets
  - [x] ➕ Invalid tuning shown as an error on the block (done in Phase 3, which parses
        `tuning` for the chord diagrams)
- [x] ➕ Tab time signature from the `time` property
- [x] Rhythm on the tab-only staff (R8)
- [x] Chord names above tab bars with the chord beat effect, if S1 confirmed it
  - [x] ➕ Chords named in `%tab` get header diagrams when the song has no other chords
- [x] ➕ Hide alphaTab's track name, tuning label, dynamics, tempo, chord diagrams and footer
- [x] ➕ alphaTex syntax errors shown on the block instead of a blank area
- [x] Render tabs only when scrolled into view, if S1 showed it is needed (space reserved
      from the bar count and width until drawn)
- [x] ➕ The block re-renders on every relevant property change (Phase 2); check that editing a
      property does not make tabs slow, and keep tabs when only `time` or the header changed
      (tabs are drawn again only when `tuning` or `time` changes)
- [x] ➕ Print mode for tabs (S2): when the block is inside `.print`, lazy loading and
      render-when-visible off, fixed width (654 px) and scale (0.8), and a promise that resolves
      on every tab's `postRenderFinished` or `error`
  - [x] ➕ The handler returns that promise only during export, with a 10 s timeout (moved
        from Phase 5)
- [x] ➕ Stop alphaTab adding a duplicate shared `<style>` per tab (see S2 findings; also
      removes alphaTab's styles when the plugin unloads)
- [x] ➕ Tab colours follow the theme, and change with it without reopening the note
- [x] `%ascii`…`%endascii` in a styled monospace box that scrolls instead of wrapping (R9)
  - [x] ➕ Drawn by `src/render/ascii`
- [x] ➕ A production build into the dev vault for the tablet (`npm run build:vault`: 2.0 MB
      instead of the dev build's 11 MB with inline source maps)
- [x] ➕ Dev-vault songs for tabs: 4 tab blocks, chord names, drop D, 3/4, errors (Greensleeves:
      four 6/8 tabs, E7 only in a tab; Amazing Grace: 3/4 melody; Red River Valley: drop-D intro;
      Syntax errors: `\title` and a bad note)
- [x] Exit check: the solo renders (renders on desktop; rhythm confirmed by ear, and on the
      tablet, during Phase 5)
- [x] Exit check: a song with 4 tab blocks renders in under 1 second on the tablet (confirmed
      during Phase 5)
      (Greensleeves; `npm run build:vault`, then 5 opens. Desktop PDF export of 4 tabs: all
      drawn, under 1 s)

---

## Phase 5: PDF export, completing v1

**Exit:** 3 songs printed and filed in the binder look right.

**Status:** done, merged into `main` and released as `1.0.0`: the gate "First binder pages"
is passed, which closes Core v1. Checked with
`scripts/export-pdf.sh` on Obsidian 1.14.5 and again on 1.15.0: Print layout, Greensleeves and
Wayfaring Stranger on A4, A5, Letter, A4 landscape and A4 at 80 %, all tabs drawn, nothing wider
than the page; app in dark theme with a custom accent. Reading view unchanged. The tablet checks (Phase 4
carry-over) and the 3 printed and filed songs were confirmed by hand. Note for the private
Songfolio copies: they still have older text above the block (a `# Song - …` heading,
Key / Tuning / Tempo lines, a hand-drawn strum box), which the header now replaces.

### Decisions

- [x] ➕ **Decide:** print width of tabs (alphaTab draws fixed-width SVG, so the width is chosen
      before drawing). The export dialog saves its options (`pdfExportSettings`: page size,
      landscape, margins, downscale) with `vault.setConfig` before the note is rendered for
      export (read from Obsidian 1.14.5 and 1.15.0), so the plugin reads them and computes the
      text column, instead of S2's fixed 654 px, which cuts tabs on A5 or when downscaled. The
      API is undocumented: missing or unexpected values fall back to A4 with default margins.
- [x] ➕ **Decide:** print colours (colour printing: chords and accents in one fixed dark blue,
      the rest black and greys; nothing taken from the theme, whose light variant still applies
      in the export window)
- [x] ➕ **Decide:** block errors still print, so a broken song is not filed unnoticed
- [x] ➕ **Decide:** the "Include file name as title" heading is hidden by CSS in a note with a
      song (the header has the title); the README tip stays
- [x] ➕ **Decide:** title and page number on later pages of a song: a time-boxed spike with CSS
      `@page` margin boxes; kept only if it works with the default margins (it does)
- [x] ➕ **Decide:** PDF export on mobile is out of scope. Obsidian 1.15 adds it
      (`printToPdfMobile`: the note is rendered into `.print` in the main window, off screen at
      100vw, then copied as HTML and printed natively), so print mode will run there too; not
      checked in v1, and the 10 s timeout bounds the worst case
- [x] ➕ **Decide:** the v1 tag is `1.0.0` (`.npmrc` has no `v` prefix, as Obsidian requires)

### Tasks

- [x] Implement the PDF route chosen in S2: native "Export to PDF" (`docs/spikes/s2-pdf.md`)
  - [x] ➕ The handler returns a promise only during export (`el.closest('.print')`), with a
        10 s timeout so a stuck tab cannot hang the export (moved to Phase 4; rechecked: every
        export waited for its tabs, ready about 0.8 s after the export starts)
  - [x] ➕ Waits for every block, including tabs not yet scrolled into view (Phase 4: print
        mode skips render-when-visible; a 4-tab export drew every tab)
- [x] ➕ Phase 4 carry-over: its two open exit checks (tablet speed, Walk rhythm by ear), plus
      wrapping at phone width (340 px)
- [x] ➕ Bring the export driver (`scripts/spike-export-pdf.sh` and `.js` on `spike/s2-pdf`)
      into `scripts/` as a permanent check: vault guard, export settings restored afterwards,
      a check of the export window before printing (tabs drawn, nothing wider than the column),
      pages as images (`scripts/export-pdf.sh`. Baseline on 1.14.5: every tab drawn, ready in
      about 0.8 s; on A5 the 654 px tabs are cut and their rows overlap; "Melody" left alone at
      the bottom of an A4 page; chords print in the theme's accent colour)
- [x] ➕ After Obsidian updates, re-run the S2 export check (it relies on Obsidian internals):
      on 1.14.5, and again on 1.15.0 (the same 15 exports: every tab drawn, nothing wider than
      the page, same page counts. Text and the header wrap slightly earlier on 1.15, so the A5
      diagram row holds 3 chords instead of 4; nothing is cut or split)
- [x] ➕ Tab width from the export settings: page size, landscape, margins and downscale give
      the text column (pure geometry in `src/print/page.ts`, unit-tested; Obsidian's padding is
      measured in the export window. A5: 420 px, two bars per row; Letter landscape: five)
- [x] Print style: own light style, independent of the theme (R10) (checked with the app in
      dark theme and a custom accent colour: the PDF keeps its own colours)
  - [x] ➕ Under `.print .songfolio`, fixed values for the Obsidian colour variables the
        renderers use; the `--songfolio-tab-*` tokens follow (alphaTab reads them when it draws)
- [x] Header on page 1 (R10) (every export starts with it when the block opens the note; text
      above the block prints first)
  - [x] ➕ The header is never split
  - [x] ➕ The file name heading is hidden above a song (in any note with a song: Obsidian adds it
        as the only direct `h1` child of the print view; the note's own headings still print)
- [x] No strum or tab block split across pages (R10)
  - [x] ➕ alphaTab rows in normal flow in print, alphaTab's hidden footer kept hidden; a tab
        stays whole when it fits on a page and breaks only between rows when taller (measure its
        height against the page height to avoid a near-empty page) (kept whole up to 90 % of a
        page. On screen the footer was only clipped by the surface height: in print it showed,
        so it is now `display: none !important`)
  - [x] ➕ `%ascii` blocks and chord lines not split either; section titles not left alone at a
        page bottom (seen in Phase 4: a 4-tab export left "Verse" alone at the bottom of page 1)
        (`break-after: avoid` is honoured: "Melody" on A4 and "Intro" on A5 move with their tab)
- [x] ➕ Wide content fits the paper: the body and `%ascii` scroll on screen, which would cut
      them on paper; in print they overflow normally and a too-wide block is scaled to fit
      (CSS `zoom`, measured in the export window; a chord line only when one of its groups is
      wider than the page. Found on the way: Obsidian's `.markdown-rendered pre` made ASCII tab
      lines wrap in the export window, fixed. Follow-up if needed: a very wide ASCII tab gets
      small on A5; it could be split at bar lines instead)
- [x] ➕ Check tabs on A4, A5, Letter, landscape and 80 % downscale
- [x] ➕ Editing hints do not print: "Add %shape" under a placeholder diagram is hidden in print
      (the chooser's tap affordances already were, Phase 3)
- [x] ➕ The dev build copies `styles.css` into the dev vault when it changes (esbuild's watch only
      rebuilt for code, so CSS-only changes never reached the vault)
- [x] If S2 requires it: plugin's own export command (not needed, S2 chose native export)
- [x] ➕ Spike: song title and page number on later pages (see Decisions) (go: Electron prints
      CSS `@page` margin boxes. "Title · page 2 of 3" from page 2 on with the default margins;
      "minimal" and "none" leave no margin, so nothing shows there. Added during export as a
      constructed stylesheet (plugins may not add `<style>` elements), removed when the export
      unloads the block. Tried with scratch scripts, so no spike branch was needed)
- [x] ➕ README: how to export; turn off "Include file name as title" (the header has it)
- [x] ➕ Multi-page song check (a long song across 2+ pages: "Print layout" in the dev vault;
      5 pages on A4, 11 on A5, with the page footer from page 2)
- [x] Exit check: 3 songs printed and filed look right
- [x] ➕ Tag a v1 release with the existing release workflow (`1.0.0`; the workflow creates a
      draft GitHub release with `main.js`, `manifest.json` and `styles.css`, published by hand)
- [x] **Gate: first binder pages**

---

## Phase 6: library and importer

**Exit:** 5 pasted songs import needing only small fixes.

**Status:** done and merged into `main`. Commands "New song", "Create starter songs base" and
"Import song from clipboard", with the song folder, song property and template settings. The
importer reads Ultimate Guitar and Cifra Club pastes; it was built on 7 real pastes (kept out of
git) and 2 synthetic fixtures. Checked on desktop with the Obsidian CLI and the PDF export script;
the tablet checks and the exit check with new pastes were confirmed by hand (results per song
not recorded). Added on the way: "Space after lyric lines".

### Decisions

- [x] **Decide:** which folder the template command creates new song notes in (a "New song
      folder" setting, default `Songs`, created if missing; empty means Obsidian's default
      location for new notes)
- [x] ➕ **Decide:** what "song template" means (a "New song" command: a dialog asks for title
      and artist, then creates a ready note with every property and a starter block. An optional
      "Song template" setting points at a note whose **properties** are merged in: they override
      the defaults, and title, artist and imported values override them. `{{title}}`, `{{date}}`
      and `{{time}}` in its text values are filled in; Templater syntax is copied as is)
- [x] ➕ **Decide:** how `Songs.base` finds songs (Bases cannot see code blocks: a marker property,
      set in settings, default `type: guitar_song`. New and imported songs always get it)
- [x] ➕ **Decide:** status values (`to_start`, `learning`, `polishing`, `learned`; the spec's
      `backlog` becomes `to_start`, as in the personal vault. New songs get `to_start`)
- [x] ➕ **Decide:** file names (`Artist - Title.md`, or `Title.md` without an artist; characters
      Obsidian cannot use in names or links are removed; a taken name gets ` 2`, ` 3`…; `title`
      is always written)
- [x] ➕ **Decide:** property types (Obsidian guesses a type from the first value, so an empty
      `started` becomes text. When creating a song or the base, the spec's properties with no
      type yet get one through the undocumented `app.metadataTypeManager`: capo and tempo
      number, started and learned date, tags tags, the rest text. Skipped when the API is
      missing; the README says how to set them by hand)
- [x] ➕ **Decide:** starter base (views "Learning now" (learning or polishing), "To start", "By
      artist" (grouped), "Learned" (newest first); filtered on the marker property and Markdown
      files. `groupBy` needs Obsidian 1.10, so `minAppVersion` goes to `1.10.0`)
- [x] ➕ **Decide:** import flow (the command opens a dialog: a paste box filled from the
      clipboard, empty when it cannot be read, as on Android; title and artist found, editable;
      a summary that follows edits: key, capo, tuning, sections, tabs, block errors)
- [x] ➕ **Decide:** pasted ASCII tab (each tab system becomes its own `%ascii` box; a chord or
      label line touching it goes inside, so it stays over its columns. Looser detection than
      the parser's: string name optional, `E|` or `E:`)
- [x] ➕ **Decide:** fixtures (the repo is public and UG pastes are copyrighted: real pastes stay in
      the gitignored `test/fixtures/private/ug/`, tests skip without it; committed fixtures in
      `test/fixtures/ug/` are synthetic copies of their layout with public-domain lyrics)
- [x] ➕ **Decide:** "small fixes" for the exit check (per song: no lyric line or chord lost, no
      block errors, properties right or one edit away, at most 5 line edits in the block)
- [x] ➕ **Decide:** R16 (ASCII → `%tab`) stays in Phase 7; the importer's tab reader is written so
      it can be reused
- [x] ➕ **Decide:** sites (Ultimate Guitar and Cifra Club: few UG pages mix chords and tab, so 6
      of the 7 pastes are from Cifra Club. One converter; only the lines before the song differ:
      UG's "X Chords by Y" and facts line, Cifra Club's run-together title and artist and `Tom:`.
      Portuguese section names are kept as written)
- [x] ➕ **Decide:** section lines in pastes (`[Intro] Am F` becomes `[Intro]` and the chord line,
      aligned; a known label alone on a line, such as `Intro:` or `Refrão:`, becomes a section;
      parenthesised labels such as `(riff 1)` stay text)
- [x] ➕ **Decide:** exit songs (only 7 pastes were found, all used to build: the exit check uses 5
      new pastes from any site, pasted straight into the import dialog)

### Library

- [x] ➕ Settings: new song folder, song marker property, song template note (with a note path
      suggester)
- [x] Command "New song": a song note with all properties pre-filled (R12) (a dialog for title
      and artist; `Artist - Title.md` in the song folder, ` 2` on a clash; the properties are
      written by Obsidian through `processFrontMatter`)
  - [x] ➕ Custom template properties merged (checked in the dev vault: template `status`
        kept, given artist wins, `up` and `created: {{date}} {{time}}` added after the marker)
- [x] Command: create a starter `Songs.base` with views "Learning now", "By artist", "Learned"
      (R12) (plus "To start"; "Create starter songs base", in the song folder. `minAppVersion`
      1.10.0. The dev-vault songs got `type: guitar_song`, and `backlog` became `to_start`)
- [x] ➕ Starter base command does not overwrite an existing `Songs.base` (opens it with a notice)
- [x] ➕ Check the properties have the right types in Obsidian (number, date, tags) (desktop:
      `metadataTypeManager` assigns them, and the base shows capo as a number and started as a
      date, sorted by date)

### Importer

- [x] Gather 10 or more real pasted Ultimate Guitar songs as importer fixtures (7 found: 1 UG,
      6 Cifra Club, in the gitignored `test/fixtures/private/ug/`; 2 synthetic fixtures in
      `test/fixtures/ug/` copy their layouts with public-domain lyrics)
- [x] ➕ Keep 5 more pastes aside, outside the repo, not used while building, for the exit check
      (replaced: 5 new pastes at the exit, see Decisions)
- [x] Command "Import song from clipboard": Ultimate Guitar text → new song note with properties
      and a `songsheet` block (R11) (a dialog: the paste box filled from the clipboard, the title
      and artist found, a summary; checked on desktop with the synthetic Cifra Club paste: 6
      sections, 4 tab boxes, no errors, property types right)
- [x] Importer fills the properties it finds: tuning, capo, key (also title, artist, difficulty,
      tempo; English and Portuguese labels; named tunings written as notes)
- [x] Pasted ASCII tab becomes an `%ascii` block (one box per system, with up to 2 touching lines
      above and 1 below; `E |` and string lines without dashes such as `D|2x` count;
      `src/commands/import/asciiTab.ts`, for R16)
- [x] Importer tests against the fixtures (exact output on the synthetic ones; on every private
      paste: no block errors, every word kept in order, the right properties, and a snapshot kept
      in the private folder)
- [x] ➕ Check reading the clipboard on Android (confirmed by hand)
- [x] ➕ README: the commands, settings, property types, copying from UG
- [x] ➕ Dev-vault song made by the importer: "Traditional - Scarborough Fair" (the synthetic
      Cifra Club paste). `dev-vault/.obsidian/types.json` is gitignored, so a fresh vault
      exercises the type assignment
- [x] Exit check: 5 pasted songs import needing only small fixes (confirmed by hand)

### Extras

- [x] ➕ "Space after lyric lines" setting, on by default: half a line after each line with
      lyrics, so it stands apart from the next line's chords. Drawn by CSS, the source is not
      changed; a blank line in the source still adds its own space. On screen and in the PDF
      ("Print layout" still 5 pages on A4)

---

## Phase 7: transpose and editor polish

**Exit (➕ the spec has none):** the gate "v1 stable in use": transpose, autocomplete and
autoscroll used on 5 of your own songs, on desktop and the tablet, for about 2 weeks with no
blocking issue; then tag `1.1.0`.

### Decisions

- [x] **Decide:** does transpose also update the `key` property and the `%shape` lines? (Yes.
      `key` changes in the same edit as the block, so one Ctrl+Z undoes both; no `key` line, nothing
      added. `%shape`: the chord is renamed; a shape with no open strings moves by the same number
      of frets when every fret stays in 1–24; a shape with open strings, or one out of range, has
      its line removed and the library fingering is used)
- [x] ➕ **Decide:** are chord names inside `%tab` (`{ch "Am"}`) transposed? (No: transpose and
      the sharps/flats switch never edit `%tab`, `%ascii` or raw tab lines; the names describe the
      tab's notes. Transposing a song with tabs shows a notice that its tabs were not transposed)
- [x] **Decide:** how to do source-mode highlighting (R14) given the rule "no CodeMirror editor
      extension"; drop R14 if it needs one (a spike of about an hour with a legacy CodeMirror mode
      through `window.CodeMirror`, which is not an editor extension; kept only if it works on
      desktop and Android and typing stays fast, otherwise R14 is dropped with the reason)
- [x] **Decide:** the property for per-song autoscroll speed (not in the property table) (R17)
      (`duration`, text `m:ss` such as `3:45`; a number of seconds is also read. Without it, an
      "Autoscroll speed" setting in lines per minute applies, default 30)
- [x] **Decide:** which phase gets R16 (ASCII → `%tab`); the spec places it in none (Phase 7,
      decided in Phase 6; reuse the importer's ASCII tab reader)
- [x] ➕ **Decide:** chord spelling after transposing (like the new key, from the Phase 3 table:
      sharp keys sharps, flat keys flats; in C or Am the song's current majority, ties to sharps.
      Without a readable `key` the first chord stands in for it. Naturals stay natural, never E#
      or Cb)
- [x] ➕ **Decide:** the sharps/flats switch (respells every chord, the `%shape` chord names,
      frets unchanged, and `key`; the direction from the current majority; lasts until the next
      transpose)
- [x] ➕ **Decide:** chord columns in the source (each token keeps its column: a shorter chord is
      padded, a longer one takes the spaces after it; a token moves right only when not even one
      space is left, and later tokens go back to their columns. A chord line with tabs is
      rewritten with spaces)
- [x] ➕ **Decide:** what the commands edit (the block under the cursor in live preview or
      source mode, otherwise every songsheet block in the note; through the editor when the note
      is open in live preview or source mode, `vault.process` otherwise, as the fingering picker)
- [x] ➕ **Decide:** change capo (commands "Raise capo" and "Lower capo" change `capo` by 1 and
      transpose the chords the other way, so the song sounds the same; capo stays in 0–12)
- [x] ➕ **Decide:** autoscroll control (a play/pause button in the header, hidden in print, and a
      command, which the mobile toolbar can hold; stops on touch, wheel or key, at the end of the
      block and when the block unloads; a screen wake lock while scrolling, when available)
- [x] ➕ **Decide:** R16 output (a `%tab` block inserted after the `%ascii` block, which is kept;
      every beat an 8th, with a `//` comment to fill in the rhythm; bar lines and chord names above
      the tab kept)

### Transpose

Checked on desktop with the Obsidian CLI; the tablet check is part of the exit check.

- [x] Commands: transpose chords up and down in the block source (R13) ("Transpose up a
      semitone", "Transpose down a semitone"; pure edit in `src/commands/transpose/edit.ts`)
  - [x] ➕ `key` updated in the same edit; `%shape` lines renamed, moved or removed
  - [x] ➕ Chords spelled like the new key
  - [x] ➕ Works in reading view (`vault.process`) and live preview (editor, one undo step:
        block and `key` come back together)
- [x] Command: toggle sharps or flats (R13) ("Switch sharps and flats")
- [x] Tab is never transposed (R13) (notice "Tabs were not transposed")
- [x] ➕ Chords stay aligned over lyrics when chord names change length (tokens written with no
      space between them, such as `[Intro]G`, stay together)
- [x] ➕ Commands "Raise capo" and "Lower capo", keeping the sound ("Raise capo, keep the
      sound"; the capo property is added when missing. The tab keeps its frets, so the notice
      says it was not transposed)
- [x] ➕ Transpose buttons in the header, left of the play button ("−" and "+", not drawn in
      print; they edit the block they belong to, found by `getSectionInfo`, and refuse with a
      notice when the note changed since it was drawn. Checked on desktop in reading view and
      live preview, where they stay left of "Edit this block")
  - [x] ➕ Exit-check fix: in live preview, transposing (and picking a fingering) no longer moves
        the view (Obsidian's editor edits scrolled the cursor into view, and redrawing the song
        shifted the view by its height; the change now goes to CodeMirror with a scroll snapshot,
        `replaceInPlace` in `src/commands/note.ts`. Checked with and without a blank line before
        the block, with and without tabs, cursor above or below the song)

### Editor

- [x] Autocomplete for directives and pattern names (R15, Could) (Obsidian's `EditorSuggest`,
      not an editor extension; pure part in `src/editor/suggestions.ts`. Checked on desktop by
      calling the suggester through the CLI; the popup while really typing is part of the exit
      check, desktop and tablet)
  - [x] ➕ `%tab` and `%ascii` also insert their end line; `%shape` suggests the song's chords
        without a shape, with the library fingering
  - [x] ➕ Inside `%tab` / `%ascii` only the end line is suggested; `+draw` after a pattern name;
        `%c` and `%t` at the end of a line
  - [x] ➕ Exit-check fix: `%shape` matches the typed chord in any case (`f` finds `F`, `F#m`)
- [x] Syntax highlighting of chords and `%` directives in source mode, only if typing stays fast
      (R14, Could) (a mode named like the block, registered through Obsidian's legacy
      `window.CodeMirror.defineMode`; nothing happens when it is missing. Lines are read by the
      parser's `readLineKind`, so the colours match what renders. Theme colours: directives
      `keyword`, headers `builtin`, chords `variable-2`, tab `string`, marks `meta`. Checked in
      source mode on desktop; live preview with the cursor in the block and the tablet are part
      of the exit check)
  - [x] ➕ Spike: a legacy CodeMirror mode, about an hour (go, in about 20 minutes, without
        committing spike code: Obsidian 1.15 highlights a fenced block with the CodeMirror 5 mode
        named like its language; 132 modes are registered, `runMode` is not. Tokenizing the
        158-line "Print layout" takes under 1 ms. Risk: the API is undocumented, so a future
        Obsidian may drop it, and the block then shows plain, as before)
- [x] ➕ Click a song in live preview to edit it (`src/render/editOnClick.ts`: the cursor goes to
      the block's first line, as with "Edit this block", without selecting the block. Buttons,
      chord diagrams, text selection and modifier clicks keep their own behaviour; reading view,
      print and embeds are unchanged. Checked on desktop; the tablet, where a tap now opens the
      source, is part of the exit check)

### Autoscroll

- [x] Autoscroll at a speed set per song (R17, Could) (`src/render/scroll`; checked on desktop
      in reading view and live preview: Scarborough Fair, `duration: 1:30`, scrolls at 7.3 px/s
      for 7.5 expected, stops at the end of the song, on the wheel, and from the button)
  - [x] ➕ `duration` property (song properties, property type text, shown in the header and the
        PDF); "Autoscroll speed" setting for songs without it (Obsidian reads `1:30` as text)
  - [x] ➕ Play/pause button in the header (not drawn in print) and the command "Start or stop
        autoscroll" (the song on screen in the active note)
  - [x] ➕ Play button kept left of Obsidian's "Edit this block" button in live preview (both
        sat in the block's top-right corner, so the edit button could not be reached)
  - [x] ➕ Starts from the song's first section: a quick lead-in brings the body to the top of
        the screen, past the header's diagrams and patterns; a song already scrolled into
        resumes where it is (checked on desktop in reading view and live preview)
  - [x] ➕ Buttons (transpose, play) sticky at the top of the screen until the end of the song,
        so autoscroll starts from the lyrics without scrolling back up (a float in the block,
        so the title still wraps around them; live preview's `overflow: hidden` on a hovered
        block is turned into `clip`, which keeps them sticky; checked on desktop in reading view
        and live preview, hovered or not)
  - [x] ➕ Screen kept on while scrolling, checked on the tablet (desktop grants the wake lock)
        (confirmed by hand on the tablet, 2026-12-04)

### ASCII to tab

- [x] ➕ Best-effort `%ascii` → `%tab` conversion, you fill in the rhythm (R16, Could) (command
      "Convert ASCII tab to %tab", cursor in an `%ascii` block or raw tab lines; pure part in
      `src/commands/import/asciiToTex.ts`, reusing the importer's `findTabSystems`. Frets, chords
      in a column, `h` `p` `/` `\` `b` `~` `x`, bar lines, chord names above the tab; repeat marks
      such as `(2x)` and systems without 6 strings are left out, with a notice)
  - [x] ➕ Check how alphaTab draws bars whose durations do not add up (drawn without an error:
        an over-full bar gets a row of its own, so the rhythm is visibly yours to fill in. Checked
        with the "Print layout" riff, 14 notes a bar)

### Dev vault and exit

- [x] ➕ Dev-vault songs for transpose (flats, closed and open `%shape`, a tab), autoscroll
      (`duration`) and an `%ascii` to convert ("Transposing", new; "Traditional - Scarborough
      Fair" got `duration: 1:30`; its ASCII boxes and the "Print layout" riff convert)
- [x] ➕ README: transpose and capo commands, autocomplete, autoscroll (also highlighting, the
      ASCII conversion and the `duration` property)
- [x] Exit check: 5 of your songs, desktop and tablet, about 2 weeks, no blocking issue
      (confirmed by hand on 2026-12-07; the two issues found, the view moving on transpose and
      `%shape` autocomplete in lowercase, were fixed on 2026-12-04)
- [x] ➕ Tag `1.1.0` with the release workflow (published 2026-12-07, see Phase 8)
- [x] **Gate: v1 stable in use**

---

## Own chord code

**Exit (➕ the spec has none):** chord parsing, line reading and the chord library lookup are
Songfolio's own code, songs render as before, and the repo holds no code or notice of another
chord plugin.

**Status:** done on branch `refactor/chord-parser`. Checked against the previous code on the
dev-vault songs, the fixtures and the private songs: line kinds, chords and their columns, inline
chords, errors and every transposition are unchanged.

### Decisions

- [x] **Decide:** git history (kept as published: the reused code went out with its MIT notice.
      `main` is clean from here on; the unmerged `spike/s3-picker` branch, which held it, is
      deleted)
- [x] **Decide:** chord data (chords-db by Tabsy, `tabsy-gr/chords-db` commit `43f8b4a`, a fork of
      tombatossals/chords-db with corrected guitar data. A script turns it into a 54 KB module;
      fingering ids, sources, MIDI notes and capo flags are dropped. Its default fingering differs
      for a few chords: F is the small F `x x 3 2 1 1`, Cadd9 `x 3 0 0 3 0`, C/G `x x x 0 1 0`,
      Em7 `0 2 0 0 0 0`, Bm7 `x 2 4 2 3 2`, and power chords use low or open shapes)
- [x] **Decide:** the spec (converted from the PDF to `docs/SPEC.md`, diagrams in Mermaid)
- [x] ➕ **Decide:** chord roots must be uppercase, so lyric words such as `a`, `e`, `am` and `go`
      are not chords; `o` is diminished only before `7` or `M` (`Co7`), so `Do` and `Go` are not
      chords either. A strum slash after a chord (`G/`) is its own rhythm mark, and `N.C.` counts
      only as a whole word

### Tasks

- [x] Note names without tonal (`src/parser/note.ts`)
- [x] Chord symbol reader: one grammar, the chord's notes as a pitch-class set
      (`src/parser/chord.ts`)
- [x] Single-pass line scanner (`src/parser/line.ts`)
- [x] Compact guitar library and lookup by notes (`scripts/build-chord-library.mjs`,
      `src/render/header/guitarChords.ts`, `library.ts`); the thumb is drawn as `T`
- [x] ➕ Compare with the previous code on the dev-vault songs, the fixtures and the private songs;
      differences listed in the commits
- [x] Parser, transpose and diagrams on the new code; the previous code, tonal and the old data
      removed
- [x] Spec converted to Markdown; docs, notices, comments, test names and vault notes reworded
- [x] ➕ Measure: parsing the 42 song blocks 200 times went from 2.8 s to 0.57 s; `main.js` from
      2087 KB to 1774 KB
- [x] Check in Obsidian: every dev-vault and private song renders, with its diagrams and only the
      deliberate errors; placeholders only for Am7/G (deliberate), Dmadd11 and Dsus4/F# (both
      missing before too). Transpose, highlighting and autocomplete are covered by the
      before/after comparison and the tests, not clicked by hand
- [x] `scripts/export-pdf.sh` on "Chord diagrams" and Greensleeves (A4): diagrams in the light
      style, all 4 tabs drawn
- [x] Check one song on the Android tablet (`npm run build:vault`) (confirmed by hand,
      2026-12-04)
- [x] Merge into `main`; delete `refactor/chord-parser` and `spike/s3-picker`

---

## Phase 8: publish (optional)

**Exit (➕ the spec has none):** Songfolio submitted to the community directory at
community.obsidian.md, from the `1.1.0` release, with every error from its automated review fixed.

**Depends on:** the Phase 7 gate (2 weeks of use, tag `1.1.0`); the tablet checks (wake lock in
Phase 7, one song in "Own chord code", the settings tab) passed on 2026-12-04. The preparation below goes in before the tag, so
it ships in `1.1.0` and is used during the 2 weeks; only the release and the submission wait for
the gate. Submitting earlier would install the `1.0.0` release: the Phase 5 build, without the
importer or transpose, and with the chord code that "Own chord code" removed.

**How submitting works now (checked 2026-11-24):** no more PR to `obsidianmd/obsidian-releases`
(that repo only mirrors the list now). At community.obsidian.md: sign in with an Obsidian account,
link the GitHub account (proves the repo is yours), "Add your plugin". The directory reads
`manifest.json` at the HEAD of `main` and installs from the release whose tag equals its
`version`. An automated review runs; the plugin cannot be installed until its errors are fixed,
and a fix means a new release with a higher version. The description can be edited any time. Docs:
https://docs.obsidian.md/Plugins/Releasing/Submit+your+plugin,
https://docs.obsidian.md/Plugins/Releasing/Plugin+guidelines,
https://docs.obsidian.md/community-directory/developer-policies and
https://docs.obsidian.md/community-directory/submission-requirements-for-plugins.

### Decisions

- [x] **Decide:** timing (prepare now, on `main` before the `1.1.0` tag; release and submit after
      the Phase 7 gate)
- [x] **Decide:** the `prefer-setting-definitions` warning (implement `getSettingDefinitions()`
      for Obsidian 1.13+, which puts the settings in Obsidian's settings search, and keep
      `display()` as the fallback for older versions: Obsidian does not call `display()` when the
      definitions are not empty. `minAppVersion` stays 1.10.0, not 1.9.0 as noted before: it was
      raised for Bases)
- [x] **Decide:** README and spec (one README: a short pitch and a screenshot first, which the
      directory shows as the excerpt, then the syntax reference. `docs/SPEC.md` stays as the
      original design, with a note at its top that the README is the current reference: its
      syntax and properties are out of date, such as `backlog`, 4/4 only, no `duration`)
- [x] **Decide:** screenshots (placeholders in the README for now; real images made before
      submitting)
- [x] **Decide:** manifest extras (`authorUrl`: https://github.com/Nastase; no `fundingUrl`)
- [x] ➕ Name clash rechecked on 2026-11-24: no "Songfolio" among 10,834 plugins (nearest: Chord
      Sheets, Chord Lyrics, Markdown Chords, ChordPro Viewer, Songwriter, Tab Flow). Check once
      more on the day of submitting

### Preparation (before the `1.1.0` tag)

- [x] ➕ `chore(deps)`: `eslint-plugin-obsidianmd` 0.4.2 → latest (0.6.0 on 2026-11-24) and fix
      what it finds: the automated review most likely uses these rules, and every failed review
      costs a release (an inline style in print became a class; two popout-window bugs fixed in
      autoscroll, whose frame was cancelled in the main window and which stopped on any key; the
      clicked element read with `instanceOf`; alphaTab's main document named. Checked: "Print
      layout" on A5, its wide ASCII riff still scaled to the page)
- [x] ➕ `ci`: run `npm test` in the build workflow; Node 22 and 24 only (Vitest 5 needs Node
      22.12+, so the Node 20 job would fail with tests)
- [x] GitHub release workflow
  - [x] ➕ It exists from the template and attaches `main.js`, `manifest.json`, `styles.css` (checked
        on the `1.0.0` release, with a provenance attestation)
  - [x] ➕ Runs typecheck, tests and lint before building; fails when the tag, `manifest.json`,
        `package.json` and `versions.json` do not agree (`scripts/check-release.mjs`; checked
        against `1.0.0` and `1.1.0` as they are now, which fail, and after a simulated bump to
        `1.1.0`, which passes. `.npmrc` makes `npm version` commit as `chore: release x.y.z`)
  - [x] ➕ README "Development": releasing (`npm version minor`, push the tag, check and publish
        the draft release)
- [x] Licence notices for every bundled library, data set and font
  - [x] `THIRD_PARTY_NOTICES.md`: chords-db (MIT), alphaTab (MPL-2.0) with what it integrates,
        Bravura (OFL 1.1)
  - [x] ➕ The notices reach users: the store installs only `main.js`, `manifest.json` and
        `styles.css`. alphaTab's `@license` header is kept in `main.js` by esbuild, but the
        chords-db MIT notice and the Bravura copyright and OFL notice are not. Add them as
        `/*! … @license */` comments (in the generated `guitarChords.ts` through
        `scripts/build-chord-library.mjs`, and next to the font import), plus a test or build
        check that `main.js` holds all three (`src/render/tab/bravura.ts` holds the font's notice
        and the full OFL; `esbuild.config.mjs` fails a production build that lacks one; the banner
        names the repo and the MIT licence. Checked: Greensleeves exports with its 4 tabs drawn)
  - [x] ➕ Check no other bundled code, data or font is missing from the notices (the only
        imports besides `obsidian` are alphaTab and its Bravura font; alphaTab has no
        dependencies of its own, and styles.css holds no third-party code)
- [x] ➕ `feat(settings)`: `getSettingDefinitions()` with `display()` kept as the fallback. Check
      the note suggester ("Song template") and the block name field work declaratively; checked in
      settings search on desktop and the tablet; the lint warning gone (`src/settings/`: labels,
      defaults and value cleaning in `values.ts`, pure and tested, shared by both paths. "Song
      folder" is a folder control and "Song template" a file control limited to notes; "Song
      property" keeps its two fields through a `render` row. Checked on desktop, Obsidian 1.15:
      all 8 rows drawn, values cleaned and saved, settings search finds "Space after lyric lines"
      and "Autoscroll speed" under Songfolio; `display()` called by hand draws the same rows)
  - [x] ➕ Tablet: the settings tab and settings search (confirmed by hand, 2026-12-04)
- [x] ➕ Audit `minAppVersion` 1.10.0: every Obsidian API used has `@since` ≤ 1.10.0 in
      `obsidian.d.ts`, or is guarded (as the 1.13 settings definitions) (the lint rule
      `no-unsupported-api` now checks this against the manifest on every lint: no finding at
      1.10.0; with 1.4.0 it reports 9, so it is active)
- [x] ➕ `manifest.json`: `authorUrl` https://github.com/Nastase; reread the description (under 250
      characters, ends with a period, no "Obsidian") (94 characters, kept; the lint rule
      `validate-manifest` passes. The directory lets you edit the description later)
- [x] ➕ Review against the current plugin guidelines, not only `AGENTS.md`: no global `app`, no
      console output but errors, no `workspace.activeLeaf`, `normalizePath` on user paths,
      `vault.process` / `processFrontMatter` for background edits, no default hotkeys, the right
      command callback type, settings headings with `setHeading` and no top-level heading,
      sentence case, no `innerHTML` with user input, stable command IDs, cleanup through
      `register*` (nothing to change: the console only logs failures (4 errors, 2 warnings); no
      `activeLeaf`, `vault.modify`, adapter or global `app`; user paths through `normalizePath`;
      `callback`, `checkCallback` and `editorCallback` fit their commands; no hotkeys; listeners
      on the plugin's own elements go with them and autoscroll removes its own; `innerHTML` only
      in alphaTab, never with user text. The `ui/sentence-case` rule, off in the recommended
      config, passes when turned on)
- [x] ➕ No network calls: none in our code; alphaTab's file loading (`XMLHttpRequest`) and worker
      code is in `main.js` but turned off. Said in the README ("Privacy", as the developer
      policies ask of any network use; Node and Electron APIs: none, so `isDesktopOnly` stays
      false)
- [x] README with a syntax reference, written from the parser and its tests (not from the spec)
      (`test/readme.test.ts` parses every `songsheet` example in the README and expects no
      errors; the main example also checked in Obsidian: diagrams, both patterns, the `%shape`
      barre, the tab and the ASCII box drawn, no errors)
  - [x] ➕ Pitch and screenshot placeholders at the top; the "Status" line pointing to the spec
        removed (placeholders are HTML comments starting `SCREENSHOT:`, so GitHub and the
        directory show nothing until the images exist; install steps added)
  - [x] ➕ Syntax: chord and lyric lines, `%c` / `%t`, sections, inline chords, `N.C.`, `%pattern`
        (grids, slot symbols, groups of 4, time signatures), `%strum` and `+draw`, `%shape`,
        `%tab` (alphaTex beats, tuning from properties), `%ascii`, block errors
  - [x] ➕ Property table (types, values such as `status`, `duration`) and the settings
  - [x] ➕ Privacy (no network requests, nothing leaves the vault), mobile (everything but PDF
        export works on Android), known limits (highlighting uses an undocumented Obsidian API and
        falls back to plain text)
- [x] ➕ `AGENTS.md`: replace the dead links (`validate-plugin-entry.yml`, "Developer policies")
      and describe submitting through community.obsidian.md (the policy pages moved under
      `community-directory/`: developer policies, submission requirements)
- [x] ➕ `docs/SPEC.md`: note at the top that the README is the current reference

### Release and submission (after the Phase 7 gate)

- [x] ➕ Screenshots made and the README placeholders replaced (images in the repo, linked
      relatively: the directory resolves them) (`docs/images/song.png`: Amazing Grace in reading
      view, light theme, header to Verse 1; `docs/images/print.png`: page 1 of its A4 export.
      Made from a copy of the song without the dev note's text; a tablet shot can be added later)
- [x] ➕ Tag `1.1.0` (the Phase 7 task): `npm version minor` writes `versions.json`
      (`"1.1.0": "1.10.0"`); check the draft release's 3 files and attestation, then publish it
      (published 2026-12-07 with release notes. Checked: `main.js`, `manifest.json`, `styles.css`;
      `main.js` and `styles.css` attested and verified, `manifest.json` the tag's own; version
      1.1.0, minAppVersion 1.10.0, the three licence notices at the end of `main.js`)
- [x] Recheck the community store for a "Songfolio" name clash (on the day) (2026-12-07: none
      among the 11,346 plugins of `community-plugins.json`, mirror updated that day; recheck if
      the submission is on a later day)
- [x] Community store submission at community.obsidian.md (`manifest.json` on `main` says
      `1.1.0`) (submitted 2026-12-07; the automated review of `1.1.0` completed with no errors)
  - [x] ➕ Errors from the automated review fixed in `1.1.x` releases (none. Passed: attestations
        of `main.js` and `styles.css`, no vulnerable dependencies, no obfuscation, build
        reproduced byte for byte. Two recommendations, clipboard access and vault enumeration:
        the importer, and the "Song template" suggester before Obsidian 1.13, now named in the
        README's Privacy section. Warnings fixed in `1.1.1`: `no-unsafe-*` on
        `moment().format()` in `src/commands/note.ts` (the review cannot resolve Moment.js's
        types; now called through a narrow type) and the `:has` on the strum tag (a plain
        `:first-child` selector). Warnings kept, with reasons: `break-inside` / `break-after`
        flagged as "multicolumn" (page breaks in print, supported); `!important` (overrides
        alphaTab's inline styles, the footer and the print rows); `:has` on Obsidian's own
        elements (the print title and the live preview block, narrow selectors). `1.1.1`
        published 2026-12-07; "Check for new releases" on the review page runs it again)
- [x] ➕ Optional: announce on the forum ("Share & showcase") and Discord `#updates` (forum
      thread posted 2026-12-07 in Share & showcase → Plugins, linked from the README's new
      Feedback section:
      https://forum.obsidian.md/t/songfolio-guitar-songs-with-chords-strumming-patterns-and-tabs-from-one-code-block/122623.
      Discord skipped: not a channel you follow, so feedback goes to the thread and GitHub issues)

---

## Instruments: ukulele, baritone ukulele, cavaquinho (1.2.0)

➕ Not in the original spec: requirements R18–R23 are in the spec's "Addendum: instruments
(1.2)". Planned 2026-12-09.

**Goal:** one song is for one fretted instrument, named by a new `instrument` property. When the
property is empty, a "Default instrument" setting decides (`guitar` out of the box), so existing
songs and vaults do not change. Ukulele comes first; baritone ukulele and cavaquinho follow on
the same instrument layer.

**Decisions already taken (2026-12-09)**

- [x] **Decide:** how a song names its instrument (an `instrument` property, plus a "Default
      instrument" setting used when it is empty)
- [x] **Decide:** scope (ukulele GCEA with high and low G, baritone ukulele DGBE, cavaquinho DGBD,
      on a generic instrument layer, so a later fretted instrument needs only data and one
      registry entry)
- [x] **Decide:** tunings that shift every string by the same amount, such as ukulele D tuning
      A D F# B (chord names stay the shape names, and the header shows the sounding key, as Eb
      tuning does on guitar)
- [x] **Decide:** instruments per song (one; diagrams, `%shape` lines and `%tab` blocks are all
      for that instrument)
- [x] **Decide:** the "Song property" default becomes `type: song` instead of
      `type: guitar_song`, and the starter base lists notes with either value (2026-12-09; see
      Phase 11)

**Where the code assumes six strings** (the Phase 9 checklist):

| Assumption | Where |
| --- | --- |
| `STRING_COUNT = 6`, `MAX_FRET = 24` | `src/model/song.ts` |
| Standard and named tunings, the "6 notes" error | `src/parser/tuning.ts` |
| `%shape` string count, "low E to high E" | `src/parser/shape.ts` |
| Library decoder `STRINGS = 6`, `GUITAR_CHORDS` | `src/render/header/library.ts` |
| `sameFrets` uses `STRING_COUNT` | `src/render/header/voicings.ts` |
| Grid of 6 strings, `stringX(5)`, width | `src/render/header/diagram.ts`, `diagramLayout.ts` |
| `STANDARD_MIDI` E2…E4, `\track "Guitar"` | `src/render/tab/tex.ts` |
| Template `tuning: 'E A D G B E'` | `src/commands/songNote.ts` |
| ASCII → `%tab` needs 6 strings | `src/commands/import/asciiToTex.ts`, `import/index.ts` |
| Shape transpose bound `MAX_FRET` | `src/commands/transpose/edit.ts` |
| Autocomplete "low E to high E" | `src/editor/suggestions.ts` |
| Build script reads guitar data only | `scripts/build-chord-library.mjs` |

**Data:** the chords-db commit already in use (`tabsy-gr/chords-db` `43f8b4a`, MIT, the same
notice) also has `lib/ukulele.json` (G4 C4 E4 A4, 540 chords, 2,069 fingerings; 5 suffixes not
in the guitar data: `13b9`, `7#9b13`, `7b9#5`, `7b9b13`, `m9b5`) and `lib/cavaquinho.json`
(D3 G3 B3 D4, 168 chords, 1,052 fingerings, 14 suffixes). It has no baritone data. A baritone
ukulele (D3 G3 B3 E4) has the ukulele's intervals with every string a fifth lower, so its library
is generated from the ukulele data with each chord name moved up a fifth (the ukulele C shape is
the baritone G).

**Design**

- `src/model/instrument.ts`, pure (no `obsidian`): a registry of fretted instruments, each with
  an id, a display name, aliases, a string count, its standard tuning as notes and MIDI in
  diagram order (left to right), named tunings, a highest fret, whether it is re-entrant, its
  chord data and its alphaTex track name.
- `resolveInstrument(property, defaultId)` returns the instrument, plus an error for an unknown
  value; that error is shown on the block and the default instrument is used.
- The parser stays instrument-free: `parseShape` reads frets of any count, and a post-parse
  `checkShapes(song, instrument)` reports a wrong string count or a fret that is too high, like
  `checkTuning` and `checkStrumming` do.
- `parseTuning(text, instrument)` measures offsets and shift against that instrument's standard
  tuning. Octave digits, ignored today, are kept as MIDI per string. Low G (`G3 C4 E4 A4`)
  therefore keeps the same diagrams but gets the right tab octave.
- Chord data: one generated module per instrument, `src/render/header/chords/<id>.ts`, built by
  `scripts/build-chord-library.mjs --instrument <id>`. Each module is decoded lazily into its own
  index.

### Phase 9: instrument layer (guitar only, no visible change)

**Exit:** no six-string constant is left; every existing test passes unchanged; the dev-vault
guitar songs render and export to PDF the same as before (before/after PNGs from
`scripts/export-pdf.sh`, compared).

- [x] **Decide:** instrument names, matched in any case, with spaces and hyphens alike
      (2026-12-09: `guitar`, `ukulele`, `baritone ukulele`, `cavaquinho`; the header shows them
      capitalised. Also accepted: `violão` and `violao` (guitar, the Brazilian Portuguese name),
      `uke`, `soprano ukulele`, `concert ukulele`, `tenor ukulele`, `baritone uke`, `cavaco`.
      Not accepted alone: `tenor` and `baritone` (tenor guitar, tenor banjo, baritone guitar) and
      `guitarra` (the Portuguese guitar in Portugal))
- [x] **Decide:** ukulele `%shape` string order (2026-12-09: G C E A, string 4 to 1, as chord
      charts, Ultimate Guitar and chords-db write it and as the diagram draws it left to right,
      so C is `%shape C 0003`. Messages say "from G to A", not "low to high", because of the
      high G)
- [x] `src/model/instrument.ts` with the guitar entry; replace `STRING_COUNT`, `MAX_FRET`,
      `STANDARD_TUNING`, `STANDARD_MIDI` and the literal `6`s listed above (R21) (2026-12-09:
      `GUITAR`, `INSTRUMENTS`, `instrumentById`, and `resolveInstrument` for the property, built and
      tested but not wired up yet. An entry names its strings for messages with `stringOrder`
      ("low E to high E") and `tuningOrder` ("low to high"). Chord data stays with the library,
      keyed by id)
- [x] `parseShape` without the count check; `checkShapes(song, instrument)` with the same
      messages for guitar (2026-12-09: `parseShape` only reads; `Song.shapes` holds every readable
      line, with `unread` words. `checkShapes` reads the `%shape` directives, so a repeated line's
      frets are still reported, and `playableShapes` gives the shapes diagrams, transpose and
      autocomplete use)
- [x] `parseTuning(text, instrument)` and `checkTuning` messages from the instrument; octaves kept
      as optional MIDI per string (2026-12-09: `midi` only when every note has an octave; notes
      without octaves keep the standard octaves)
- [x] Build script `--instrument <id>`; `guitarChords.ts` moves to `chords/guitar.ts`
      (regenerated, identical data); `library.ts` decodes by the instrument's string count, one
      index per instrument (2026-12-09: `chordLibrary(data, strings)` is the decoder the fake
      instrument test uses; the string count in the script comes from the data's standard tuning)
- [x] Diagram width and grid from the string count; `describeVoicing` leaves out "low" and
      "high" for a re-entrant instrument (2026-12-09: through `stringNames(notes, reentrant)`)
- [x] `tex.ts` tuning and track name from the instrument; `transpose/edit.ts` uses the
      instrument's highest fret (2026-12-09: also `asciiToTex`, whose `notSixStrings` is now
      `wrongStringCount`, and autocomplete's `%shape` detail)
- [x] Tests: the existing ones against the guitar entry; a table test sends a fake 4-string
      instrument through shape, tuning, library, layout and tex (2026-12-09: same expected values,
      call sites pass `GUITAR`; `test/instrument-layer.test.ts` also covers ASCII conversion and
      transpose)
- [x] Before/after PDF comparison of the guitar songs; check one song on the Android tablet
      (2026-12-09: all 14 songs in `dev-vault/Songs` at A4, 25 pages identical at 60 and 150 dpi;
      Chord diagrams and Greensleeves checked on the tablet)
- [x] `refactor` commits, one per layer

**For Phase 10:** the instrument is still `GUITAR` where the song's should be resolved:
`src/render/index.ts` (both `render` and `renderHeader`), `src/editor/suggest.ts`,
`src/commands/transpose/index.ts`, `src/commands/import/index.ts` (ASCII → `%tab`),
`src/commands/import/importModal.ts` and `convert.ts`, and the template tuning in
`src/commands/songNote.ts`. The `%shape` usage error in `src/parser/shape.ts` still gives a guitar
example (`%shape C x 3 2 0 1 0`), since the parser does not know the instrument.

### Phase 10: ukulele (GCEA, high and low G)

**Exit:** a public-domain ukulele song in the dev vault renders on desktop and on the Android
tablet (reading view and live preview, light and dark) with 4-string diagrams, the shape chooser,
a `%tab` in high G and one in low G, and a correct PDF export.

- [x] **Decide:** ukulele named tunings (2026-12-09: `standard` and `high g` = G C E A, `low g` =
      G3 C4 E4 A4, `d tuning` = A D F# B, which keeps the shape names and shows the sounding key
      2 semitones up. Notes with octave digits are read too. No `bb tuning`: rare. Baritone has
      `standard` only; cavaquinho tunings are decided in Phase 12)
- [x] **Decide:** the `instrument` property in new songs (2026-12-09: right after `artist`; new
      and imported songs get it filled in from the "Default instrument" setting, so changing the
      setting later never changes an existing song. Songs without the property, all of 1.1's,
      follow the setting, which is `guitar` out of the box)
- [x] ➕ Short spike: alphaTab draws the re-entrant `\tuning (A4 E4 C4 G4)` correctly on both
      devices (2026-12-09, desktop: drawn as 4 lines with the open G on the bottom line, and a test
      loads the tab in alphaTab and checks the pitches, G4 in high G and G3 in low G. Tablet checked
      the same day)
- [x] `chords/ukulele.ts` from `ukulele.json`; "Used in" updated in `THIRD_PARTY_NOTICES.md`
      (2026-12-09: registry entry `UKULELE` with frets up to 19, for tenor ukuleles; `%shape` usage
      error now comes from `checkShapes` with the instrument's `exampleShape`)
- [x] `readChord` reads the 5 new suffixes; "reads every chord of the library" runs for each
      instrument (2026-12-09: they already read, but `13b9` had both the 9th and the flat 9th; an
      altered 9th now replaces the 9th that a 9, 11 or 13 implies. The duplicate and 12-key
      library checks also run per instrument)
- [x] `instrument` in `SongMeta`, `readMeta`, `SONG_PROPERTIES` and `PROPERTY_TYPES` (R18)
      (2026-12-09: new songs get `instrument: guitar` with the guitar tuning until Phase 11 takes
      both from the setting)
- [x] Setting "Default instrument" (a dropdown); open songs redraw when it changes (R18)
      (2026-12-09: first group, after "Code block name", since it changes how existing songs
      render. A 1.1 song with `tuning: E A D G B E` and no `instrument` shows a tuning error when
      the default is ukulele: it follows the setting, as decided)
- [x] Instrument resolved in `src/render/index.ts` (errors, header, diagrams, tabs, and a full
      redraw when `instrument` changes, as for `tuning`) and in `src/editor/suggest.ts` (R19)
      (2026-12-09: also the transpose and capo commands, which read the note's `instrument`)
- [x] `%tab` staff with 4 strings in the song's tuning, low G an octave down (R20)
      (2026-12-09: no code change needed after Phase 9; tests in `tex.test.ts`, and the dev-vault
      tab check now builds each tab on its note's instrument and tuning)
- [x] Header: an "Instrument" fact when it is not guitar; tuning and sounding key measured
      against the instrument's standard (R19) (2026-12-09: the fact comes first, before Key)
- [x] Dev-vault songs: one public-domain ukulele song (for example "Oh! Susanna") listing what it
      exercises, and one note with a low-G `%tab` (2026-12-09: "Oh! Susanna (ukulele)", a copy of
      the guitar song for comparison, with a high-G tab and `%shape D 2225`; "Ukulele low G" with
      `instrument: Uke` and `tuning: low g`; "Syntax errors" gets `instrument: banjo`)
- [x] ➕ Measure `main.js` before and after; time a 4-tab ukulele song on the tablet
      (2026-12-09: production `main.js` 1,782,739 → 1,810,839 bytes, +28 KB or 1.6%; gzipped
      667,505 → 675,124. On the tablet the ukulele songs draw without a noticeable wait)
- [x] `scripts/export-pdf.sh` on the ukulele song (2026-12-09: both ukulele notes at A4, tabs
      drawn, nothing wider than the column)
- [x] Exit check passed (2026-12-09: desktop and Android tablet, reading view and live preview,
      light and dark)

**For Phase 11:** `GUITAR` is still used by the importer (`importModal.ts` shape check,
`convert.ts` tuning, `import/index.ts` ASCII → `%tab`) and by the new song defaults in
`songNote.ts` (`instrument` and `tuning`).

### Phase 11: ukulele across the workflow

**Exit:** a new ukulele song made by the command has the right properties; 3 pasted Ultimate
Guitar ukulele songs import needing only small fixes; 4-string ASCII tab converts to `%tab`.

- [x] **Decide:** an instrument choice in the new song modal (2026-12-09: a dropdown after the
      artist, the "Default instrument" setting first, as in the import modal)
- [x] **Decide:** the starter base's "By instrument" view groups by the raw `instrument` property
      (2026-12-09: songs without it form an empty group; a formula filling in the default would go
      stale when the setting changes)
- [x] **Decide:** the exit check's 3 Ultimate Guitar ukulele pastes (2026-12-09: real pastes go
      in the gitignored `test/fixtures/private/ug/`, read by the "private pastes" test with their
      expected values in `expected.json`; the committed fixtures are self-written)
- [x] New song command and modal: `instrument` from the setting, `tuning` from that instrument's
      standard (defaults in `songNote.ts` per instrument) (R22) (2026-12-09: the instrument is the
      one chosen, the template's, or the setting; a template tuning that does not read on it is
      left out, so a 1.1 template with `tuning: E A D G B E` still makes a working ukulele song)
- [x] Importer: an instrument choice in the import modal (the setting by default); "ukulele" or
      "uke" in the pasted header picks ukulele; the tuning is read against that instrument (R22)
      (2026-12-09: the paste names its instrument by the Ultimate Guitar page kind, else a tuning
      that reads on one instrument only, else one instrument's name as a word above the song,
      not counting "baritone", "bass" or "tenor" before it unless that makes another name of the
      same instrument. The dropdown follows the paste until you pick one. Octaves are kept, so
      `Low G` is written `G3 C4 E4 A4`; until now the importer dropped them)
- [x] ASCII → `%tab`: string count from the song's instrument; the notices no longer say
      "6 strings" (R22) (2026-12-09: the command reads the note's `instrument`, as transpose does;
      "No ukulele tab, with 4 strings, was found to convert.")
- [x] Starter `Songs.base`: an `instrument` column and a "By instrument" view (new bases only)
      (R22) (2026-12-09: the column after the artist in every view but "By instrument", which
      comes after "By artist")
- [x] "Song property" default value `song` instead of `guitar_song` (`DEFAULT_SETTINGS` in
      `src/settings/values.ts`; the placeholder follows). Only new installs, and installs whose
      settings were never saved, get it: `saveSettings` stores every setting, so a vault where any
      setting was changed keeps `guitar_song`
- [x] Starter base filter lists notes whose song property is the setting's value **or**
      `guitar_song` (one value when they are the same), so songs from 1.1 and 1.2 appear together
      (`starterBase` in `src/commands/template/base.ts`) (2026-12-09: `LEGACY_MARKER_VALUE`, an
      `or` inside the base's `and`)
- [x] ➕ Bases made by 1.1 filter on `guitar_song` only and are never rewritten: the release
      notes and README say how to add `song` to the filter, or to make the base again
      (2026-12-09: README done; the 1.2.0 release notes say the same)
- [x] Tests (`test/base.test.ts`, `test/song-note.test.ts`), README (Song property default) and
      the dev vault's `Songs.base` updated; the dev-vault songs keep `guitar_song`, so they check
      that both values are listed
- [x] Autocomplete: the `%shape` detail names the instrument's string order (R22) (2026-12-09:
      already so since Phase 9, through `stringOrder`; tests added for the ukulele detail and
      library fingering)
- [x] Import fixtures in `test/fixtures/ug/`, public-domain or self-written text only
      (2026-12-09: `ukulele.txt`, "My Bonnie Lies over the Ocean" as an Ultimate Guitar ukulele
      page with a 4-string intro tab)
- [x] ➕ Exit check: 3 real Ultimate Guitar ukulele pastes in `test/fixtures/private/ug/` (with
      `instrument` in `expected.json`), and the new song and import modals on the Android tablet
      (2026-12-09, desktop through the Obsidian CLI: New song with Ukulele picked writes
      `instrument: ukulele` and `tuning: G C E A`; the import modal picks Ukulele from the
      fixture's paste; a 4-string `%ascii` box in a ukulele note converts to `%tab`. Pastes
      2026-12-09: "Riptide", "Hey Soul Sister" and "Over the Rainbow" from Ultimate Guitar's
      ukulele pages, titled "… Ukulele Chords by …", all name the ukulele and read `G C E A`, with
      no parse errors and every chord in the ukulele library. One fix: the pages' autoscroll
      "Speed: 0.2" lines were kept as song text. Left as is: an author's fingering note above the
      song, "Fadd9 2-0-3-0 or 0-0-1-0", stays a text line to delete. Tablet checked the same day: both modals and the imports work)

**For Phase 12:** the importer ignores an instrument name after "baritone" (`OTHER_INSTRUMENT`
in `src/commands/import/convert.ts`) unless the two words are themselves a name, so the baritone
entry's aliases (`baritone ukulele`, `baritone uke`) make a paste name it with no other change.
The Ultimate Guitar title pattern knows `Ukulele Chords` only.

### Phase 12: baritone ukulele and cavaquinho

**Exit:** one dev-vault song for each instrument renders, with a diagram or a clear placeholder
for every chord, and a `%tab`.

- [x] **Decide:** cavaquinho named tunings besides the standard D G B D (regional tunings differ;
      settle with real songs in hand) (2026-12-09: `standard` and `samba` = D G B D, the
      Brazilian tuning, sounding D4 G4 B4 D5 (chords-db writes D3; the instrument sounds an octave
      up, which only the `%tab` staff uses); `portuguese` and `portuguesa` = C G A D, read as
      C4 G4 A4 D5 with the C lowest. D G B E, the top four strings of a guitar, is written as
      notes and has no name. G G B D and A A C# E were dropped: no source found)
- [x] ➕ **Decide:** diagrams for a tuning whose notes are another instrument's standard
      (2026-12-09: a cavaquinho in D G B E takes the baritone ukulele library, with the same notes;
      retuning the D G B D fingerings would drop every shape with an open top string. The rule is
      generic: same string count and the same notes, string by string)
- [x] ➕ **Decide:** slash chords on instruments that do not carry the bass (2026-12-09: ukulele,
      baritone ukulele and cavaquinho have no slash chords in their libraries; `D/F#` shows the
      D fingerings and keeps its label. Guitar is unchanged. An instrument flag, `carriesBass`)
- [x] ➕ **Decide:** the missing cavaquinho chord types (no 9ths, aug or 6(9)) (2026-12-09: count
      the gaps this phase and decide afterwards; until then a placeholder, or a `%shape`)
- [x] Build script `baritone-ukulele` mode: from `ukulele.json`, keys moved up 7 semitones. Tests
      on the G, C and D7 shapes (R23) (the ukulele data has no slash chords, so the script stops
      if it ever meets one rather than leaving them out) (2026-12-09: G is the ukulele C shape,
      `0003`, C its F shape, `2010`, D7 its G7 shape, `0212`. Frets are now written in base 36,
      which is hex up to 15: the cavaquinho data has a fret 16. The guitar and ukulele data
      regenerate unchanged)
- [x] ➕ Library lookup: the slash-chord fallback and the library of a tuning that is another
      instrument's standard, in `libraryVoicings` (2026-12-09: slash chords through `carriesBass`
      and `libraryFingerings`; the tuning's library through `libraryInstrument`, so diagrams, the
      shape chooser and autocomplete all follow it. The Portuguese C G A D retunes the D G B D
      shapes, as drop D does on guitar)
- [x] `chords/cavaquinho.ts` from `cavaquinho.json` (R23) (2026-12-09: 168 chords, 1,052
      fingerings; "Used in" updated in `THIRD_PARTY_NOTICES.md`)
- [x] Registry entries (D3 G3 B3 E4; D3 G3 B3 D4) and their named tunings (R23) (2026-12-09:
      `BARITONE_UKULELE`, id `baritone ukulele`, alias `baritone uke`, frets to 19; `CAVAQUINHO`,
      alias `cavaco`, D4 G4 B4 D5, frets to 17. The importer now names an instrument by a tuning
      that is its standard or a named one before one it merely reads on (`G C E A` reads on all
      three 4-string instruments), and `baritone ukulele` above a song names the baritone)
- [x] ➕ Count how many chords of the dev-vault songs have no cavaquinho fingering (its library
      has only 14 suffixes) (2026-12-09: 3 of 131, counting each song's chords once, over the 21
      dev-vault songs and the 8 private ones: the `D7(9)` and `Am7(9)` put in "Peixe vivo
      (cavaquinho)" on purpose, and one `Dmadd11`. Slash chords count as found. These are folk,
      pop and rock songs; samba and choro, with their 9ths, 6(9)s and altered 7ths, would miss
      far more, so the gap decision should wait for real cavaquinho songs)
- [x] ➕ Dev-vault songs: "Red River Valley (baritone ukulele)" (`D/F#`, a 4-string tab in
      D G B E, `type: song`), "Peixe vivo (cavaquinho)" (the `cavaco` alias, `G/B`, a `%shape`
      for `D7(9)` and a placeholder for `Am7(9)`), "Cavaquinho D G B E" (baritone library) and
      "Cavaquinho Portuguese tuning" (retuned shapes)
- [x] ➕ Exit check: the new songs on desktop and on the Android tablet (reading view and live
      preview, light and dark), and `scripts/export-pdf.sh` (2026-12-09, desktop through the
      Obsidian CLI: the four notes render with no block errors, 4-string diagrams, the
      placeholder for `Am7(9)` and 4-string tabs; "Peixe vivo (cavaquinho)" and "Red River Valley
      (baritone ukulele)" export to 2 A4 pages each, tabs drawn, nothing wider than the column.
      Production `main.js` 1,810,839 → 1,853,378 bytes, +42 KB for the two libraries. Tablet
      checked the same day: all fine)

### Phase 13: docs and release 1.2.0

**Exit:** `1.2.0` published, and the store listing names more than guitar.

- [x] README: the `instrument` property, a table of instruments and tunings, the `%shape` string
      order per instrument (2026-12-09: an "Instruments" section with the table, the C shape on
      each, a ukulele note example, low G, moved tunings, slash chords and the library gaps; the
      property and settings tables, `%shape`, `%tab` string numbers, Limits and Credits.
      `test/readme.test.ts` reads an example's instrument from the front matter above it)
- [x] `manifest.json` and `package.json` description and keywords; the overview line in
      `CLAUDE.md` (2026-12-09: "Render songs for guitar, ukulele and cavaquinho with chords,
      lyrics, strumming patterns and tablature from one code block."; keywords `ukulele`,
      `baritone-ukulele`, `cavaquinho`. `minAppVersion` stays 1.10.0: no newer API since 1.1.1)
- [x] Release notes; tag `1.2.0` as in Phase 8; post in the forum thread (2026-12-09: tagged
      and pushed; the release workflow made the draft with the notes. Checked: `main.js`,
      `manifest.json`, `styles.css`; `main.js` and `styles.css` attested, `main.js` byte for byte
      the local build, 1,853,378 bytes; version 1.2.0, minAppVersion 1.10.0, the three licence
      notices at the end of `main.js`. Published the same day, and announced in the forum
      thread)

---

## ChordPro import and export (1.3.0)

➕ Not in the original spec, which listed ChordPro as "possible later": requirements R24–R26 are
in the spec's "Addendum: ChordPro (1.3)", with the starting mapping. Planned 2026-12-10.

**Goal:** songs move into Songfolio from ChordPro apps and files, and out again. ChordPro is an
exchange format only: the `songsheet` block stays the one source, and nothing renders ChordPro
directly.

**Decisions already taken (2026-12-10)**

- [x] **Decide:** how an imported song is written (chords over lyrics, as every other song, not
      ChordPro's inline `[C]` chords: it reads better in source mode, and transpose keeps the
      columns. Where two chords would touch, the lyric gets spaces)
- [x] **Decide:** order (import first, then export: import brings songs in, and the round trip
      test of Phase 15 needs the reader)

**Design**

- `src/chordpro/read.ts` and `src/chordpro/write.ts`, pure (no `obsidian`, added to the ESLint
  rule that guards `src/parser` and `src/model`). The reader produces `songsheet` text, as the
  Ultimate Guitar importer does; the writer reads the song model, as the renderers do. The parser
  stays the only code that understands the block syntax.
- Commands in `src/commands/chordpro/`. Reused as they are: `ImportedSong` and the modal flow of
  `src/commands/import/` (`importModal.ts`, `convert.ts`), `createSongNote` (`src/commands/note.ts`),
  `codeBlock` and `songFileName` (`src/commands/songNote.ts`), `parseSong`, `readChord`,
  `transposeChord`, `formatFrets`, `findSongBlocks` and `readProperty`.
- A pitfall: `[Am]` alone on a line is a section header for the parser, and a chord line in
  ChordPro. Writing chords over lyrics avoids it; the reader never leaves a bare `[Chord]` line.
- ChordPro reference: https://www.chordpro.org/chordpro/chordpro-directives/

### Phase 14: ChordPro import

**Exit:** 5 ChordPro songs from at least 2 sources (an app export, such as OnSong or SongbookPro,
and chordpro.org or a song site) import needing only small fixes; a file holding several songs
makes one note per song; pasting and file import both work on the Android tablet.

- [x] **Decide:** entry points (recommended: "Import song from clipboard" recognises ChordPro by
      its `{…}` directive lines and inline chords, and says "Read as ChordPro" in the dialog; a
      new "Import ChordPro files" command opens a file picker that takes several files. ➕ Spike:
      a file `<input>` on the Android tablet; if it fails there, the command lists the ChordPro
      files already in the vault instead) (2026-12-15: as recommended. The picker offers ChordPro
      extensions on desktop and any file on Android, whose picker greys out unknown types such
      as `.cho`; files that are not UTF-8 are read as Windows-1252)
- [x] **Decide:** sections (recommended: `start_of_verse`, `_chorus`, `_bridge` and any custom
      `start_of_x` become `[Label]`, or `[Verse]`, `[Chorus]`, `[Bridge]` without a label;
      `{comment: Intro}` alone before content becomes `[Intro]` when it reads as a section name,
      reusing the importer's section words, and otherwise a lyric line in parentheses, with `%t`;
      `{chorus}`, which repeats the chorus, becomes `[Chorus] (repeat)`) (2026-12-15: as
      recommended, plus, from the real files: a comment naming a section already sung, with no
      lines right after it, is `[Chorus] (repeat)`, as Chord II writes repeats; lines after an
      environment, outside another, start a `[Verse]`; a label that is a number is `Verse 2`;
      markup is taken out of labels, and a label of an `<img>` alone is none; `{start_of_grid:
      Verse}` is a label unless it reads as a shape; `{start_of_textblock}` is read as lyrics,
      not left out)
- [x] **Decide:** properties (recommended: `title`/`t`, `artist`, `key`, `capo`, `tempo`, `time`,
      `duration`, and `{meta: …}` for `instrument`, `tuning` and `difficulty`; `subtitle`/`st` is
      the artist when there is no `artist`. `composer`, `lyricist`, `album`, `year` and
      `copyright` are listed as left out: the template can hold such properties, so a later step
      can map them if wanted) (2026-12-15: changed: every metadata directive Songfolio has no
      property for, `{meta: …}` names included, becomes a note property of the same name, a list
      when repeated, after the song properties (`songProperties`' `extra`); `{tag}` fills `tags`;
      a later `{key}`, `{time}` or `{tempo}` is listed as a change left out)
- [x] **Decide:** the instrument (recommended, in order: `{meta: instrument}`; a selector on
      `{define-ukulele}` lines; the string count of the `{define}` lines when only one instrument
      has it; the default instrument. The dialog's dropdown overrides it, as for Ultimate Guitar)
      (2026-12-15: as recommended, with `{meta: tuning}` second, read as the Ultimate Guitar
      importer reads a tuning (`tuningInstrument`): a file with both `{define-guitar}` and
      `{define-ukulele}` names neither. With several songs, each song has its own instrument
      dropdown in place of the one for the song, and says when its file names none: after the
      tablet check, one dropdown for files for different instruments was confusing)
- [x] **Decide:** `{transpose: n}` (recommended: applied to the chords and the key with
      `transposeChord`, so the song reads as it was shown) (2026-12-15: as recommended, from where
      it stands; `{transpose}` alone goes back to the one before; spelled as the `s`/`f` suffix
      asks, else as the transposed key, else sharps up and flats down. `{define}` shapes are left
      out of a transposed song)
- [x] **Decide:** the padding rule when inline chords are closer than their width (recommended:
      a chord moves right to one space after the previous chord, and the lyric gets the same
      spaces at that point, so every chord stays over its syllable) (2026-12-15: as recommended)
- [x] **Decide:** the rest (recommended: `{start_of_grid}` cells become a chord line ending in
      `%c`; annotations `[*Rit.]` become words on the chord line; `#` comment lines are dropped;
      directives with a selector for another instrument are dropped) (2026-12-15: as recommended;
      a selector that names no Songfolio instrument names a user and does not match; `!` negates;
      dropped directives are counted in "Left out")
- [x] `looksLikeChordPro(text)` and `readChordPro(text, options)`, returning one `ImportedSong`
      per song plus what was left out (counted by kind: "2 font directives, 1 image") (R24)
      (2026-12-15: `src/chordpro/read.ts`; `ImportedSong` gained `time`, `duration`, `tags` and
      `extra`)
- [x] `inlineToColumns(line)`: a ChordPro line to a chord line over a lyric line; chord-only
      lines become chord lines (R24) (`src/chordpro/columns.ts`; `%c` and `%t` added where the
      parser would read a line otherwise)
- [x] `{define}` → `%shape`: absolute frets from `base-fret`, `x`, `-1` and `N` read as muted;
      `fingers` dropped; checked with `checkShapes` against the song's instrument
      (`src/chordpro/define.ts`, also `{chord}` and the older form without keywords)
- [x] `{start_of_tab}` … `{end_of_tab}` → `%ascii` box, kept as written
- [x] Import dialog: "Read as ChordPro", the number of songs in the paste or file, and the "Left
      out" line; with several songs, one note each, named "Artist - Title" through `freePath`
      (with several songs the title and artist fields are hidden and each song is a row with its
      own instrument)
- [x] "Import ChordPro files" command (`import-chordpro-files`), one or more files, one note per
      song, and a notice with the count (the files' songs open in the same dialog, without the
      paste box, so "Left out" is shown before importing)
- [x] Fixtures: self-written or public-domain `.cho` files in `test/fixtures/chordpro/`, each with
      its expected `.songsheet`; real files in the gitignored `test/fixtures/private/chordpro/`
      with an `expected.json`, as for Ultimate Guitar (2026-12-15: 3 self-written files, 5 songs;
      7 real files: the ChordPro project's examples (Molly Malone, Swing Low, The Twelve Days of
      Christmas), the Campfire app's demo song and directive test, Chord II's Swing Low and a
      song library's Oh! Susanna. The same three self-written files are in `dev-vault/ChordPro/`
      for the picker on the tablet, and as text in its "ChordPro samples" note: Obsidian Sync
      copies `.cho` files only with "Other types" on)
- [x] Tests: expected bodies, no `parseSong` errors, the importer's `words()` check (nothing lost
      or reordered), multi-song files, selectors, `{transpose}`, padding (`test/chordpro.test.ts`:
      lyric letters and chords compared in order, as chords move to their own lines)
- [x] ➕ `CLAUDE.md`: the `chordpro` commit scope and `src/chordpro/` in the architecture list
- [x] Exit check, desktop and Android tablet (2026-12-15: the 7 real files from 4 sources (the
      ChordPro project, the Campfire and Chord II apps' files, a song library) import with no
      parse errors and no lyrics or chords lost; on the tablet, the file picker takes several
      files, and paste import reads ChordPro. The picker, not a list of the vault's ChordPro
      files, is the way in: Sync does not copy `.cho` files by default)

### Phase 15: ChordPro export

**Exit:** every dev-vault song exports; the ChordPro reference program (`chordpro`, from
chordpro.org) reads each file without a warning and makes a PDF; one other app opens one
export; importing an export gives back the same song model, except the rhythm of `%tab` blocks.

- [x] **Decide:** where an export goes (recommended: "Copy song as ChordPro", to the clipboard,
      on every platform; and "Export song as ChordPro file", writing `Artist - Title.cho` next to
      the note through the vault API, no Electron save dialog, so it works on Android)
      (2026-12-15: as recommended; an export already there is replaced, and the notice says so)
- [x] **Decide:** which directives (recommended: the widely read ChordPro 6 subset, `title`,
      `artist`, `key`, `capo`, `tempo`, `time`, `duration`, the verse, chorus, bridge and tab
      environments, `comment` and `define`; `{meta: …}` for `instrument`, `tuning` and
      `difficulty`; `x_songfolio_pattern` and `x_songfolio_strum` for strumming) (2026-12-15: as
      recommended; the reader reads the two `x_songfolio_` directives back, for the round trip)
- [x] **Decide:** sections (recommended: names that read as verse, chorus or bridge, in English
      or Portuguese, become environments with the name as label; others become
      `{comment: Name}`, with the section's note) (2026-12-15: as recommended)
- [x] **Decide:** `%tab` (ASCII tab only, rhythm lost, or also an alphaTex copy for a lossless
      round trip; settle by checking what the reference program and one app do with an unknown
      environment or `x_` directives) (2026-12-15: ASCII tab only, as R26 allows; a re-import
      gives a `%ascii` block)
- [x] **Decide:** a note with several songs (recommended: one file, songs separated by
      `{new_song}`) (2026-12-15: as recommended)
- [x] `writeChordPro(song, meta, instrument)`: inline chords at their columns, spaces added
      where a chord stands past the end of the lyric; chord-only lines as `[C] [G]`; other words
      as annotations (R25) (`src/chordpro/write.ts`. Tokens that touch, as `G/`, stay one
      annotation; brackets in a lyric become parentheses. Sections: `{x_songfolio_section: Name}`
      before the comment, or before an environment whose section has a note, so the reader tells
      a section from a lyric comment and a note from the name; an empty `[Chorus] (repeat)` is
      `{chorus}`; a section of one tab is `{start_of_tab: Name}`; a verse holding a tab is written
      as a comment section, since the tab would end the environment. Shapes of other instruments
      than the guitar use a selector, `{define-ukulele: …}`)
- [x] ➕ alphaTex → ASCII tab, the reverse of `asciiToTex` (one column per beat, bar lines kept,
      chord names above) (`src/chordpro/texToAscii.ts`: strings named by the tuning, a new
      system at each source line that starts a bar, `h`, `p`, slides, bends and vibrato drawn
      after the fret; beats that give no notes are kept as written)
- [x] `{define}` from `%shape`, `base-fret` chosen so the diagram spans the fretted notes
      (base fret 1 while every fret fits in the first four, else the lowest fretted note)
- [x] Commands `copy-song-as-chordpro` and `export-song-as-chordpro` (`checkCallback`, the song
      under the cursor or, in reading view, the first song of the note, as transpose finds them)
      (2026-12-15: the song under the cursor, else every song of the note, as `editSongs` finds
      them, one file with `{new_song}` between them; each song takes the note's properties. The
      file is replaced through `vault.modify`; Obsidian lists `.cho` files only with "Detect all
      file extensions" on, so the notice gives the path)
- [x] Round-trip test: every fixture and dev-vault song, export then import, the same model but
      `%tab` rhythm (R26) (`test/chordpro-export.test.ts`: chords at their columns, lyrics, tabs,
      sections and notes, strumming, patterns, shapes and properties; runs of blank lines are
      not compared. The reader reads `x_songfolio_pattern`, `_strum` and `_section` back)
- [x] ➕ Check with the `chordpro` program (Homebrew or CPAN) and one app; record what each
      ignores (2026-12-15: the reference program is skipped, as it is in neither Homebrew nor
      the machine's tools; one app only) (2026-12-16: SongbookPro on the Android tablet opens
      the exports as expected)
- [x] Exit check (2026-12-16: every dev-vault song exports and imports back the same, but the
      `%tab` rhythm (round-trip test); both commands checked on desktop and on the Android
      tablet; SongbookPro opens the exports. The reference program check was skipped)

### Phase 16: docs and release 1.3.0

**Exit:** `1.3.0` published, with ChordPro in the store listing.

- [x] README: a "ChordPro" section (import, export, the mapping table, what is left out, `%tab`
      rhythm); "Import song from clipboard" names ChordPro
- [x] README "Privacy": the file picker reads only the files you choose; still no network
- [x] `manifest.json` and `package.json`: description and the `chordpro` keyword (2026-12-16:
      "… from one code block. Imports and exports ChordPro."; the overview line in `CLAUDE.md`.
      `minAppVersion` stays 1.10.0: `no-unsupported-api` passes)
- [x] Release notes; tag `1.3.0` as in Phase 8; post in the forum thread (2026-12-16: `main`
      takes squash-merged PRs only, so the bump went through #5 and the tag is on its merge
      commit; the release workflow made the draft, and the notes were added. Checked: `main.js`,
      `manifest.json`, `styles.css`; `main.js` and `styles.css` attested, `main.js` byte for byte
      the local build, 1,875,893 bytes; version 1.3.0, minAppVersion 1.10.0, the three licence
      notices in `main.js`. Published the same day, and announced in the forum thread)

### After 1.3.0

- [x] ➕ Setting "ChordPro export folder": a vault folder for "Export song as ChordPro file",
      created if missing; empty keeps the file next to the note (2026-12-17: vault folders only,
      so it works on Android; flat, no subfolders from the note's path; its own "ChordPro"
      settings group)
- [x] Release `1.3.1` with the export folder setting: notes on the draft release, no forum post
      (a small setting); publishing it also deploys the site (see `docs/SITE-HANDOFF.md`, S8)
      (2026-12-17: the bump went through #22 and the tag is on its merge commit; the release
      workflow made the draft, and the notes were added. Checked: `main.js`, `manifest.json`,
      `styles.css`; `main.js` and `styles.css` attested, `main.js` byte for byte the local build,
      1,876,576 bytes; version 1.3.1, minAppVersion 1.10.0. Published the same day; the site
      deployed with it)
- [x] ➕ Release `1.3.2`, with no plugin changes: the automated review of `1.3.1` reported two errors
      and many warnings in `site/`, which it lints with the rest of the repo (fixed in #24;
      `npm run lint` now covers `site/src` too. Published 2026-12-21; the site deployed with it.
      The review of `1.3.2` has no errors. Warnings kept, with reasons, besides those of `1.1.1`
      in Phase 8: `createElement` and `instanceof` in `site/src/shim/obsidian.ts` (it defines
      `createEl` and `instanceOf`), `!important` on the site's show/hide classes, and the double
      `min-height` in `site.css` (`100vh` for browsers without `100dvh`))

---

## Play mode (1.4.0)

➕ Not in the original spec: requirements R27–R33 are in the spec's "Addendum: play mode (1.4)".
Planned 2026-12-10.

**Goal:** playing from the tablet on a music stand is as good as playing from paper: a count-in
and a metronome, setlists, a clean view of the song alone, and page turns without touching the
screen. Built in this order, each phase usable on its own in the current reading view; the play
view of Phase 19 then gathers them.

**Decisions already taken (2026-12-10)**

- [x] **Decide:** metronome output (a click made with the Web Audio API, no sound files, plus a
      visual pulse. The spec's non-goal "audio playback of strumming or tab" stays)
- [x] **Decide:** setlist format (a note with `type: setlist` whose song links, in order, are the
      set; easy to edit on the tablet, and a base can list the setlists)
- [x] **Decide:** the clean view (a play view of its own, an `ItemView` drawing the song model
      with the same renderers, rather than CSS over the reading view: full control of layout and
      paging, and no reliance on Obsidian's class names for the note)
- [x] **Decide:** order (count-in and metronome, setlists, play view, page turns)

**Design**

- Code in `src/play/{metronome,setlist,view,turns}`. Timing, setlist reading and page breaks are
  pure modules tested in Node; the project has no DOM tests, so DOM code stays thin.
- Reused: `AutoScroller`, `scrollerOf`, `keepAwake` and `SCROLL_KEYS`
  (`src/render/scroll/index.ts`); `renderControls` and `addButton` (`src/render/header/index.ts`);
  the render steps of `SongBlock` (`src/render/index.ts`); `parseTime`
  (`src/parser/strum.ts`); `readMeta` and `readDuration` (`src/parser/properties.ts`); the
  settings recipe of `src/settings/values.ts` and `src/settings/index.ts`.
- Everything keeps working in popout windows (`el.win`, as autoscroll does) and on Android.
- ➕ `CLAUDE.md`, as the phases land: commit scopes `metronome`, `setlist` and `play`;
  `src/play/` in the architecture list; the rule "Rendering uses the code block processor only"
  becomes "Notes render through the code block processor, the play view through the same
  renderers; no CodeMirror editor extension".

### Phase 17: count-in and metronome

**Exit:** on desktop and the Android tablet, a 3/4 song and a 6/8 song count in one bar and start
scrolling on the downbeat; the click keeps time with an external metronome for 3 minutes; a song
without `tempo` says why there is no metronome.

- [x] **Decide:** the beat (the `time` denominator in n/4 and in 5/8 or 7/8; dotted quarters in
      6/8, 9/8 and 12/8, so 6/8 at 60 clicks twice a bar; `time` empty or unreadable is 4/4.
      `tempo` counts these beats, so Greensleeves goes from 100 to 50)
- [x] **Decide:** count-in (a setting, off, 1 bar or 2 bars, 1 by default; the play button counts
      in, then starts autoscroll on the next downbeat; stopping during the count-in cancels it.
      The song's first line is brought to the top while it counts, so scrolling starts on time)
- [x] **Decide:** the metronome (a button of its own next to play, clicking until stopped,
      independent of autoscroll; it keeps going through the count-in, which starts on its next
      beat 1)
- [x] **Decide:** practice speed (50–100% in steps of 5, for metronome, count-in and autoscroll
      alike, `duration` scaled with it; kept per note while Obsidian runs, never written to the
      note; the header's tempo shows it, "80 bpm (60%: 48)". Chosen from a menu on a button in
      the controls, which stay on screen while playing; the tempo fact scrolls away)
- [x] **Decide:** no `tempo` (the button looks disabled and its tooltip says "Add a tempo property
      to use the metronome"; a tap says the same in a notice, since a tablet has no tooltips;
      autoscroll starts without a count-in. The same for a tempo outside 20–400 bpm)
- [x] **Decide:** the click (a short oscillator burst, higher on beat 1; a volume setting; the
      metronome button lights up on each beat, and the count-in shows as large numbers over the
      song)
- [ ] ➕ Spike S3, time-boxed: a Web Audio click in Obsidian on desktop and the Android tablet,
      started from a tap; steady at 60 and 180 bpm for 3 minutes while autoscrolling and while a
      song with 4 tabs draws; the light and the sound together. No-go on Android: the visual
      pulse only there, said in the README
  - [x] Desktop, 2026-12-21 (Mac, Obsidian 1.15.1, sound muted, about a minute at 60 bpm and 25 s
        at 180, autoscrolling, the 4 tabs of Greensleeves redrawn every 2.5 s): clicks exactly on
        the beat and scheduled at least 240 ms ahead; the audio clock 48 ppm off the system's
        (9 ms in 3 minutes); the light within 13 ms of the sound at 60 bpm, 20 ms at 180. Go.
        Obsidian 1.12.4 has no `metronome` icon, so the button falls back to `timer` there
  - [ ] Android tablet, by ear: 3 minutes at 60 and at 180 against an external metronome, on
        speakers and on Bluetooth
- [x] `src/play/metronome/timing.ts`: beats per bar and seconds per beat from `time`, `tempo` and
      practice speed, accents, count-in length, beats to schedule in a window; tests (R27, R28)
- [x] `Metronome`: one shared instance, like `AutoScroller`; lookahead scheduling on the audio
      clock; the window's own `AudioContext`; stops when its song unloads and on plugin unload
      (R28). ➕ Keeps the screen on while it runs, as autoscroll does
- [x] Count-in before `AutoScroller` starts; the controls show it (R27)
- [x] Controls: metronome button, beat light, practice speed
- [x] Commands `toggle-metronome` ("Start or stop metronome"), `practice-slower` and
      `practice-faster`
- [x] Settings "Count-in" and "Metronome volume", through the settings recipe, both paths
- [x] ➕ Setting "Click during count-in" (on by default): off, the count-in shows the numbers and
      the beat light without a sound; a metronome that is on keeps clicking through it
- [x] Dev vault: `tempo` on a 3/4 and a 6/8 song (Amazing Grace, Greensleeves); "Compound time"
      says what it checks; one song without `tempo` (Scarborough Fair)
- [x] ➕ Docs with the code: README, the site's English and Portuguese pages, and the site's
      `obsidian` shim (a menu and two icons)
- [ ] ➕ Portuguese copy reviewed by a native speaker (playing-a-song, settings, song-properties)
- [ ] Exit check, desktop and Android tablet
  - [x] Desktop, 2026-12-21, except by ear: Amazing Grace (3/4) counts 3 and Greensleeves (6/8)
        counts 2, then both scroll on the downbeat, in reading view (Amazing Grace in live
        preview too); a song without `tempo` says why; the metronome stops when its note closes; a
        slowed song prints its plain tempo; both ways of drawing the settings show the new rows
  - [ ] Desktop: 3 minutes by ear against an external metronome
  - [ ] Android tablet

### Phase 18: setlists

**Exit:** on the Android tablet, a 5-song setlist plays from first to last song using only the
controls, with count-in and autoscroll; after restarting Obsidian halfway, it carries on from
that song.

- [ ] **Decide:** how a note is a setlist (recommended: the "Song property" key with the value
      `setlist`, `type: setlist` by default)
- [ ] **Decide:** which links count (recommended: the note's links in order, from
      `metadataCache`; links to notes with a `songsheet` block count, others are skipped and
      listed in a notice, as are links that do not resolve; a song may appear twice)
- [ ] **Decide:** cues (recommended: text after a link on its line, "- [[Song]] capo 2, start
      soft", is shown above the song while it is playing)
- [ ] **Decide:** out of scope for now: a key or capo per setlist entry, moving on by itself when
      a song ends (a "Next: Title" card at the end of the song instead), a setlist view in the
      starter base
- [ ] **Decide:** where the session is kept (recommended: plugin data, setlist path and place, so
      it survives a restart, until "Stop setlist")
- [ ] `src/play/setlist/read.ts`: the entries of a setlist from its links and their lines, with
      skipped entries; tests (R29)
- [ ] `SetlistSession`: start, next, previous, stop, the current entry; opens songs in the same
      leaf (R29)
- [ ] Commands `new-setlist`, `start-setlist` (active setlist note, or a list of setlists; also in
      the file menu), `next-song`, `previous-song`, `stop-setlist`, `add-song-to-setlist`
      (choose a setlist, a link is added at the end through `vault.process`)
- [ ] Controls of the current song: "2 / 8", previous and next; the end-of-song "Next" card; the
      cue
- [ ] Dev vault: a setlist in `Songs/` (or `Setlists/`) with 5 songs, a ukulele song, a cue and
      an unresolved link
- [ ] Exit check, Android tablet

### Phase 19: play view (clean view)

**Exit:** on the Android tablet, in landscape and portrait, light and dark, Greensleeves (4
tabs) and a ukulele song read from a music stand at arm's length; the view is full screen, or
Obsidian's interface is hidden; editing the note on desktop updates the view open there.

- [ ] **Decide:** how it opens (recommended: a "Play" button in the controls and an
      `open-play-view` command; the view takes the note's place in the same leaf, and a close
      button brings the note back)
- [ ] **Decide:** what it shows (recommended: one line with title, artist, key, capo and tuning;
      a strip of chord diagrams and patterns that can be hidden; the sections, tabs and ASCII
      tab; errors as a count that opens the note; no properties, no other note text)
- [ ] **Decide:** text size (recommended: kept per device, not synced, with − and + and pinch;
      ➕ check `app.saveLocalStorage` against `minAppVersion` 1.10.0)
- [ ] **Decide:** layout (one column that scrolls, or columns in landscape filling the screen;
      decides the paging of Phase 20)
- [ ] **Decide:** full screen. ➕ Spike S4: `requestFullscreen` on desktop and on the Android
      tablet; if Android refuses, a body class that hides Obsidian's bars while the view is
      shown, checked against the store guidelines
- [ ] **Decide:** a note with several songs (recommended: the song whose button opened the view;
      the first one from the command)
- [ ] **Decide:** keep the screen on while the view is shown, not only while scrolling (R33)
- [ ] ➕ `refactor(play)`: the render steps of `SongBlock.render` into a shared `renderSong`, so
      the block and the view draw the same way; PDF export unchanged (before/after PNGs from
      `scripts/export-pdf.sh`)
- [ ] `ItemView` of type `songfolio-play`, registered in `main.ts`; redraws on `vault` `modify`
      and `metadataCache` `changed`, keeping the place in the song (R30)
- [ ] Autoscroll, count-in, metronome and setlist controls in a toolbar that hides after a few
      seconds and comes back on a tap; `scrollerOf` knows the view
- [ ] Setlist next and previous change the song inside the view
- [ ] Styles under `.songfolio-play`, following the theme; print untouched
- [ ] Exit check, desktop and Android tablet (R30, R32)

### Phase 20: page turns

**Exit:** a 3-song setlist played start to end on the tablet using only a pedal (or the arrow
keys of a Bluetooth keyboard) and taps; no line is cut between pages; no key reaches the editor
or another view.

- [ ] **Decide:** what a page is (recommended: in one column, the screen less one line, the break
      moved up to a line boundary and never inside a strum or tab block; in columns, the next
      screen of columns)
- [ ] **Decide:** keys (recommended: ArrowRight, ArrowDown, PageDown and Space forward; ArrowLeft,
      ArrowUp and PageUp back, what common pedals send). ➕ Spike S5: Bluetooth keys reach the
      view on Android
- [ ] **Decide:** taps (recommended: the right third forward, the left third back, the middle
      shows the toolbar; the diagram strip and selected text excluded; no swipes)
- [ ] **Decide:** with autoscroll (recommended: a page turn stops it, as scrolling by hand does)
- [ ] **Decide:** where (recommended: the play view only, plus `next-page` and `previous-page`
      commands for hotkeys; past the last page, forward goes to the next song of the setlist)
- [ ] **Decide:** out of scope: half-page turns
- [ ] `src/play/turns/pages.ts`: page starts from the boxes of the song's lines and blocks; tests
      (R31)
- [ ] Keys on the view's window, only while the play view is the active leaf and no input has
      focus; tap zones (R31)
- [ ] A page indicator, "2 / 3"; turns animated briefly, instant with reduced motion
- [ ] Exit check, Android tablet (R31, R32)

### Phase 21: docs, gate and release 1.4.0

**Exit:** 2 weeks of playing from the tablet with play mode and no blocking issue, then `1.4.0`
published.

- [ ] README "Playing a song" rewritten: count-in, metronome and practice speed, setlists, the
      play view, page turns and pedals; the new settings; Limits (full screen on Android, after
      S4; the metronome on Android, after S3)
- [ ] A screenshot of the play view on the tablet
- [ ] ➕ The playground passes on the examples' `tempo`, so its metronome works
- [ ] Gate: 2 weeks of real playing on the tablet; issues found are fixed or written down here
- [ ] `manifest.json` and `package.json` description; release notes; tag `1.4.0` as in Phase 8;
      post in the forum thread

---

## Requirement coverage

| ID  | Requirement                                   | Priority | Phase |
| --- | --------------------------------------------- | -------- | ----- |
| R1  | Render in reading view and live preview       | Must     | 1     |
| R2  | Section titles with pattern name              | Must     | 1, 2  |
| R3  | Header metadata, sounding key                 | Must     | 1, 3  |
| R4  | Chord diagrams, pick a fingering              | Must     | 3     |
| R5  | Every named pattern in the header             | Must     | 2     |
| R6  | Strum SVG                                     | Must     | 2     |
| R7  | Errors for slot count and unknown pattern     | Must     | 2     |
| R8  | `%tab` as tab-only staff with rhythm          | Must     | 4     |
| R9  | `%ascii` styled monospace                     | Must     | 4     |
| R10 | PDF export on desktop                         | Must     | 5     |
| R11 | Import from clipboard                         | Should   | 6     |
| R12 | Template and starter base commands            | Should   | 6     |
| R13 | Transpose                                     | Should   | 7     |
| R14 | Source-mode highlighting                      | Could    | 7     |
| R15 | Autocomplete                                  | Could    | 7     |
| R16 | ASCII → `%tab` conversion                     | Could    | 7     |
| R17 | Autoscroll                                    | Could    | 7     |
| R18 | `instrument` property, default setting        | Must     | 9, 10 |
| R19 | Diagrams, shapes, tuning per instrument       | Must     | 10    |
| R20 | `%tab` in the instrument's strings and tuning | Must     | 10    |
| R21 | Instrument registry                           | Should   | 9     |
| R22 | Workflow knows the instrument                 | Should   | 11    |
| R23 | Baritone ukulele and cavaquinho               | Should   | 12    |
| R24 | ChordPro import, clipboard and files          | Must     | 14    |
| R25 | ChordPro export, clipboard and file           | Must     | 15    |
| R26 | ChordPro round trip                           | Should   | 15    |
| R27 | Count-in before autoscroll                    | Must     | 17    |
| R28 | Metronome, visual pulse, practice speed       | Must     | 17    |
| R29 | Setlists                                      | Must     | 18    |
| R30 | Play view                                     | Must     | 19    |
| R31 | Page turns by pedal and tap                   | Must     | 20    |
| R32 | Play mode on Android tablet and phone         | Must     | 17–20 |
| R33 | Screen stays on in the play view              | Should   | 19    |

Non-functional requirements and where they are checked:

- Runs on Android, no Node/Electron APIs outside desktop-only PDF code: every phase (step 4 of
  "How to work a phase"), S1, Phase 5
- 4 tab blocks under 1 second on the tablet: S1, Phase 4 exit
- Follows the theme on screen, own light style in print: Phases 1–4, Phase 5
- Store guidelines from day one: every phase, Phase 8 review
