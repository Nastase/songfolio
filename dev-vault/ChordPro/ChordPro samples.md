# ChordPro samples

The three `.cho` files in this folder, as text: Obsidian Sync does not copy `.cho` files unless "Other types" is on in its settings. Copy one block with its copy button, then run "Import song from clipboard". `songbook.cho` holds three songs, so it makes three notes.

## swing-low.cho

```text
# Self-written ChordPro file of a traditional spiritual (public domain).
{title: Swing Low, Sweet Chariot}
{subtitle: Traditional}
{composer: Wallace Willis}
{key: D}
{tempo: 72}
{time: 4/4}
{textfont: Times}
{define: A7 base-fret 1 frets x 0 2 0 2 0 fingers 0 0 2 0 3 0}
{define: G base-fret 3 frets 1 3 3 2 1 1}

{start_of_chorus}
Swing [D]low, sweet [G]chari[D]ot,
Comin' for to carry me [A7]home,
Swing [D]low, sweet [G]chari[D]ot,
Comin' for to [A7]carry me [D]home.
{end_of_chorus}

{start_of_verse: Verse 1}
I [D]looked over Jordan, and [G]what did I [D]see,
Comin' for to carry me [A7]home?
A [D]band of angels [G]comin' after [D]me,
Comin' for to [A7]carry me [D]home.
{end_of_verse}

{chorus}

{comment: Verse 2}
If [D]you get there be[G]fore I [D]do,
Comin' for to carry me [A7]home,
{comment_italic: softly}
Tell [D]all my friends I'm [G]comin' too,
Comin' for to [A7]carry me [D]home.

{start_of_tab: Solo}
e|-----2---3---2---|
B|---3---3---3---3-|
G|-2-------------2-|
{end_of_tab}

{new_page}
{image: chariot.png}
[*Rit.][D] [G] [A7] [D]
```

## oh-susanna.cho

```text
# Self-written ChordPro file of a Stephen Foster song (1848, public domain), for ukulele.
{t: Oh! Susanna}
{artist: Stephen Foster}
{year: 1848}
{tag: Folk}
{tag: Campfire songs}
{key: C}
{meta: tuning G C E A}
{meta: difficulty Beginner}
{x_onsong_flow: V C V C}
{define-ukulele: G7 base-fret 1 frets 0 2 1 2}
{define-guitar: G7 base-fret 1 frets 3 2 0 0 0 1}
{define-ukulele: F base-fret 1 frets 2 0 1 0}
{comment-guitar: Capo 2 on guitar}

{start_of_grid label="Intro" shape="1+4x2+1"}
|| C . . . | G7 . . . |
| C . F~G7 . | C . . . ||
{end_of_grid}

{start_of_verse}
I [C]come from Alabama with my [G7]banjo on my knee,
I'm [C]goin' to Louisiana, my [G7]true love for to [C]see.
{end_of_verse}

{start_of_chorus}
[F]Oh! Su[F]sanna, oh [C]don't you cry for [G7]me,
For I [C]come from Alabama with my [G7]banjo on my [C]knee.
{end_of_chorus}
```

## songbook.cho

```text
# Self-written songbook: three traditional songs (public domain) in one file.
{title: Amazing Grace}
{artist: John Newton}
{key: G}
{time: 3/4}
{transpose: -2}
{define: D7 base-fret 1 frets x x 0 2 1 2}

{c: Verse 1}
A[G]mazing [G7]grace, how [C]sweet the [G]sound
That saved a [Em]wretch like [D]me.
I [G]once was [G7]lost, but [C]now am [G]found,
Was [Em]blind, but [D]now I [G]see.

{start_of_abc}
X:1
K:G
{end_of_abc}
{key: A}
{new_song}
{title: Home on the Range}
{st: Brewster M. Higley}
{meta: instrument cavaquinho}
{capo: 2}

[Verse]
Oh, [D]give me a home where the [G]buffalo roam,
Where the [D]deer and the antelope [A]play.

[Chorus]
[D]Home, [D7]home on the [G]range,
{chorus: Last chorus}
{ns}
{t: Down in the Valley}
{define: G frets 0 0 0 0}
{start_of_verse}
[G]Down in the valley, the valley so [D7]low,
Hang your head over, hear the wind [G]blow.
{end_of_verse}
[G] [D7] [G] %
```

