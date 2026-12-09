import { describe, expect, it } from 'vitest';
import { noteProperty, starterBase } from '../src/commands/template/base';

describe('starterBase', () => {
	const base = starterBase({ name: 'type', value: 'song' });

	it('lists Markdown notes with the song property, or with 1.1\'s value', () => {
		expect(base.filters).toEqual({
			and: [{ or: ['note.type == "song"', 'note.type == "guitar_song"'] }, 'file.ext == "md"'],
		});
	});

	it('names 1.1\'s value once when the setting has it', () => {
		expect(starterBase({ name: 'type', value: 'guitar_song' }).filters).toEqual({
			and: ['note.type == "guitar_song"', 'file.ext == "md"'],
		});
	});

	it('has the starter views', () => {
		expect(base.views.map((view) => view.name)).toEqual([
			'Learning now',
			'To start',
			'By artist',
			'By instrument',
			'Learned',
		]);
	});

	it('shows the instrument, and groups By instrument on the property as written', () => {
		for (const view of base.views) {
			if (view.name !== 'By instrument') expect(view.order).toContain('instrument');
		}
		expect(base.views[3]?.groupBy).toEqual({ property: 'instrument', direction: 'ASC' });
		expect(base.views[3]?.order).not.toContain('instrument');
	});

	it('shows songs being learned or polished in Learning now', () => {
		expect(base.views[0]?.filters).toEqual({
			or: ['note.status == "learning"', 'note.status == "polishing"'],
		});
	});

	it('groups By artist and puts the newest learned song first', () => {
		expect(base.views[2]?.groupBy).toEqual({ property: 'artist', direction: 'ASC' });
		expect(base.views[4]?.sort).toEqual([{ property: 'learned', direction: 'DESC' }]);
	});

	it('quotes a song property name and value that need it', () => {
		const custom = starterBase({ name: 'song kind', value: 'say "hi"' });
		expect(custom.filters).toEqual({
			and: [{ or: ['note["song kind"] == "say \\"hi\\""', 'note["song kind"] == "guitar_song"'] }, 'file.ext == "md"'],
		});
	});
});

describe('noteProperty', () => {
	it('uses dot access for plain names', () => {
		expect(noteProperty('status')).toBe('note.status');
		expect(noteProperty('autoscroll-speed')).toBe('note["autoscroll-speed"]');
	});
});
