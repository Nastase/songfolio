import { describe, expect, it } from 'vitest';
import { GUITAR, instrumentById, nameKey, resolveInstrument } from '../src/model/instrument';

describe('instrument registry', () => {
	it('lists the guitar strings in diagram order', () => {
		expect(GUITAR.standard).toHaveLength(GUITAR.strings);
		expect(GUITAR.standardMidi).toHaveLength(GUITAR.strings);
	});

	it('finds an instrument by id, and guitar for an unknown id', () => {
		expect(instrumentById('guitar')).toBe(GUITAR);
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
			expect(resolveInstrument(value, 'guitar')).toEqual({ instrument: GUITAR, error: null });
		}
	});

	it('reports a value that names no instrument and uses the default', () => {
		expect(resolveInstrument(' banjo ', 'guitar')).toEqual({
			instrument: GUITAR,
			error: { line: null, message: 'Instrument banjo is not known; use guitar. The song is shown for guitar.' },
		});
		expect(resolveInstrument('tenor', 'guitar').error).not.toBeNull();
	});
});
