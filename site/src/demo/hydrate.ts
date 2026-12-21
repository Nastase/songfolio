/**
 * Draws every `.sf-demo[data-song]` on the page with the plugin's own code. The plugin code is a
 * dynamic import, fetched only when the page has a demo, after the page itself. Used by SongDemo
 * and by the docs, whose Markdown turns `songsheet` fences into the same markup.
 */
import type { ExampleSong } from './songs';

const demos = [...document.querySelectorAll<HTMLElement>('.sf-demo[data-song]')].filter((demo) => !demo.dataset.mounted);
if (demos.length > 0) {
	// Also installs Obsidian's DOM helpers (createDiv).
	const { mountSong } = await import('./mount');
	for (const demo of demos) {
		const song = JSON.parse(demo.dataset.song ?? '{}') as ExampleSong;
		demo.dataset.mounted = '';
		demo.querySelector('.sf-demo__source')?.remove();
		mountSong(demo.createDiv(), song);
	}
}
