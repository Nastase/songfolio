---
title: Playing a song
description: 'Autoscroll a song while you play, with a count-in and a metronome at its `tempo`, and slow it all down to practise. The screen stays on while it scrolls.'
group: library
order: 5
---

## Autoscroll

Start it with the play button at the top right of the song, or with **Start or stop autoscroll**.

- It first brings the song's first section to the top of the screen, past the header, then plays from there. A song you are already into carries on where it is.
- With a `duration` [property](../song-properties/) (`3:45`), the song scrolls to its end in that time.
- Without one, it scrolls at the **Autoscroll speed** of the [settings](../settings/): lines per minute, 30 by default.
- Scrolling yourself, or the end of the song, stops it. The screen stays on while it scrolls.

## Count-in

A song with a `tempo` counts one bar, with a click and large numbers, and starts scrolling on the next beat 1. The **Count-in** [setting](../settings/) makes it two bars, or none, and **Click during count-in** makes it silent, with the numbers and the beat light only. Stopping autoscroll during the count cancels it.

## Metronome

Turn it on with the metronome button, or with **Start or stop metronome**.

- It clicks at the song's `tempo` until you stop it, whether the song scrolls or not, with a higher click on beat 1. The button lights up on every beat.
- When it is already on, the count-in follows its beat.
- `tempo` counts the beats of the time signature: quarter notes in 3/4 and 4/4, 8th notes in 5/8 and 7/8, and dotted quarters in 6/8, 9/8 and 12/8, so 6/8 at 60 clicks twice a bar.
- It plays from 20 to 400 bpm. Without a `tempo` there is no metronome or count-in.

## Practice speed

The gauge button, or **Practice slower** and **Practice faster**, slows the metronome, the count-in and autoscroll together: from 100% down to 50% in steps of 5. The header shows it beside the tempo, "80 bpm (60%: 48)". It is kept for each note until Obsidian closes, and never written to the note.

## Controls that stay in reach

The buttons stay at the top of the screen while you scroll through the song, so you can start from the lyrics. On a phone or tablet, the commands can also go on the mobile toolbar.

See it running on the [features page](../../features/#autoscroll).

## Before you play

- [Transpose](../transposing/) the song, or move the capo and keep the sound, to fit your voice or your shapes.
- Pick a fingering for a hard chord: click its [diagram](../chord-diagrams-and-shapes/#picking-another-fingering).
- For a binder or a music stand, [print the song](../printing-a-song/) to PDF.
