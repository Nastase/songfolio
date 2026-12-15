/**
 * ChordPro's inline chords (`[C]Swing [G]low`) to a chord line over a lyric line (R24).
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 */

/** A chord or an annotation, at its column in the lyric. */
interface Mark {
	text: string;
	col: number;
}

/** `[C]`, `[*Rit.]`: a chord or an annotation, in brackets. */
const BRACKETS = /\[([^\]]*)\]/g;

/**
 * A ChordPro line as a chord line and a lyric line, chords at the columns of their syllables.
 * Where a chord would touch the one before it, it moves right to one space after that chord, and
 * the lyric gets the same spaces at that point, so every chord stays over its syllable.
 *
 * `chord` rewrites each chord, as `{transpose}` asks; annotations (`[*Rit.]`) become words on the
 * chord line as they are. The chord line is null when the line has no chords; the lyric is null
 * when the line holds only chords.
 */
export function inlineToColumns(
	line: string,
	chord: (text: string) => string = (text) => text,
): { chords: string | null; lyrics: string | null } {
	const marks: Mark[] = [];
	let lyrics = '';
	let from = 0;
	for (const match of line.matchAll(BRACKETS)) {
		lyrics += line.slice(from, match.index);
		from = match.index + match[0].length;
		const inside = (match[1] ?? '').trim();
		if (inside === '') continue;
		const text = inside.startsWith('*') ? inside.slice(1).trim() : chord(inside);
		if (text !== '') marks.push({ text, col: lyrics.length });
	}
	lyrics += line.slice(from);
	if (marks.length === 0) return { chords: null, lyrics: line };

	let end = 0;
	marks.forEach((mark, index) => {
		const least = index === 0 ? 0 : end + 1;
		const shift = least - mark.col;
		if (shift > 0) {
			if (mark.col < lyrics.length) {
				lyrics = lyrics.slice(0, mark.col) + ' '.repeat(shift) + lyrics.slice(mark.col);
			}
			for (const later of marks.slice(index)) later.col += shift;
		}
		end = mark.col + mark.text.length;
	});

	let chords = '';
	for (const mark of marks) chords += ' '.repeat(mark.col - chords.length) + mark.text;
	const text = lyrics.trimEnd();
	return { chords, lyrics: text.trim() === '' ? null : text };
}
