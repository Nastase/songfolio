import { Notice, type Editor } from 'obsidian';
import { resolveInstrument } from '../../model/instrument';
import type SongfolioPlugin from '../../main';
import { readProperty } from '../frontmatter';
import { createSongNote } from '../note';
import { blockAt, findSongBlocks } from '../songBlocks';
import { convertAsciiAt } from './asciiToTex';
import { ImportModal, type ImportEntry } from './importModal';

/** "Import song from clipboard" (R11, R24): a pasted song, or ChordPro songs, become new song notes. */
export function registerImportCommand(plugin: SongfolioPlugin): void {
	plugin.addCommand({
		id: 'import-song-from-clipboard',
		name: 'Import song from clipboard',
		callback: () => {
			new ImportModal(plugin.app, plugin.settings.defaultInstrument, (entries) => {
				void importEntries(plugin, entries);
			}).open();
		},
	});
}

/** Creates one song note per entry, in order, then says how many when there were several. */
export async function importEntries(plugin: SongfolioPlugin, entries: readonly ImportEntry[]): Promise<void> {
	let imported = 0;
	for (const { song, title, artist } of entries) {
		const { key, capo, tuning, tempo, difficulty, time, duration, tags, body } = song;
		const values = { title, artist, instrument: song.instrument.id, key, capo, tuning, tempo, difficulty, time, duration, tags };
		try {
			await createSongNote(plugin.app, plugin.settings, values, body, song.extra);
			imported++;
		} catch (error: unknown) {
			console.error('Songfolio: could not import the song', error);
			new Notice(`Could not import ${title}: ${error instanceof Error ? error.message : String(error)}`);
		}
	}
	if (entries.length > 1) {
		new Notice(imported === entries.length ? `Imported ${imported} songs.` : `Imported ${imported} of ${entries.length} songs.`);
	}
}

/**
 * "Convert ASCII tab to %tab" (R16): the ASCII tab at the cursor gets a `%tab` block below it,
 * with one line per string of the note's instrument.
 */
export function registerConvertTabCommand(plugin: SongfolioPlugin): void {
	plugin.addCommand({
		id: 'convert-ascii-tab',
		name: 'Convert ASCII tab to %tab',
		editorCallback: (editor) => convertTabAtCursor(editor, plugin.settings.blockName, plugin.settings.defaultInstrument),
	});
}

function convertTabAtCursor(editor: Editor, blockName: string, defaultInstrument: string): void {
	const cursor = editor.getCursor().line;
	const lines = editor.getValue().split('\n');
	const { instrument } = resolveInstrument(readProperty(lines, 'instrument'), defaultInstrument);
	const block = blockAt(findSongBlocks(lines, blockName), cursor);
	const insertion =
		block && cursor > block.start && cursor < block.end
			? convertAsciiAt(lines.slice(block.start + 1, block.end).join('\n'), cursor - block.start - 1, instrument)
			: null;
	if (!block || !insertion) {
		new Notice('To convert a tab, first go to a line of an ASCII tab in a song.');
		return;
	}
	const { converted } = insertion;
	if (converted.lines.length === 0) {
		new Notice(`No ${instrument.name.toLowerCase()} tab, with ${instrument.strings} strings, was found to convert.`);
		return;
	}

	const at = block.start + 1 + insertion.after;
	editor.replaceRange(`\n${insertion.lines.join('\n')}`, { line: at, ch: editor.getLine(at).length });
	editor.setCursor({ line: at + 3, ch: 0 });

	const systems = converted.systems === 1 ? 'the tab' : `${converted.systems} tab systems`;
	const notes = [
		converted.wrongStringCount > 0
			? `${converted.wrongStringCount} without ${instrument.strings} strings left out.`
			: '',
		converted.skipped > 0 ? `${converted.skipped} unknown marks skipped.` : '',
	].filter((note) => note !== '');
	new Notice(`Converted ${systems} to %tab. Every beat is an 8th note: fill in the rhythm. ${notes.join(' ')}`.trim());
}
