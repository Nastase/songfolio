---
title: Song library
description: 'Keep your songs in a folder and see them in an Obsidian base, by what you are learning, by artist or by instrument. Three commands set it up.'
group: library
order: 1
---

## The commands

New and imported songs go in the **Song folder** of the [settings](../settings/) (`Songs` by default), named "Artist - Title".

- **New song** asks for the title, artist and instrument (the default instrument first), then creates a note with every [song property](../song-properties/) filled in, the tuning being the instrument's standard, and an empty `songsheet` block.
- **Create starter songs base** creates `Songs.base` in the song folder with the views "Learning now", "To start", "By artist", "By instrument" and "Learned". An existing `Songs.base` is opened unchanged.
- **Import song from clipboard** reads a song copied from Ultimate Guitar or Cifra Club, or ChordPro. See [importing a song](../importing-a-song/) and [ChordPro](../chordpro/).
- **Import ChordPro files** reads one or more ChordPro files, making one note per song.

## How the base finds songs

Every new and imported song gets the **Song property** of the settings (`type: song` by default), which is how the base finds songs: give your existing songs the same property to list them. `status` takes `to_start`, `learning`, `polishing` or `learned`.

````markdown
---
type: song
status: learning
---
````

### Songs from Songfolio 1.1

Songfolio 1.1 gave songs `type: guitar_song`, and keeps doing so where you had changed any setting. A base made by **Create starter songs base** lists songs with either value. A `Songs.base` made by 1.1 lists `guitar_song` only. To see new songs in it too, rename it and run the command again for a new one, or, in a text editor, change its line

```text
- note.type == "guitar_song"
```

to

```text
- note.type == "song" || note.type == "guitar_song"
```

## Your own properties

To add your own properties, point **Song template** at a note: its properties are added to every new and imported song, and its values replace the defaults. `{{title}}`, `{{date}}` and `{{time}}` in its text values are filled in, also with a format: `{{date:YYYY-MM-DD HH:mm}}`. Only the properties are used, not the note's text.

````markdown
---
added: "{{date}}"
book: Campfire songs
---
````

## Property types

Bases sorts and filters by property type. Songfolio gives the song properties their types the first time it creates a song or the base, if they have none yet; see [song properties](../song-properties/#property-types).
