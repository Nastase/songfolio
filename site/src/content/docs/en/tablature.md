---
title: Tablature
description: 'Write tab with rhythm between `%tab` and `%endtab`, in alphaTex. alphaTab draws it as a tab staff for the song''s instrument and tuning.'
group: writing
order: 5
---

```songsheet stack
[Solo]
%tab
:8 8.3{h} 10.3{v} 10.3 8.3 6.3 8.3 10.3 r
%endtab
```

## Beats in alphaTex

`%tab` … `%endtab` holds the beats of a tab in [alphaTex](https://alphatab.net/docs/alphatex/introduction), which [alphaTab](https://alphatab.net) draws as a tab staff with rhythm. Songfolio adds the track, the staff and the tuning from the [`instrument` and `tuning` properties](../song-properties/), so the block holds only beats:

```text
:8 0.5 2.4 2.3 | :4 3.6{ch "G"} 0.4
```

- `:8` and `:4` set the duration of the beats that follow: an 8th note, a quarter note.
- A beat is `fret.string`, such as `2.4`: fret 2 on string 4. `r` is a rest.
- `|` ends a bar.
- Effects go in braces after the note: `{h}` hammer-on or pull-off, `{v}` vibrato, and more in alphaTex's own docs.

## Strings

String 1 is the top line of the staff, the highest string: the high E on guitar, the A on ukulele. A ukulele's fourth string, the G, is high unless the tuning is low G; see [instruments](../instruments/).

## Chord names over the tab

`{ch "Am"}` on a beat writes the chord name above it. A song with no chord lines shows these chords as [diagrams](../chord-diagrams-and-shapes/) in its header.

```songsheet stack focus=song title="Tab with chords"
[Intro]
%tab
:8 0.5{ch "Am"} 2.4 2.3 1.2 0.5 2.4 2.3 1.2 | 3.6{ch "G"} 0.4 0.3 0.2 3.6 0.4 0.3 0.2
%endtab
```

## Settings inside a tab

Bar settings such as `\ts` (time signature), `\tempo`, `\section` and repeats can be used. Settings for the whole score, track or staff (`\title`, `\track`, `\tuning`, `\capo`, `\transpose`…) cannot: Songfolio sets those itself, so their line is left out, with an [error](../errors/).

## Drawn when seen

A tab is drawn when it scrolls into view, so long songs open quickly. Tabs are never [transposed](../transposing/).

To turn an ASCII tab into a `%tab` block, see [ASCII tab](../ascii-tab/#converting-to-tab).
