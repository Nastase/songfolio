---
title: Importing a song
description: 'Copy a song from Ultimate Guitar or Cifra Club, or ChordPro, and run **Import song from clipboard**. Songfolio makes a note with its properties and a `songsheet` block.'
group: library
order: 2
---

## From the clipboard

Copy the whole song from the site, from the title to the last line, then run **Import song from clipboard**. The same command reads ChordPro: see [ChordPro](../chordpro/).

The dialog shows the pasted text, the title, artist and instrument it found (change them if they are wrong) and what it read: key, capo, tuning, sections, tabs. When the clipboard cannot be read, as can happen on Android, paste into the box.

## What is read

- Title, artist, key, capo, tuning, tempo and difficulty are read when the page shows them.
- The instrument is the one the paste names: an Ultimate Guitar "Ukulele Chords" page, a tuning only one instrument has (`G C E A`), or the instrument's name above the song. Otherwise it is the default instrument. The tuning is read for that instrument, so `Low G` becomes `G3 C4 E4 A4`.
- Sections are kept as written; a label alone on a line, such as `Chorus:`, becomes a section.
- Pasted ASCII tab goes into `%ascii` boxes, one per system, with the chord or label line just above it, so the chords stay over their columns.

## Check it once

The song is copied as it is otherwise. Read it through once: a lyric line read as chords takes `%t` at its end, a chord line read as lyrics takes `%c`. See [chords and lyrics](../chords-and-lyrics/#when-the-guess-is-wrong).

## Converting ASCII tab

**Convert ASCII tab to %tab** turns the ASCII tab at the cursor (an `%ascii` box or tab lines) into a `%tab` block below it, keeping the original. ASCII tab has no rhythm, so every beat starts as an 8th note: fill in the durations, then delete the `%ascii` box. Frets, chords, bar lines, `h` `p` `/` `\` `b` `~` `x` and chord names above the tab are kept. See [ASCII tab](../ascii-tab/) and [tablature](../tablature/).
