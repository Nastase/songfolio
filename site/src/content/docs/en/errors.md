---
title: Errors
description: 'When something in a block cannot be read, Songfolio lists it at the top of the song with its line, and still draws the rest.'
group: writing
order: 7
---

## Listed at the top, with the line

Problems are listed at the top of the block with their line number. The rest of the song is still drawn, so a typo never hides a song you are about to play.

```songsheet focus=song title="A song with mistakes"
%pattern Waltz 8: d.du d.du d
%chrods G C

[Verse]
%strum Ballad
C                 G
First lyric line here
```

## What is reported

- An unknown directive, such as `%chrods`, or an unknown `%strum` option.
- A `%strum` naming a pattern that is not defined.
- A [pattern](../strumming-patterns/) with the wrong number of slots, a grid other than 8 or 16, or a symbol that is not a stroke.
- A `%tab` without `%endtab`, or an `%endtab` without `%tab`.
- A [`%shape`](../chord-diagrams-and-shapes/) with the wrong number of strings (5 on a guitar), a character that is not a fret, or a fret too high for the instrument.
- A [tab](../tablature/) setting for the whole score, such as `\title`, and a note on a string the instrument does not have.
- An [`instrument`](../instruments/) Songfolio does not know: the song is shown for the default instrument.

## When a song does not come out right

Most surprises are a line read the wrong way: a lyric line read as chords, or the other way round. End the line with `%t` or `%c` to say which it is; see [chords and lyrics](../chords-and-lyrics/#when-the-guess-is-wrong).

For a chord sheet that still does not come out right, open a [GitHub issue](https://github.com/Nastase/songfolio/issues) with the block.
