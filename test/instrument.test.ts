import { describe, expect, it } from 'vitest';
import {
	BARITONE_UKULELE,
	CAVAQUINHO,
	GUITAR,
	INSTRUMENTS,
	UKULELE,
	instrumentById,
	nameKey,
	resolveInstrument,
} from '../src/model/instrument';
import { parseTuning } from '../src/parser/tuning';

describe('instrument registry', () => {
	it.each(INSTRUMENTS)('lists the $id strings in diagram order, standard tuning first', (instrument) => {
		expect(instrument.standard).toHaveLength(instrument.strings);
		expect(instrument.standardMidi).toHaveLength(instrument.strings);
		const standard = parseTuning(instrument.tunings.standard ?? null, instrument);
		expect(standard).toMatchObject({ valid: true, notes: instrument.standard, shift: 0 });
	});

	it.each(INSTRUMENTS)('reads every $id named tuning', (instrument) => {
		for (const name of Object.keys(instrument.tunings)) {
			expect(parseTuning(name, instrument).valid, name).toBe(true);
		}
	});

	it('finds an instrument by id, and guitar for an unknown id', () => {
		expect(instrumentById('guitar')).toBe(GUITAR);
		expect(instrumentById('ukulele')).toBe(UKULELE);
		expect(instrumentById('banjo')).toBe(GUITAR);
	});

	it('matches names in any case, with spaces and hyphens alike', () => {
		expect(nameKey('  Baritone-Uke ')).toBe('baritone uke');
		expect(nameKey('Drop  D')).toBe('drop d');
	});
});

describe('instrument property', () => {
	it('is the default instrument when empty', () => {
		for (const value of [null, '', '  ']) {
			expect(resolveInstrument(value, 'guitar')).toEqual({ instrument: GUITAR, error: null });
		}
	});

	it('reads ids and other names in any case', () => {
		for (const value of ['guitar', 'Guitar', 'GUITAR', 'violão', 'Violao']) {
			expect(resolveInstrument(value, 'ukulele')).toEqual({ instrument: GUITAR, error: null });
		}
		for (const value of ['ukulele', 'Uke', 'soprano ukulele', 'Concert-Ukulele', 'tenor  ukulele']) {
			expect(resolveInstrument(value, 'guitar')).toEqual({ instrument: UKULELE, error: null });
		}
		for (const value of ['baritone ukulele', 'Baritone-Ukulele', 'baritone uke']) {
			expect(resolveInstrument(value, 'guitar')).toEqual({ instrument: BARITONE_UKULELE, error: null });
		}
		for (const value of ['cavaquinho', 'Cavaco']) {
			expect(resolveInstrument(value, 'guitar')).toEqual({ instrument: CAVAQUINHO, error: null });
		}
		// Baritone and tenor alone name other instruments too.
		expect(resolveInstrument('baritone', 'guitar').error).not.toBeNull();
	});

	it('uses the default instrument when empty', () => {
		expect(resolveInstrument(null, 'ukulele')).toEqual({ instrument: UKULELE, error: null });
	});

	it('reports a value that names no instrument and uses the default', () => {
		expect(resolveInstrument(' banjo ', 'guitar')).toEqual({
			instrument: GUITAR,
			error: {
				line: null,
				message: 'Instrument banjo is not known; use guitar, ukulele, baritone ukulele or cavaquinho. The song is shown for guitar.',
			},
		});
		for (const value of ['tenor', 'baritone', 'guitarra']) {
			expect(resolveInstrument(value, 'guitar').error, value).not.toBeNull();
		}
	});
});
