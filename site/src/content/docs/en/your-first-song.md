---
title: Your first song
description: 'A song is one `songsheet` code block in a note. Start with the **New song** command, or paste a chord sheet you already have.'
group: getting-started
order: 2
---

## Start from a command

Open the command palette and run **New song**. It asks for the title, the artist and the instrument, then creates a note in your song folder with every [song property](../song-properties/) filled in and an empty `songsheet` block, ready to write in.

## Or paste a chord sheet

A plain song is chord lines over lyric lines, so a chord sheet you already have works as it is. Put it in a code block named `songsheet`:

````markdown
```songsheet
[Verse]
C                  G
First lyric line here
F                            G
Second lyric line
```
````

Switch to reading view, or move the cursor out of the block in live preview, and Songfolio draws it:

```songsheet focus=song title="My first song"
[Verse]
C                  G
First lyric line here
F                            G
Second lyric line
```

The header shows the title (the note's name when there is no `title` property) and a diagram for every chord. A song copied from Ultimate Guitar or Cifra Club, or written in ChordPro, can also be [imported](../importing-a-song/) with its properties.

## What a block can hold

Everything beyond chords and lyrics is a line that starts with `%`. This song uses most of them:

```songsheet stack
%pattern Ballad 8: d.d. dudu
%pattern Push 16: D.du .udu x.du .udu
%shape F 1 3 3 2 1 1

[Intro] (fingerpicked)
%strum Ballad
C  G  F  G

[Verse]
%strum Ballad
C                  G
First lyric line here
F                            G
Second lyric line
%strum Push
A line with [Am]inline [F]chords

[Solo]
%tab
:8 8.3{h} 10.3{v} 10.3 8.3 6.3
%endtab

[Outro]
%ascii
e|-----------------|
B|--9/11-11--------|
%endascii
```

Each part has its own page: [chords and lyrics](../chords-and-lyrics/), [sections](../sections/), [strumming patterns](../strumming-patterns/), [chord diagrams and shapes](../chord-diagrams-and-shapes/), [tablature](../tablature/) and [ASCII tab](../ascii-tab/).

## Help while you type

In source mode, and in live preview while the cursor is in the block:

- **Autocomplete:** type `%` at the start of a line for the directives (`%tab` and `%ascii` add their end line), after `%strum ` for the song's patterns and `+draw`, after `%shape ` for its chords with the library fingering, and ` %` at the end of a line for `%c` and `%t`.
- **Highlighting:** directives, section headers, chords and tab in the theme's code colours.

> [!NOTE]
> The block's name, `songsheet`, can be changed in the [settings](../settings/), for example if another plugin already uses it.
