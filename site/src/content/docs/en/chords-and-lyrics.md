---
title: Chords and lyrics
description: 'Write chords on their own line over the lyrics, as in any chord sheet, or inline in the lyrics with `[Am]`. Songfolio keeps every chord over its syllable.'
group: writing
order: 1
---

## Chord lines and lyric lines

A line is a **chord line** when more than half of its words are chords or rhythm marks (`|`, `/`, `%`, `N.C.`); any other line is lyrics. A chord line is drawn over the lyric line below it, each chord over the column it is written at. A tab character counts as 4 columns.

```songsheet
[Verse 1]
G             G7      C        G
Amazing grace! How sweet the sound
G                         D
That saved a wretch like me
```

A chord line with no lyrics under it, such as an intro, is drawn on its own:

```songsheet
[Intro]
| G  | C  G | D7 | G  |
```

## When the guess is wrong

End a line with `%c` to make it a chord line, or with `%t` to make it lyrics. The marker is not drawn.

The lyric below is mostly letters that are also chord names, so it would be read as chords; in the last line the commas keep the words from being read as chords, so it would be lyrics:

```songsheet
[Verse]
G             C        G
A B C D E F G, H I J K %t
Em, C, D %c
```

## Inline chords

`[Am]` inside a lyric line is an **inline chord**, drawn above that point of the line. Text after the chord inside the brackets stays with it: `[F# softly]`.

```songsheet
[Chorus]
Swing [G]low, sweet [C]chari[G]ot
Comin' for to carry me [D]home
```

A line such as `[Am] words` stays a lyric line with an inline chord; `[Verse]` alone on a line starts a [section](../sections/).

## Chord symbols

Chord symbols start with an uppercase root, `A` to `G`, with `#` or `b`. Pop and jazz spellings and the Brazilian cifra are read:

`Am7`, `D/F#`, `Cmaj7`, `C-7`, `CΔ`, `C°7`, `Cø`, `G7(b9)`, `C6/9`, `C7M`, `C7(4/9)`, `Bm7(5-)`

Words such as `a`, `am` or `Go` stay lyrics.

## Other words on a chord line

Other words on a chord line, such as `x4` or `(riff)`, are kept where they are:

```songsheet
[Intro]
G  C  G  D  x2
```

A shape written after a chord, as in `C[x32010]`, is not used: give the fingering with [`%shape`](../chord-diagrams-and-shapes/).
