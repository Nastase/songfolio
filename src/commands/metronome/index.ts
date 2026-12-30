import type SongfolioPlugin from '../../main';
import { stepPractice } from '../../play/metronome/practice';
import type { SongBlock } from '../../render';
import { addSongCommand } from '../scroll';

/** The metronome and practice speed commands (R28), for the song on screen in the active note. */
export function registerMetronomeCommands(plugin: SongfolioPlugin): void {
	const { metronome, scroller } = plugin;
	const playing = (block: SongBlock) => metronome.isOn(block) || scroller.isScrolling(block);
	addSongCommand(plugin, { id: 'toggle-metronome', name: 'Start or stop metronome' }, playing, (block) =>
		block.toggleMetronome(),
	);
	addSongCommand(plugin, { id: 'practice-slower', name: 'Practice slower' }, playing, (block) =>
		block.setPractice(stepPractice(block.practice, -1)),
	);
	addSongCommand(plugin, { id: 'practice-faster', name: 'Practice faster' }, playing, (block) =>
		block.setPractice(stepPractice(block.practice, 1)),
	);
}
