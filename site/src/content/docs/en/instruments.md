---
title: Instruments
description: 'A song is for one instrument, guitar, ukulele, baritone ukulele or cavaquinho, named by its `instrument` property. The instrument sets the chord diagrams, the shapes and the tab staff.'
group: reference
order: 2
---

## The four instruments

When the `instrument` property is empty, the **Default instrument** of the [settings](../settings/) is used, which is guitar until you change it, so songs written before Songfolio 1.2 stay guitar songs. The instrument sets the chord library and the diagrams, the string count of `%shape`, the standard `tuning` and the `%tab` staff. Lyrics, strumming, transpose, autoscroll and PDF export work the same for every instrument.

| Instrument | `instrument` | Strings, as in `%shape` | Standard tuning | Tuning names | Frets |
| --- | --- | --- | --- | --- | --- |
| Guitar | `guitar`, `violão` | 6, low E to high E | E A D G B E | standard, drop D, half step down, Eb standard, whole step down, D standard, open D, open G | 24 |
| Ukulele (soprano, concert, tenor) | `ukulele`, `uke` | 4, G to A | G C E A, high G | standard, high G, low G (`G3 C4 E4 A4`), D tuning (A D F# B) | 19 |
| Baritone ukulele | `baritone ukulele`, `baritone uke` | 4, low D to high E | D G B E | standard | 19 |
| Cavaquinho | `cavaquinho`, `cavaco` | 4, low D to high D | D G B D | standard, samba, Portuguese (C G A D) | 17 |

The C chord, as a `%shape`: `x 3 2 0 1 0` on guitar, `0 0 0 3` on ukulele, `2 0 1 0` on baritone ukulele and `2 0 1 2` on cavaquinho.

```songsheet focus=diagrams instrument=ukulele
%shape D 2 2 2 5

[Chorus]
C                  G
Oh, Susanna, oh don't you cry for me
                                    D            G
For I come from Alabama with my banjo on my knee
```

## Tunings

- **Low G:** a ukulele in `G3 C4 E4 A4` (or `low G`) keeps the same chord shapes; only the `%tab` staff sounds the G an octave lower.
- **Tunings that move every string:** in a tuning such as ukulele D tuning, or Eb standard on guitar, chords keep the names of their shapes and the header adds the sounding key, as a capo does.
- **Other tunings** are written as notes. A tuning that is another instrument's standard takes that instrument's fingerings: a cavaquinho in `D G B E` shows baritone ukulele diagrams. Otherwise the standard fingerings are moved to fit, as for drop D.

```songsheet focus=diagrams instrument=cavaquinho tuning="C G A D"
[Verse]
C       G       Am      F
```

## Slash chords

Ukulele, baritone ukulele and cavaquinho leave the bass note to others, so `D/F#` shows the D fingerings and keeps its name. Guitar has its own slash-chord fingerings.

## Chord libraries

The cavaquinho library has fewer chord types than the others (no 9ths, augmented or 6/9 chords, for example); such a chord gets a placeholder until you give it a `%shape`. The baritone ukulele fingerings are the ukulele's, with each chord name moved up a fifth: the ukulele C shape is the baritone G.

```songsheet focus=diagrams instrument="baritone ukulele"
[Verse]
G       D       Em      C
```
