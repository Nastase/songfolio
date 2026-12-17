---
title: Transposing
description: 'Move a song up or down a semitone, switch sharps and flats, or move the capo and keep the sound. Chords keep their columns over the lyrics.'
group: library
order: 4
---

## The commands

These commands work on the song under the cursor, or on every song in the note in reading view:

- **Transpose up a semitone** and **Transpose down a semitone** move every chord, and the `key` property with them. Chords are spelled like the new key: sharps in sharp keys (G, D, A…), flats in flat keys (F, Bb, Eb…). Chords keep their columns over the lyrics.
- **Switch sharps and flats** writes the chords and the key the other way (F# ↔ Gb).
- **Raise capo, keep the sound** and **Lower capo, keep the sound** move the capo by one fret and the chords the other way, so the song sounds the same with easier or different shapes.

The **−** and **+** buttons at the top right of the header transpose that song down or up a semitone, like the commands, in reading view and live preview. On a phone or tablet, the other commands can go on the mobile toolbar.

## Before and after

A song in G:

```songsheet key=G
[Chorus]
      G          C    G
Swing low, sweet chariot
                       D
Comin' for to carry me home
```

Transposed up two semitones, to A:

```songsheet key=A
[Chorus]
      A          D    A
Swing low, sweet chariot
                       E
Comin' for to carry me home
```

## What moves and what stays

- Tab (`%tab`, `%ascii`) is never transposed.
- A [`%shape`](../chord-diagrams-and-shapes/) follows its chord: a barre shape moves up or down the neck, a shape with open strings goes back to the library fingering.
- In live preview, one undo brings back the block and the key.

> [!NOTE]
> On this site the **−** and **+** buttons cannot change a note, so they show a notice instead. In Obsidian they rewrite the block.
