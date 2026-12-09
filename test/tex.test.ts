import { readdirSync, readFileSync } from 'node:fs';
import * as alphaTab from '@coderline/alphatab';
import { describe, expect, it } from 'vitest';
import { BARITONE_UKULELE, CAVAQUINHO, GUITAR, UKULELE, resolveInstrument } from '../src/model/instrument';
import type { TabBlock } from '../src/model/song';
import { parseSong } from '../src/parser';
import { checkTabTime, parseMeter } from '../src/parser/tab';
import { parseTuning } from '../src/parser/tuning';
import { blockLine, buildTex, timeTex, tuningTex } from '../src/render/tab/tex';

const standard = parseTuning(null, GUITAR);

/** Reads alphaTex as alphaTab does; returns the score and every diagnostic. */
function load(tex: string) {
	const importer = new alphaTab.importer.AlphaTexImporter();
	importer.logErrors = false;
	importer.initFromString(tex, new alphaTab.Settings());
	let score: alphaTab.model.Score | null = null;
	try {
		score = importer.readScore();
	} catch {
		score = null;
	}
	const diagnostics = [
		...importer.lexerDiagnostics.items,
		...importer.parserDiagnostics.items,
		...importer.semanticDiagnostics.items,
	];
	return { score, diagnostics };
}

describe('tab tuning', () => {
	it('writes standard tuning high to low with octaves', () => {
		expect(tuningTex(standard, GUITAR)).toBe('\\tuning (E4 B3 G3 D3 A2 E2)');
	});

	it('moves each string by its offset', () => {
		expect(tuningTex(parseTuning('D A D G B E', GUITAR), GUITAR)).toBe('\\tuning (E4 B3 G3 D3 A2 D2)');
		expect(tuningTex(parseTuning('Eb Ab Db Gb Bb Eb', GUITAR), GUITAR)).toBe('\\tuning (D#4 A#3 F#3 C#3 G#2 D#2)');
		expect(tuningTex(parseTuning('Open G', GUITAR), GUITAR)).toBe('\\tuning (D4 B3 G3 D3 G2 D2)');
	});

	it('uses the octaves when every note has one', () => {
		expect(tuningTex(parseTuning('E2 A2 D3 G3 B3 E4', GUITAR), GUITAR)).toBe('\\tuning (E4 B3 G3 D3 A2 E2)');
		expect(tuningTex(parseTuning('E3 A2 D3 G3 B3 E4', GUITAR), GUITAR)).toBe('\\tuning (E4 B3 G3 D3 A2 E3)');
	});

	it('names the track after the instrument', () => {
		expect(buildTex('', standard, null, GUITAR).tex).toMatch(/^\\track "Guitar"\n/);
	});

	it('uses standard tuning when the property cannot be read', () => {
		expect(tuningTex(parseTuning('E A D', GUITAR), GUITAR)).toBe('\\tuning (E4 B3 G3 D3 A2 E2)');
	});});

describe('ukulele tab', () => {
	const uke = (text: string | null) => parseTuning(text, UKULELE);

	it('writes the re-entrant high G, and the low G an octave down', () => {
		expect(tuningTex(uke(null), UKULELE)).toBe('\\tuning (A4 E4 C4 G4)');
		expect(tuningTex(uke('high g'), UKULELE)).toBe('\\tuning (A4 E4 C4 G4)');
		expect(tuningTex(uke('low g'), UKULELE)).toBe('\\tuning (A4 E4 C4 G3)');
		expect(tuningTex(uke('D tuning'), UKULELE)).toBe('\\tuning (B4 F#4 D4 A4)');
	});

	it('draws a 4-string staff that alphaTab sounds at the right pitch', () => {
		// A C chord, 0 0 0 3, written from the A string (1) to the G string (4).
		const pitches = (text: string) => {
			const { score, diagnostics } = load(buildTex('(0.4 0.3 0.2 3.1).4', uke(text), null, UKULELE).tex);
			expect(diagnostics).toEqual([]);
			const staff = score?.tracks[0]?.staves[0];
			expect(score?.tracks[0]?.name).toBe('Ukulele');
			expect(staff?.tuning).toHaveLength(4);
			const notes = staff?.bars[0]?.voices[0]?.beats[0]?.notes ?? [];
			return notes.map((note) => note.realValue).sort((a, b) => a - b);
		};
		expect(pitches('high g')).toEqual([60, 64, 67, 72]);
		expect(pitches('low g')).toEqual([55, 60, 64, 72]);
	});
});

describe('baritone ukulele and cavaquinho tab', () => {
	it('writes their tunings with octaves, high to low', () => {
		expect(tuningTex(parseTuning(null, BARITONE_UKULELE), BARITONE_UKULELE)).toBe('\\tuning (E4 B3 G3 D3)');
		const cavaquinho = (text: string | null) => tuningTex(parseTuning(text, CAVAQUINHO), CAVAQUINHO);
		expect(cavaquinho(null)).toBe('\\tuning (D5 B4 G4 D4)');
		expect(cavaquinho('samba')).toBe('\\tuning (D5 B4 G4 D4)');
		expect(cavaquinho('D G B E')).toBe('\\tuning (E5 B4 G4 D4)');
		expect(cavaquinho('Portuguese')).toBe('\\tuning (D5 A4 G4 C4)');
	});

	it('names the tracks', () => {
		expect(buildTex('0.1', parseTuning(null, CAVAQUINHO), null, CAVAQUINHO).tex).toContain('\\track "Cavaquinho"');
		expect(buildTex('0.1', parseTuning(null, BARITONE_UKULELE), null, BARITONE_UKULELE).tex).toContain('\\track "Baritone ukulele"');
	});
});

describe('tab time signature', () => {
	it('reads any n/d, with 4/4 for an empty property', () => {
		expect(parseMeter(null)).toEqual({ beats: 4, value: 4 });
		expect(parseMeter(' 3 / 4 ')).toEqual({ beats: 3, value: 4 });
		expect(parseMeter('6/8')).toEqual({ beats: 6, value: 8 });
		expect(parseMeter('12/8')).toEqual({ beats: 12, value: 8 });
	});

	it('rejects what is not a time signature', () => {
		for (const text of ['fast', '3/5', '0/4', '4', '33/4']) expect(parseMeter(text)).toBeNull();
	});

	it('writes \\ts with parentheses, 4/4 when unreadable', () => {
		expect(timeTex({ beats: 6, value: 8 })).toBe('\\ts (6 8)');
		expect(timeTex(null)).toBe('\\ts (4 4)');
	});

	it('reports an unreadable time only when the song has tabs', () => {
		const withTab = parseSong('%tab\n:4 0.6\n%endtab');
		expect(checkTabTime(withTab, 'fast')).toEqual([
			{ line: null, message: 'Time fast is not a time signature such as 3/4 or 6/8; tabs use 4/4.' },
		]);
		expect(checkTabTime(withTab, '6/8')).toEqual([]);
		expect(checkTabTime(parseSong('C G'), 'fast')).toEqual([]);
	});
});

describe('alphaTex for a tab block', () => {
	it('adds the track, tab staff, tuning and time before the beats', () => {
		expect(buildTex(':4 0.6', standard, parseMeter('3/4'), GUITAR)).toEqual({
			tex: '\\track "Guitar"\n\\staff {tabs}\n\\tuning (E4 B3 G3 D3 A2 E2)\n\\ts (3 4)\n:4 0.6',
			preludeLines: 4,
		});
	});

	it('maps alphaTex lines back to block lines', () => {
		// %tab on block line 10: its first beat line is alphaTex line 5.
		expect(blockLine(10, 5, 4)).toBe(11);
		expect(blockLine(10, 7, 4)).toBe(13);
		expect(blockLine(10, 2, 4)).toBe(10);
	});

	it('gives alphaTab a tab-only staff in the tuning and time', () => {
		const { score, diagnostics } = load(buildTex(':4 0.5 2.4 2.3 | 0.6 0.5 0.4', parseTuning('Drop D', GUITAR), parseMeter('3/4'), GUITAR).tex);
		expect(diagnostics).toEqual([]);
		const staff = score?.tracks[0]?.staves[0];
		expect(staff?.showTablature).toBe(true);
		expect(staff?.showStandardNotation).toBe(false);
		expect(staff?.tuning).toEqual([64, 59, 55, 50, 45, 38]);
		expect(score?.masterBars.map((bar) => `${bar.timeSignatureNumerator}/${bar.timeSignatureDenominator}`)).toEqual(['3/4', '3/4']);
	});

	it('lets a \\ts in the beats win over the property', () => {
		const { score, diagnostics } = load(buildTex('\\ts (6 8)\n:8 0.5 2.4 2.3 0.6 0.5 0.4', standard, null, GUITAR).tex);
		expect(diagnostics).toEqual([]);
		expect(score?.masterBars[0]?.timeSignatureNumerator).toBe(6);
	});

	it('reports alphaTex errors at the block line', () => {
		const tab = parseSong('[Solo]\n%tab\n:8 0.5 2.4\n:8 0.5.3 99.9\n%endtab').sections[0]?.items[0] as TabBlock;
		const built = buildTex(tab.beats, standard, null, GUITAR);
		const lines = load(built.tex).diagnostics.map((d) => blockLine(tab.line, d.start?.line ?? 0, built.preludeLines));
		expect(lines).toEqual([4, 4]);
	});

	it('reads every %tab in the fixtures and dev-vault songs without errors, on their instrument', () => {
		const songs = [
			...readdirSync(new URL('./fixtures/', import.meta.url))
				.filter((name) => name.endsWith('.songsheet'))
				.map((name) => new URL(`./fixtures/${name}`, import.meta.url)),
			...readdirSync(new URL('../dev-vault/Songs/', import.meta.url))
				.filter((name) => name.endsWith('.md') && name !== 'Syntax errors.md')
				.map((name) => new URL(`../dev-vault/Songs/${encodeURIComponent(name)}`, import.meta.url)),
		];
		/** A property of a dev-vault note, read from its frontmatter line. */
		const property = (text: string, name: string) =>
			new RegExp(`^${name}: *(.+)$`, 'm').exec(text.split(/^---$/m)[1] ?? '')?.[1] ?? null;
		const tabs = songs.flatMap((url) => {
			const text = readFileSync(url, 'utf8');
			const block = /```songsheet\n([\s\S]*?)```/.exec(text)?.[1] ?? text;
			const { instrument } = resolveInstrument(property(text, 'instrument'), GUITAR.id);
			const tuning = parseTuning(property(text, 'tuning'), instrument);
			return parseSong(block)
				.sections.flatMap((section) => section.items)
				.filter((item): item is TabBlock => item.kind === 'tab')
				.map((tab) => ({ url: url.pathname, tab, instrument, tuning }));
		});
		expect(tabs.length).toBeGreaterThan(0);
		expect(tabs.some((tab) => tab.instrument === UKULELE)).toBe(true);
		for (const { url, tab, instrument, tuning } of tabs) {
			const messages = load(buildTex(tab.beats, tuning, null, instrument).tex).diagnostics.map((d) => d.message);
			expect(messages, `${url}, %tab on line ${tab.line}`).toEqual([]);
		}
	});
});
