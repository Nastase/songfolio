---
title: ASCII tab
description: 'Plain text tab, kept exactly as typed in a monospace box. Use it for tab copied from elsewhere, or convert it to a `%tab` block with rhythm.'
group: writing
order: 6
---

```songsheet stack
[Outro]
%ascii
e|-----------------|
B|--9/11-11--------|
G|-----------10----|
%endascii
```

## The `%ascii` box

`%ascii` … `%endascii` holds plain ASCII tab, shown in a monospace box that never wraps and scrolls sideways on narrow screens. Nothing inside it is read as chords, lyrics or sections.

## Without the directive

Raw tab lines that follow each other, such as `e|--3--|`, get the same box without the directive:

```songsheet stack
[Riff]
e|-------0---|
B|-----1---1-|
G|---2-------|
```

## Converting to tab

**Convert ASCII tab to %tab** turns the ASCII tab at the cursor (an `%ascii` box or tab lines) into a `%tab` block below it, keeping the original. ASCII tab has no rhythm, so every beat starts as an 8th note: fill in the durations, then delete the `%ascii` box.

Frets, chords, bar lines, `h` `p` `/` `\` `b` `~` `x` and chord names above the tab are kept.

When a song is [imported](../importing-a-song/), its ASCII tab goes into `%ascii` boxes, one per system, with the chord or label line just above it.
