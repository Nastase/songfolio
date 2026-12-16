/**
 * Draws a song on the site with the plugin's own SongBlock: the same parser, renderers and
 * alphaTab setup as in Obsidian. The host and context below stand in for the plugin and the note:
 * nothing can be written back, so transposing and saving a shape show the plugin's notice, and
 * autoscroll and edit-on-click find no note to act on.
 */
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

const workspace = { ...events(), getLeavesOfType: () => [] as unknown[] };
const metadataCache = { ...events(), getCache: () => null };
const vault = events();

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
};

/** Draws `song` into `el`, as Obsidian would draw the note's songsheet block. */
export function mountSong(el: HTMLElement, song: ExampleSong): SongBlock {
	const ctx = {
		docId: song.sourcePath,
		sourcePath: song.sourcePath,
		frontmatter: song.properties,
		addChild: () => undefined,
		getSectionInfo: () => null,
	};
	const block = new SongBlock(el, host, song.source, ctx as unknown as ConstructorParameters<typeof SongBlock>[3]);
	block.load();
	return block;
}
