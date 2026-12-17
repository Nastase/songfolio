---
title: Printing a song
description: 'Use Obsidian''s own Export to PDF on a song note. Songfolio prints in a light style of its own, with tabs and patterns never split across pages.'
group: library
order: 6
---

![The first page of Amazing Grace exported to PDF on A4, in the light print style](../../../../../docs/images/print.png)

## Export to PDF

Use Obsidian's own **Export to PDF** (desktop) on a song note. Songfolio prints in its own light style, whatever the theme, and waits for every tab to be drawn.

- Any page size, orientation, margin and downscale of the export dialog works: tabs are drawn at the width of the chosen page.
- Keep the default margins to get "Title · page 2 of 3" at the bottom of later pages; with "Minimal" or "None" there is no room for it.
- "Include file name as title" can stay off: the song header already shows the title (Songfolio hides that heading in a note with a song).
- Properties are never printed, but the header shows the ones it uses. Text outside the `songsheet` block prints too.

## Page breaks

- A tab is kept on one page when it fits, and otherwise breaks only between rows.
- Strumming patterns, chord lines and ASCII tabs are never split, and section titles stay with what follows.
- An ASCII tab wider than the page is scaled down to fit.

> [!NOTE]
> PDF export needs the desktop app. On a phone or tablet, export from a computer, or print from there.
