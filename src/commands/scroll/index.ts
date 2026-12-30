import { MarkdownView, Notice } from 'obsidian';
import type SongfolioPlugin from '../../main';
import type { SongBlock } from '../../render';

/** "Start or stop autoscroll" (R17), for the song on screen in the active note. */
export function registerScrollCommand(plugin: SongfolioPlugin): void {
	const { scroller } = plugin;
	addSongCommand(
		plugin,
		{ id: 'toggle-autoscroll', name: 'Start or stop autoscroll' },
		(block) => scroller.isScrolling(block),
		(block) => scroller.toggle(block),
	);
}

/** Adds a command for the song on screen in the active note; `playing` picks it among several. */
export function addSongCommand(
	plugin: SongfolioPlugin,
	command: { id: string; name: string },
	playing: (block: SongBlock) => boolean,
	run: (block: SongBlock) => void,
): void {
	plugin.addCommand({
		...command,
		checkCallback: (checking) => {
			const view = plugin.app.workspace.getActiveViewOfType(MarkdownView);
			if (!view) return false;
			if (checking) return true;
			const block = songOnScreen(plugin.blocks, view.containerEl, playing);
			if (block) run(block);
			else new Notice('There is no song on screen in this note.');
			return true;
		},
	});
}

/**
 * The song a playing command acts on: the one playing, else the first whose body is on screen in the
 * view (in reading view or in live preview).
 */
function songOnScreen(
	blocks: ReadonlySet<SongBlock>,
	viewEl: HTMLElement,
	playing: (block: SongBlock) => boolean,
): SongBlock | null {
	const shown = [...blocks].filter((block) => viewEl.contains(block.containerEl) && block.containerEl.isShown());
	const running = shown.find(playing);
	if (running) return running;
	const view = viewEl.getBoundingClientRect();
	const onScreen = shown
		.map((block) => ({ block, rect: block.containerEl.getBoundingClientRect() }))
		.filter(({ rect }) => rect.bottom > view.top && rect.top < view.bottom)
		.sort((a, b) => a.rect.top - b.rect.top);
	return onScreen[0]?.block ?? null;
}
