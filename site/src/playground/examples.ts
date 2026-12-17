/**
 * The playground's example songs, read at build time from the dev vault's public-domain songs
 * (demo/songs.ts) and turned into short notes: the properties the playground shows, then the
 * song's block. Properties are written by the plugin's own `setProperty`, as the playground then
 * edits them.
 */
import { setProperty } from '../../../src/commands/frontmatter';
import { DEFAULT_SETTINGS } from '../../../src/settings/values';
import { exampleSong } from '../demo/songs';
import { PROPERTY_NAMES } from './note';

export interface PlaygroundExample {
	/** In the address: `#example=<id>`. */
	id: string;
	/** The song's title, shown on its button (song titles are not translated). */
	name: string;
	/** The note's text: properties and one songsheet block. */
	note: string;
}

/** A property's value as plain text: `[[John Newton]]` becomes `John Newton`. */
function plain(value: unknown): string | null {
	if (value === null || value === undefined || typeof value === 'object') return null;
	return String(value).replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1');
}

function example(id: string, song: string, overrides: Record<string, string> = {}): PlaygroundExample {
	const { properties, source } = exampleSong(song);
	let head = ['---', '---'];
	for (const name of PROPERTY_NAMES) {
		const value = overrides[name] ?? plain(properties[name]);
		if (value !== null) head = setProperty(head, name, value, true);
	}
	const fence = '```';
	const note = [...head, `${fence}${DEFAULT_SETTINGS.blockName}`, source.replace(/\n+$/, ''), fence].join('\n');
	return { id, name: plain(properties.title) ?? song, note };
}

/** The examples, in the order of their buttons; the first is the one a visit starts with. */
export function playgroundExamples(): PlaygroundExample[] {
	return [
		example('amazing-grace', 'Amazing Grace', { instrument: 'guitar' }),
		example('oh-susanna', 'Oh! Susanna', { instrument: 'ukulele' }),
	];
}
