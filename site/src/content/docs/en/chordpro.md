---
title: ChordPro
description: 'ChordPro is the plain-text format most chord apps read and write. Songfolio imports it as an ordinary `songsheet` block, and exports a song back to it.'
group: library
order: 3
---

The apps and tools that use it include OnSong, SongbookPro, the ChordPro program and many song sites. Songfolio uses it to exchange songs: an imported song becomes chords over lyrics, and the block stays the one source of the song.

## Importing ChordPro

- **Import song from clipboard** recognises ChordPro by its `{…}` directive lines and inline chords, such as `Swing [G]low`, and the dialog says "Read as ChordPro".
- **Import ChordPro files** opens the file picker for `.cho`, `.chordpro`, `.chopro`, `.crd` and `.pro` files; pick several at once. On Android the picker greys out files of unknown types, so there any file can be picked. Files that are not UTF-8 are read as Windows-1252.
- A paste or file holding several songs (`{new_song}`) makes one note per song, named "Artist - Title". Each song is a row in the dialog with its own instrument.
- The dialog lists what is left out before you import, such as "Left out: 2 font, size or colour directives, 1 image".

This ChordPro:

```text
{title: Swing Low, Sweet Chariot}
{artist: Traditional}
{key: G}
{start_of_chorus}
Swing [G]low, sweet [C]chari[G]ot,
Comin' for to carry me [D]home
{end_of_chorus}
{comment: Verse 1}
I [G]looked over Jordan and [C]what did I [G]see
{chorus}
```

becomes a note with `title`, `artist` and `key` properties, and this block:

```songsheet title="Swing Low, Sweet Chariot" artist=Traditional key=G
[Chorus]
      G          C    G
Swing low, sweet chariot,
                       D
Comin' for to carry me home

[Verse 1]
  G                      C          G
I looked over Jordan and what did I see

[Chorus] (repeat)
```

### The instrument

The instrument is the one the song names: `{meta: instrument ukulele}`, a tuning in `{meta: tuning …}` that only one instrument has, instrument selectors such as `{define-ukulele: …}`, or the string count of its `{define}` lines. Otherwise it is the default instrument, and you can change it in the dialog.

### What becomes what

| ChordPro | Songfolio |
| --- | --- |
| `title` (`t`), `artist`, `key`, `capo`, `tempo`, `time`, `duration` | The properties of the same names. `subtitle` (`st`) is the artist when there is no `artist`. |
| `{meta: instrument …}`, `{meta: tuning …}`, `{meta: difficulty …}` | `instrument`, `tuning`, `difficulty` |
| `{tag: …}` | `tags` |
| Other metadata, such as `composer`, `album`, `year`, or another `{meta: name …}` | A note property of the same name; a list when repeated. |
| Inline chords, `Swing [G]low` | Chords over lyrics. Where two chords would touch, the lyric gets spaces, so each chord stays over its syllable. |
| Annotations, `[*Rit.]` | Words on the chord line |
| `{start_of_verse}`, `_chorus`, `_bridge`, and other `{start_of_…}` | `[Verse]`, `[Chorus]`, `[Bridge]`, or the label: `{start_of_verse: Verse 2}` is `[Verse 2]`. |
| `{comment: Intro}` that names a section | `[Intro]`; another comment becomes a lyric line in parentheses. |
| `{chorus}` | `[Chorus] (repeat)` |
| `{define: …}`, `{chord: …}` | `%shape`, when the shape fits the instrument |
| `{start_of_tab}` | An `%ascii` box, as written |
| `{start_of_grid}` | A chord line ending in `%c` |
| `{transpose: n}` | Applied to the chords and the key |
| `#` comment lines, directives for another instrument | Left out |

Left out and listed in the dialog: font, size and colour directives, page layout (`{columns}`, `{new_page}`), images, the `abc`, `ly` and `svg` blocks, directives for another instrument, a second `key`, `time` or `tempo` (a change in the song), and shapes that do not fit the instrument.

## Exporting ChordPro

- **Copy song as ChordPro** puts the song on the clipboard, to paste into another app.
- **Export song as ChordPro file** writes "Artist - Title.cho" next to the note, or in the **ChordPro export folder** of the [settings](../settings/); exporting again replaces it. Obsidian lists `.cho` files only with **Detect all file extensions** on (**Settings → Files and links**), so the notice gives the file's path.

Both commands export the song under the cursor in live preview or source mode, otherwise every song in the note, separated by `{new_song}`. Each song takes the note's properties.

| Songfolio | ChordPro |
| --- | --- |
| `title`, `artist`, `key`, `capo`, `tempo`, `time`, `duration` | The directives of the same names |
| `instrument`, `tuning`, `difficulty` | `{meta: instrument guitar}` and so on |
| `[Verse]`, `[Chorus]`, `[Bridge]`, also in Portuguese (`[Refrão]`, `[Ponte]`) | `{start_of_verse: Verse}` … `{end_of_verse}`, and the chorus and bridge environments |
| Other sections, such as `[Intro]` or `[Solo] (fast)` | `{comment: Intro}`, with the section's note |
| An empty `[Chorus] (repeat)` | `{chorus: Chorus}` |
| A section holding only a tab | `{start_of_tab: Solo}` |
| Chords over lyrics | Inline chords at the chord's column |
| A chord line alone | `[C]   [G]`; other words, such as `x4`, become annotations, `[*x4]`. |
| `%shape C x32010` | `{define: C base-fret 1 frets x 3 2 0 1 0}`; on other instruments `{define-ukulele: …}` and so on, so an app set up for guitar leaves them out. |
| `%ascii` | `{start_of_tab}` … `{end_of_tab}` |
| `%tab` | ASCII tab in `{start_of_tab}`: one column per beat, with bar lines and chord names. The rhythm is lost. |
| `%pattern`, `%strum` | `{x_songfolio_pattern: …}`, `{x_songfolio_strum: …}` |

### A round trip keeps the song

Directives starting with `x_` are for Songfolio only, and other programs ignore them. Songfolio writes them so that importing an export gives back the same song, strumming and section notes included. The only loss is the rhythm of `%tab` blocks, which come back as `%ascii` boxes.
