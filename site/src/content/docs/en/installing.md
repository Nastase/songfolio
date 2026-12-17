---
title: Installing
description: 'Install Songfolio from Obsidian''s community plugins, or by hand from a release. It works on desktop and mobile, offline.'
group: getting-started
order: 1
---

## From community plugins

1. In Obsidian, open **Settings → Community plugins**. If community plugins are off, turn them on.
2. Select **Browse**, search for "Songfolio", then select **Install**.
3. Once it is installed, select **Enable**.

Songfolio needs Obsidian 1.10 or later, on desktop or mobile. Everything works on phones and tablets except PDF export, which needs the desktop app.

## From a release

To install a release by hand, for example to try a version before it reaches the community plugins:

1. Download `main.js`, `manifest.json` and `styles.css` from the [latest release](https://github.com/Nastase/songfolio/releases/latest).
2. Copy them into `<your vault>/.obsidian/plugins/songfolio/`, making the folder if it is not there.
3. Reload Obsidian, then enable Songfolio in **Settings → Community plugins**.

The [install page](../../install/) shows both ways step by step.

## Privacy

Songfolio works offline and makes no network requests. The chord library and the music font are inside the plugin, and nothing is sent anywhere.

It changes only what you ask it to: a song's block and properties (transpose, capo, a fingering you pick, a converted tab), the notes its commands create, the ChordPro files you export, and the type of a song property that has none yet.

- **Import song from clipboard** reads the clipboard only when you run it, and **Copy song as ChordPro** writes to it only when you run it.
- **Import ChordPro files** reads only the files you pick.
- On Obsidian before 1.13, the **Song template** setting lists your notes' paths while you type, to suggest one. Nothing else reads the list of files in your vault.

## Limits

- Four fretted instruments: guitar (six strings), ukulele, baritone ukulele and cavaquinho. One instrument per song.
- Strumming patterns are checked in n/4 time only; others are drawn unchecked.
- PDF export needs the desktop app.
- Source-mode highlighting relies on an undocumented Obsidian feature (CodeMirror 5 modes). If a future Obsidian drops it, songs show as plain text in source mode, and nothing else changes.

## Feedback

Questions and ideas are welcome in the [forum thread](https://forum.obsidian.md/t/songfolio-guitar-songs-with-chords-strumming-patterns-and-tabs-from-one-code-block/122623). For a bug, or a chord sheet that does not come out right, open a [GitHub issue](https://github.com/Nastase/songfolio/issues).

## Credits

Tabs are drawn by [alphaTab](https://alphatab.net) (MPL-2.0) with the Bravura music font (SIL OFL 1.1). The guitar, ukulele and cavaquinho fingerings come from [chords-db by Tabsy](https://github.com/tabsy-gr/chords-db) (MIT); the baritone ukulele's are made from the ukulele's. Songfolio itself is MIT licensed; the licences of the bundled code, data and font are in [`THIRD_PARTY_NOTICES.md`](https://github.com/Nastase/songfolio/blob/main/THIRD_PARTY_NOTICES.md).
