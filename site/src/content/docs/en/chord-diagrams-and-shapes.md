---
title: Chord diagrams and shapes
description: 'The song header shows a diagram for every chord in the song. Click one to pick another fingering, or write your own with `%shape`.'
group: writing
order: 4
---

```songsheet focus=diagrams
[Verse]
C       G       Am      F
```

## Diagrams in the header

The header shows a diagram for every chord of the chord lines and inline chords, in standard fingerings for the song's [instrument](../instruments/), from a built-in library. A chord the library does not know gets a placeholder. A song with no chord lines shows the chords named in its tabs instead.

## Picking another fingering

Click a diagram to see the other fingerings of that chord, and pick one: Songfolio writes a `%shape` line at the top of the block, used on screen and in the PDF.

> [!NOTE]
> On this site the shapes open, but picking one cannot change a note. In Obsidian it writes the `%shape` line for you.

## Writing a shape

`%shape <chord> <frets>` can also be written by hand, one fret per string:

- On guitar, frets run from the low E string to the high E string, separated by spaces (`x 3 2 0 1 0`, `8 10 10 9 8 8`) or one character per string (`x32010`).
- `x` mutes a string, `0` leaves it open, and frets go up to 24.
- Other instruments take their own string order and highest fret: see [instruments](../instruments/).
- The chord name must match the song's chord exactly: a shape for `F` is not used for `Fmaj7`.

```songsheet focus=diagrams
%shape F 1 3 3 2 1 1
%shape G 3x0003

[Verse]
C       G       Am      F
```

## When you transpose

A `%shape` follows its chord when you [transpose](../transposing/): a barre shape moves up or down the neck, and a shape with open strings goes back to the library fingering.
