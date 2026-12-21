---
title: Song properties
description: 'The song header is built from the note''s properties. None is required; the title defaults to the note''s name.'
group: reference
order: 1
---

```songsheet focus=song title="Scarborough Fair" artist=Traditional key=Am capo=2 tempo=100 time=3/4 duration=2:50 difficulty=intermediate
%pattern Waltz 8: D.du du

[Verse 1]
%strum Waltz
Am            G       Am
Are you going to Scarborough Fair?
```

## Every property

| Property | Example | In the header | Notes |
| --- | --- | --- | --- |
| `title` | Scarborough Fair | Yes | The note's name when empty |
| `artist` | Traditional | Yes | |
| `instrument` | ukulele | Yes | See [instruments](../instruments/); the **Default instrument** of the [settings](../settings/) when empty |
| `key` | Am | Yes | The key of the chord shapes; the header adds the sounding key, from `capo` and `tuning` |
| `capo` | 2 | Yes | 0 or empty for no capo |
| `tuning` | `E A D G B E` | Yes | One note per string, in the instrument's string order, also `EADGBE`, or a name: see [instruments](../instruments/). The instrument's standard tuning when empty. Tabs use it too |
| `tempo` | 100 | Yes | In bpm, counting the beats of `time`; for the [metronome](../playing-a-song/#metronome) and the count-in |
| `duration` | `3:45` | Yes | For [autoscroll](../playing-a-song/) |
| `time` | 3/4 | | Time signature for [strumming patterns](../strumming-patterns/), tabs and the metronome; 4/4 when empty |
| `difficulty` | intermediate | Yes | |
| `status` | learning | | `to_start`, `learning`, `polishing` or `learned`, for the [song library](../song-library/) |
| `started`, `learned` | 2026-11-10 | | Dates, for the song library |
| `source` | a link | | |
| `tags` | genre/folk | | |

## In a note

Properties go at the top of the note, as in any Obsidian note. **New song** fills them all in for you:

````markdown
---
title: Scarborough Fair
artist: Traditional
instrument: guitar
key: Am
capo: 2
tuning: E A D G B E
tempo: 100
duration: 2:50
time: 3/4
difficulty: intermediate
status: learning
started: 2026-11-10
learned:
source:
tags:
  - genre/folk
---

```songsheet
…
```
````

Properties are never printed, but the header shows the ones it uses. See [printing a song](../printing-a-song/).

## Property types

Bases sorts and filters by property type. Songfolio gives the song properties their types the first time it creates a song or the base, if they have none yet: `capo` and `tempo` are numbers, `started` and `learned` dates, `tags` tags, the rest text (`duration` too: write it as `3:45`).

If a property already had another type, change it in the Properties view: click its icon and pick the type.
