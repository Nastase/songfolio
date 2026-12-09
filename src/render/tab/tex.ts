/**
 * The alphaTex that alphaTab draws for a `%tab` block: what the plugin adds around the beats
 * (R8). Pure TypeScript: no Obsidian imports, so it can be unit-tested.
 */

import type { Instrument } from '../../model/instrument';
import { sharpNoteName } from '../../parser/note';
import type { Meter } from '../../parser/tab';
import type { Tuning } from '../../parser/tuning';

export interface TabTex {
	tex: string;
	/** Lines added before the beats: alphaTex line `n` is block line `tabLine + n - preludeLines`. */
	preludeLines: number;
}

/**
 * A tab-only staff for the instrument, in the song's tuning and time signature, then the block's
 * beats. An invalid tuning means standard tuning; a meter that cannot be read means 4/4.
 * A `\ts` in the beats wins over the property from that bar on.
 */
export function buildTex(beats: string, tuning: Tuning, meter: Meter | null, instrument: Instrument): TabTex {
	const prelude = [`\\track "${instrument.track}"`, '\\staff {tabs}', tuningTex(tuning, instrument), timeTex(meter)];
	return { tex: `${prelude.join('\n')}\n${beats}`, preludeLines: prelude.length };
}

/**
 * `\tuning (E4 B3 G3 D3 A2 E2)`: from the last string in diagram order to the first (high to low
 * on guitar), with octaves. Notes written with octaves are used as they are; otherwise each string
 * moves from the instrument's standard by its offset (the nearest way), so drop D gives D2 on the
 * low string.
 */
export function tuningTex(tuning: Tuning, instrument: Instrument): string {
	const midi = tuning.valid
		? (tuning.midi ?? instrument.standardMidi.map((note, index) => note + (tuning.offsets[index] ?? 0)))
		: instrument.standardMidi;
	const notes = midi.map((note) => sharpNoteName(note));
	return `\\tuning (${notes.reverse().join(' ')})`;
}

export function timeTex(meter: Meter | null): string {
	const { beats, value } = meter ?? { beats: 4, value: 4 };
	return `\\ts (${beats} ${value})`;
}

/** The block line of an alphaTex line, or the `%tab` line for a line in the prelude. */
export function blockLine(tabLine: number, texLine: number, preludeLines: number): number {
	return tabLine + Math.max(0, texLine - preludeLines);
}
