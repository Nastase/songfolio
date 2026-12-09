/**
 * Chord shapes: `%shape <chord> <frets>`, the fingering used for a chord.
 * Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 *
 * The parser reads shapes without knowing the instrument; `checkShapes` then measures them
 * against the song's instrument (string count, highest fret).
 */

import type { Instrument } from '../model/instrument';
import type { ChordShape, ParseError, Song } from '../model/song';

export interface ShapeResult {
	/** Null when the line has no chord or no frets; `checkShapes` reports it. */
	shape: ChordShape | null;
	/** The chord when it could be read, even if the frets have errors. */
	chord: string | null;
}

/**
 * Reads the arguments of a `%shape` line. Frets are given in the instrument's string order (low
 * E to high E on guitar), separated by spaces (`8 10 10 9 8 8`). A single word is read one
 * character per string (`x32010`), as in the spec. Any number of frets is read; `checkShapes`
 * reports the problems.
 */
export function parseShape(args: string, line: number): ShapeResult {
	const [chord, ...words] = args.trim().split(/\s+/).filter((word) => word !== '');
	if (!chord || words.length === 0) {
		return { shape: null, chord: chord ?? null };
	}

	const tokens = words.length === 1 ? [...(words[0] ?? '')] : words;
	const frets: (number | null)[] = [];
	const unread: string[] = [];
	for (const token of tokens) {
		if (token === 'x' || token === 'X') frets.push(null);
		else if (/^\d+$/.test(token)) frets.push(Number(token));
		else if (!unread.includes(token)) unread.push(token);
	}

	const shape: ChordShape = { chord, frets, line };
	if (unread.length > 0) shape.unread = unread;
	return { shape, chord };
}

/** The problems of one shape on an instrument: bad frets, the wrong string count, every string muted. */
export function shapeErrors(shape: ChordShape, instrument: Instrument): ParseError[] {
	const { chord, frets, line, unread = [] } = shape;
	const { strings, maxFret, stringOrder } = instrument;
	const errors: ParseError[] = [];
	if (unread.length > 0) {
		const list = unread.map((token) => `"${token}"`).join(', ');
		const verb = unread.length === 1 ? 'is not a fret' : 'are not frets';
		errors.push({ line, message: `Shape ${chord}: ${list} ${verb}; use 0 to ${maxFret}, or x for a muted string.` });
	} else if (frets.length !== strings) {
		const count = frets.length;
		errors.push({
			line,
			message: `Shape ${chord} has ${count} ${count === 1 ? 'string' : 'strings'}; give ${strings}, from ${stringOrder}.`,
		});
	}
	const tooHigh = frets.find((fret) => fret !== null && fret > maxFret);
	if (tooHigh !== undefined) {
		errors.push({ line, message: `Shape ${chord}: fret ${tooHigh} is too high; frets go up to ${maxFret}.` });
	}
	if (errors.length === 0 && frets.every((fret) => fret === null)) {
		errors.push({ line, message: `Shape ${chord} mutes every string.` });
	}
	return errors;
}

/**
 * The errors of every `%shape` line of a song, repeats of a chord included, measured against its
 * instrument. A line without a chord or frets gets the instrument's example.
 */
export function checkShapes(song: Song, instrument: Instrument): ParseError[] {
	return song.directives
		.filter((directive) => directive.name === 'shape')
		.flatMap(({ args, line }) => {
			const { shape } = parseShape(args, line);
			if (shape) return shapeErrors(shape, instrument);
			const message = `Write the shape as %shape <chord> <frets>, e.g. %shape ${instrument.exampleShape}.`;
			return [{ line, message }];
		});
}

/** The song's shapes that can be played on the instrument: the ones diagrams and edits use. */
export function playableShapes(song: Song, instrument: Instrument): ChordShape[] {
	return song.shapes.filter((shape) => shapeErrors(shape, instrument).length === 0);
}

/** Frets as the picker writes them: one number per string, x for muted. */
export function formatFrets(frets: readonly (number | null)[]): string {
	return frets.map((fret) => (fret === null ? 'x' : String(fret))).join(' ');
}
