// Builds src/render/header/chords/<instrument>.ts, the chord library of one instrument, from its
// data in chords-db by Tabsy (https://github.com/tabsy-gr/chords-db, MIT, see
// THIRD_PARTY_NOTICES.md).
//
// The data is pinned to one commit. To rebuild, or to move to a newer commit (update COMMIT):
//   curl -sfLo /tmp/guitar.json https://raw.githubusercontent.com/tabsy-gr/chords-db/<COMMIT>/lib/guitar.json
//   npm run build:chords -- --instrument guitar /tmp/guitar.json
//
// chords-db has no baritone ukulele. Its library comes from the ukulele data: the baritone's
// strings (D G B E) are the ukulele's (G C E A) a fifth lower, so each ukulele shape is the chord
// a fifth higher on the baritone (the ukulele C shape is the baritone G):
//   npm run build:chords -- --instrument baritone-ukulele /tmp/ukulele.json
//
// Each fingering becomes one short string: one fret per string in diagram order (base 36, which
// is hex up to fret 15; `x` muted), one finger per string (`0` none, `1`–`4`, `T` thumb), then the
// frets held by a barre (base 36). Frets are absolute. Fingering ids, sources, MIDI notes and the
// capo flag are not kept.

import { readFileSync, writeFileSync } from 'node:fs';

const COMMIT = '43f8b4a7ba7b61b90bb48f8721ae918a4f421d64';

const args = process.argv.slice(2);
const flag = args.indexOf('--instrument');
const id = flag >= 0 ? args[flag + 1] : undefined;
const input = args.find((arg, index) => index !== flag && index !== flag + 1);
if (!id || !input) {
	console.error('Usage: npm run build:chords -- --instrument <id> <path to lib/<id>.json>');
	process.exit(1);
}

/** Instruments built from another instrument's data, with the semitones its chord names move. */
const DERIVED = { 'baritone-ukulele': { from: 'ukulele', name: 'Baritone ukulele', move: 7 } };

const OUT = `src/render/header/chords/${id}.ts`;
const derived = DERIVED[id];
const data = JSON.parse(readFileSync(input, 'utf8'));
const source = derived ? derived.from : id;
if (data.instrument?.id !== source) throw new Error(`Not the ${source} data of chords-db.`);
const ORIGIN = derived
	? `${derived.name} fingerings: the ${source} fingerings with each chord name moved up a\n * fifth,`
	: `${data.instrument.name} fingerings`;
const STRINGS = data.instrument.tunings?.standard?.length;
if (!Number.isInteger(STRINGS) || STRINGS < 1) throw new Error('No standard tuning in the data.');
const KEYS = data.instrument.keys;
if (KEYS?.length !== 12) throw new Error('Not 12 keys in the data.');

// `x` is a muted string, so frets go up to 32 (`w`).
const fretText = (fret) => {
	if (!Number.isInteger(fret) || fret < 0 || fret > 32) throw new Error(`Fret out of range: ${fret}`);
	return fret.toString(36);
};

function encode(voicing, where) {
	const { frets, fingers, barres = [] } = voicing;
	if (frets.length !== STRINGS || fingers.length !== STRINGS) throw new Error(`${where}: not ${STRINGS} strings`);
	const fretsText = frets.map((fret) => (fret === -1 ? 'x' : fretText(fret))).join('');
	const fingerText = fingers
		.map((finger) => {
			if (finger === 'T' || (Number.isInteger(finger) && finger >= 0 && finger <= 4)) return String(finger);
			throw new Error(`${where}: finger ${finger}`);
		})
		.join('');
	return fretsText + fingerText + barres.map(fretText).join('');
}

const lines = [];
let count = 0;
for (const [index, key] of KEYS.entries()) {
	// A derived library's chords in this key are the source's shapes `move` semitones lower.
	const from = derived ? KEYS[(index - derived.move + 12) % 12] : key;
	for (const chord of data.chords[from] ?? []) {
		if (/\s/.test(chord.key + chord.suffix)) throw new Error(`Space in ${chord.key} ${chord.suffix}`);
		// A moved slash chord would need its bass checked against the new lowest string.
		if (derived && chord.suffix.includes('/')) throw new Error(`Slash chord ${chord.key}${chord.suffix}`);
		const voicings = chord.voicings.map((voicing) => encode(voicing, voicing.id));
		count += voicings.length;
		lines.push(`\t'${derived ? key : chord.key} ${chord.suffix} ${voicings.join(' ')}',`);
	}
}

const text = `/*! @license
 * ${ORIGIN} from chords-db by Tabsy,
 * https://github.com/tabsy-gr/chords-db, commit ${COMMIT}.
 *
 * MIT License
 *
 * Copyright (c) 2016 David Rubert and the tombatossals/chords-db contributors
 * Copyright (c) 2026 Tabsy contributors
 *
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 *
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 *
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */

// Generated by scripts/build-chord-library.mjs: do not edit. The licence comment above is kept
// in main.js, which is all the plugin ships of this data.
//
// One chord per entry: its key, its suffix, then its fingerings in the library's order. A
// fingering is ${STRINGS} frets in diagram order (base 36, x muted), ${STRINGS} fingers (0 none,
// 1-4, T thumb), then the frets held by a barre (base 36).

export const CHORDS: readonly string[] = [
${lines.join('\n')}
];
`;
writeFileSync(OUT, text);
console.log(`${OUT}: ${lines.length} chords, ${count} fingerings, ${text.length} bytes`);
