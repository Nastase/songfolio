import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { resolveInstrument } from '../src/model/instrument';
import { parseSong } from '../src/parser';
import { checkShapes } from '../src/parser/shape';
import { checkStrumming, parseTime } from '../src/parser/strum';

/**
 * Every songsheet example in the README, so the syntax reference stays true to the parser. An
 * example shown as a note, with front matter right above the block, is for that note's instrument.
 */
const examples = [
	...readFileSync('README.md', 'utf8').matchAll(/^(?:---\n([\s\S]*?)^---\n\n)?```songsheet\n([\s\S]*?)^```$/gm),
].map((match) => ({
	instrument: /^instrument: *(.*)$/m.exec(match[1] ?? '')?.[1] ?? null,
	source: match[2] ?? '',
}));

describe('README examples', () => {
	it('has examples', () => {
		expect(examples.length).toBeGreaterThanOrEqual(3);
		expect(examples.some((example) => example.instrument === 'ukulele')).toBe(true);
	});

	it.each(examples.map((example, index) => [index + 1, example]))(
		'example %i parses without errors',
		(_, { instrument: name, source }) => {
			const { instrument, error } = resolveInstrument(name, 'guitar');
			const song = parseSong(source);
			expect(error).toBeNull();
			expect([...song.errors, ...checkShapes(song, instrument), ...checkStrumming(song, parseTime(null))]).toEqual(
				[],
			);
			expect(song.sections.length).toBeGreaterThan(0);
		},
	);
});
