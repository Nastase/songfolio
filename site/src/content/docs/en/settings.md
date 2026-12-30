---
title: Settings
description: 'Songfolio''s settings, in **Settings → Songfolio**, and what each one does.'
group: reference
order: 3
---

## Every setting

| Setting | Default | What it does |
| --- | --- | --- |
| Code block name | `songsheet` | The code block language Songfolio draws; reload the plugin after changing it |
| Default instrument | Guitar | The instrument of songs whose `instrument` property is empty, and the first choice of **New song** and the importer |
| Lyrics font | Monospace | Monospace keeps the spacing as typed; the theme text font also keeps chords over their words |
| Space after lyric lines | On | Half a line after each lyric line, apart from the next chords |
| Autoscroll speed | 30 | Lines per minute, for songs without `duration` |
| Count-in | 1 bar | Bars counted before autoscroll starts, for songs with a `tempo`: off, 1 or 2 |
| Click during count-in | On | Off, the count-in is silent: the numbers and the beat light only |
| Metronome volume | 60 | Volume of the clicks; at 0 only the beat light and the numbers show |
| Song folder | `Songs` | Where new and imported songs and the starter base go |
| Song property | `type: song` | Given to every new and imported song; the base lists the notes that have it |
| Song template | none | A note whose properties are added to new and imported songs |
| ChordPro export folder | none | Where **Export song as ChordPro file** saves; next to the note when empty |

## Code block name

Change it if another plugin already draws `songsheet` blocks. Songs written with the old name are not drawn until they use the new one.

## Lyrics font

With **Monospace**, every character is as wide as the next, so chords stay over the column they were typed at, as in the source. With the theme's text font, the lyrics read like the rest of your notes, and Songfolio still keeps each chord over its word.

## Song folder, property and template

The last three settings shape the [song library](../song-library/): where new songs go, how the base finds them, and which extra properties they get.
