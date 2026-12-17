---
title: Sections
description: 'Split a song into verses, choruses and the rest with `[Name]` on a line of its own. A section can carry a note, and a strumming pattern.'
group: writing
order: 2
---

## Starting a section

`[Name]` alone on a line starts a section: `[Verse 1]`, `[Chorus]`, `[Bridge]`. The name is drawn as the section's title. Text after it is a note shown beside the title: `[Intro] (fingerpicked)`.

```songsheet
[Intro] (fingerpicked)
G  C  G  D

[Verse 1]
G             G7      C        G
Amazing grace! How sweet the sound

[Chorus] (twice)
C                G
Was blind, but now I see
```

Lines before the first section header belong to a section with no title.

## What is not a section

A section header is the bracketed name alone, or followed only by a note. Anything else on the line keeps it a chord or lyric line:

- `[Intro] C G D` stays a chord line.
- `[Am] words` is a lyric line with an [inline chord](../chords-and-lyrics/#inline-chords).

## Sections and strumming

`%strum <name>` on the line after a section header gives the section its strumming pattern, named beside its title. See [strumming patterns](../strumming-patterns/#giving-a-section-a-pattern).

When a song is exported to [ChordPro](../chordpro/), verses, choruses and bridges become ChordPro's own environments, in English or Portuguese (`[Refrão]`, `[Ponte]`); other sections become comments.
