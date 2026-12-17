---
title: Strumming patterns
description: 'Define a pattern once, usually at the top of the block, then give it to sections with `%strum`. Every pattern is drawn in the song header, checked against the time signature.'
group: writing
order: 3
---

```songsheet focus=strumming
%pattern Ballad 8: d.d. dudu

[Verse]
%strum Ballad
C                  G
First lyric line here
```

## Defining a pattern

`%pattern <name> <grid>: <slots>` defines a pattern. The grid is `8` or `16`, the note value of one slot. Spaces between slots are ignored, so you can write them in groups of 4.

| Slot | Meaning |
| --- | --- |
| `d` | Down stroke |
| `u` | Up stroke |
| `x` | Muted stroke, in the direction of its slot: down on the beat (and on the `&` of the 16 grid), up between |
| `.` or `-` | No stroke; the hand keeps moving |
| `D` `U` `X` | The same stroke, accented |
| `\|` | End of a bar (optional, checked) |

A pattern can be defined anywhere in the block, usually at the top. Pattern names match in any case and may hold spaces, but not `+`.

```songsheet focus=strumming
%pattern Push 16: D.du .udu x.du .udu
%pattern Two bars 8: d.du .udu | d.d. d.d.
```

## Checked against the time signature

A pattern fills whole bars: 2 slots per beat on the 8 grid and 4 on the 16 grid, so a 4/4 bar is 8 or 16 slots. Any n/4 time from the [`time` property](../song-properties/) is checked, 4/4 when it is empty.

```songsheet focus=strumming time=3/4
%pattern Waltz 8: D.du du
```

Other time signatures, such as 6/8, draw the pattern without checking it, with a note on the block.

> [!WARNING]
> A pattern with the wrong number of slots is listed at the top of the block with its line. The rest of the song is still drawn.

```songsheet focus=strumming
%pattern Short 8: d.du .ud
```

## Giving a section a pattern

- `%strum <name>` on the line after a section header gives the section its pattern, named beside its title.
- Later in a section, it changes the pattern from that line on.
- Add `+draw` to draw the pattern in the section as well: `%strum Ballad +draw`.

```songsheet
%pattern Ballad 8: d.d. dudu
%pattern Push 8: d.du .udu

[Verse]
%strum Ballad
C                  G
First lyric line here
%strum Push +draw
F                            G
Second lyric line
```
