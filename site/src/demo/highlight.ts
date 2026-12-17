/**
 * Code colouring for song sources, at build time, by the plugin's own parser: chord lines and
 * inline chords as the parser reads them. Pure: it imports only src/parser, so the docs' Markdown
 * plugin (loaded with astro.config.mjs, without the obsidian alias) can use it too.
 */
import { parseSong } from '../../../src/parser';

function escape(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

const span = (cls: string, text: string) => `<span class="${cls}">${escape(text)}</span>`;

/** A muted line of code, such as a fence or a property marker. */
export const muted = (text: string): string => span('sf-code__muted', text);

/**
 * A songsheet source as HTML for an `sf-code` block: chord lines and inline chords coloured as
 * the parser reads them, the rest escaped.
 */
export function highlightSource(source: string): string {
	const song = parseSong(source);
	const chordLines = new Set<number>();
	const inlineLines = new Set<number>();
	for (const section of song.sections) {
		for (const item of section.items) {
			if (item.kind === 'chords') chordLines.add(item.line);
			if (item.kind === 'lyrics' && item.inlineChords.length > 0) inlineLines.add(item.line);
		}
	}
	return source
		.split('\n')
		.map((line, index) => {
			const number = index + 1;
			if (chordLines.has(number)) return span('sf-code__chord', line);
			if (inlineLines.has(number)) {
				return line
					.split(/(\[[^\]]+\])/)
					.map((part, i) => (i % 2 === 1 ? span('sf-code__chord', part) : escape(part)))
					.join('');
			}
			return escape(line);
		})
		.join('\n');
}

/** A note's properties as HTML for an `sf-code` block, between muted `---` lines. */
export function highlightProperties(properties: string): string {
	return [muted('---'), escape(properties.replace(/\n+$/, '')), muted('---')].join('\n');
}

/**
 * A whole note as HTML for an `sf-code` block: muted properties, then the source, inside muted
 * fences unless `fence` is false.
 */
export function highlightNote(source: string, properties?: string, fence = true): string {
	const parts: string[] = [];
	if (properties) parts.push(highlightProperties(properties));
	const body = highlightSource(source.replace(/\n+$/, ''));
	parts.push(fence ? [muted('```songsheet'), body, muted('```')].join('\n') : body);
	return parts.join('\n');
}
