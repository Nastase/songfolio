/**
 * Draws a song on the site with the plugin's own SongBlock: the same parser, renderers and
 * alphaTab setup as in Obsidian. The host and context below stand in for the plugin and the note.
 * A demo has no note, so transposing and saving a shape show the plugin's notice, and
 * edit-on-click finds no editor. The playground gives one (`EditableNote`): the plugin then
 * writes the transposed block or the picked shape through `app.vault.process`, as it does in
 * reading view.
 */
import { findSongBlocks } from '../../../src/commands/songBlocks';
import { Metronome } from '../../../src/play/metronome';
import { PracticeSpeeds } from '../../../src/play/metronome/practice';
import { SongBlock, type SongBlockHost } from '../../../src/render';
import { AutoScroller } from '../../../src/render/scroll';
import { DEFAULT_SETTINGS } from '../../../src/settings/values';
import type { ExampleSong } from './songs';

type Handler = (...args: unknown[]) => void;

/** An event source with Obsidian's `on` / `offref` shape: `ref.off()` removes the handler. */
function events() {
	const handlers = new Map<string, Set<Handler>>();
	return {
		on(name: string, handler: Handler) {
			const set = handlers.get(name) ?? new Set<Handler>();
			set.add(handler);
			handlers.set(name, set);
			return { off: () => set.delete(handler) };
		},
		trigger(name: string, ...args: unknown[]) {
			for (const handler of handlers.get(name) ?? []) handler(...args);
		},
	};
}

/** A note the plugin can read and write: the playground's text. */
export interface EditableNote {
	read(): string;
	write(text: string): void;
}

/** Notes by path; the plugin finds them with `getFileByPath`. */
const notes = new Map<string, EditableNote>();

const workspace = { ...events(), getLeavesOfType: () => [] as unknown[] };
const metadataCache = { ...events(), getCache: () => null };
const vault = {
	...events(),
	getFileByPath: (path: string) => (notes.has(path) ? { path } : null),
	/** As Obsidian's: runs `edit` on the note's text and saves what it returns. */
	process(file: { path: string }, edit: (text: string) => string): Promise<string> {
		const note = notes.get(file.path);
		if (!note) return Promise.reject(new Error(`No note at ${file.path}`));
		const text = edit(note.read());
		note.write(text);
		return Promise.resolve(text);
	},
};

// alphaTab draws tabs in fixed colours, so the plugin redraws them on Obsidian's 'css-change'.
// On the site the theme is <html data-theme>.
new MutationObserver(() => workspace.trigger('css-change')).observe(document.documentElement, {
	attributes: true,
	attributeFilter: ['data-theme'],
});

const host: SongBlockHost = {
	app: { workspace, metadataCache, vault } as unknown as SongBlockHost['app'],
	// The plugin's default settings, as a new install has them.
	settings: { ...DEFAULT_SETTINGS },
	blocks: new Set(),
	scroller: new AutoScroller(() => DEFAULT_SETTINGS.autoscrollSpeed),
	metronome: new Metronome(() => DEFAULT_SETTINGS.metronomeVolume),
	practice: new PracticeSpeeds(),
};

/**
 * Draws `song` into `el`, as Obsidian would draw the note's songsheet block. With `note`, the
 * block is the first songsheet block of that note's text, which the plugin can edit.
 */
export function mountSong(el: HTMLElement, song: ExampleSong, note?: EditableNote): SongBlock {
	if (note) notes.set(song.sourcePath, note);
	const ctx = {
		docId: song.sourcePath,
		sourcePath: song.sourcePath,
		frontmatter: song.properties,
		addChild: () => undefined,
		getSectionInfo: () => (note ? sectionInfo(note.read()) : null),
	};
	const block = new SongBlock(el, host, song.source, ctx);
	block.load();
	return block;
}

/** Where the note's first songsheet block is, as Obsidian's `getSectionInfo` gives it. */
function sectionInfo(text: string): { text: string; lineStart: number; lineEnd: number } | null {
	const block = findSongBlocks(text.split(/\r?\n/), DEFAULT_SETTINGS.blockName)[0];
	return block ? { text, lineStart: block.start, lineEnd: block.end } : null;
}
