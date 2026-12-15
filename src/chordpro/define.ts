/**
 * ChordPro's `{define}` and `{chord}` to the frets of a `%shape` line (R24).
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 */

/** A chord definition read from `{define: …}`. */
export interface ChordDefinition {
	chord: string;
	/** Absolute frets, lowest string first; null for a muted string. Null when none are given. */
	frets: (number | null)[] | null;
}

/** The keywords of `{define}`, which end the list of frets. */
const KEYWORDS = new Set(['base-fret', 'frets', 'fingers', 'keys', 'copy', 'copyall', 'display', 'format', 'diagram']);

/** A muted string: `x`, `X`, `N` or `-1`. */
const MUTED = /^(x|n|-1)$/i;

/**
 * Reads `{define: Am base-fret 1 frets x 0 2 2 1 0 fingers …}`. ChordPro counts frets from
 * `base-fret`, so with `base-fret 3` a 1 is the 3rd fret; the result holds absolute frets.
 * Also reads the older form without keywords, `{define: Am 1 x 0 2 2 1 0}` (base fret first).
 * Null when there is no chord name; `frets` is null for a definition without frets (`copy`, `keys`).
 */
export function readDefinition(value: string): ChordDefinition | null {
	const [chord, ...words] = value.trim().split(/\s+/).filter((word) => word !== '');
	if (!chord) return null;

	let base = 1;
	let tokens: string[] | null = null;
	const at = (keyword: string) => words.findIndex((word) => word.toLowerCase() === keyword);
	const baseAt = at('base-fret');
	if (baseAt >= 0) base = Number(words[baseAt + 1]) || 1;
	const fretsAt = at('frets');
	if (fretsAt >= 0) {
		tokens = [];
		for (const word of words.slice(fretsAt + 1)) {
			if (KEYWORDS.has(word.toLowerCase())) break;
			tokens.push(word);
		}
	} else if (words.length > 1 && /^\d+$/.test(words[0] ?? '') && words.every(isFret)) {
		base = Number(words[0]) || 1;
		tokens = words.slice(1);
	}
	if (!tokens || tokens.length === 0 || !tokens.every(isFret)) return { chord, frets: null };

	const frets = tokens.map((token) => {
		if (MUTED.test(token)) return null;
		const fret = Number(token);
		return fret === 0 ? 0 : fret + base - 1;
	});
	return { chord, frets };
}

function isFret(token: string): boolean {
	return MUTED.test(token) || /^\d+$/.test(token);
}
