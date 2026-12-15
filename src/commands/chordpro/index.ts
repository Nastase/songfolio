import { Notice, Platform } from 'obsidian';
import type SongfolioPlugin from '../../main';
import { importEntries } from '../import';
import { ImportModal } from '../import/importModal';

/** The extensions ChordPro files use (R24). */
const EXTENSIONS = ['.cho', '.chordpro', '.chopro', '.crd', '.pro'];

/**
 * "Import ChordPro files" (R24): a file picker for one or more ChordPro files, then the import
 * dialog with their songs; each song becomes its own note. The files are read only when chosen.
 */
export function registerChordProImportCommand(plugin: SongfolioPlugin): void {
	plugin.addCommand({
		id: 'import-chordpro-files',
		name: 'Import ChordPro files',
		callback: () => {
			void chooseFiles().then(async (files) => {
				if (files.length === 0) return;
				const texts = await Promise.all(files.map(readText));
				const chosen = { names: files.map((file) => file.name), text: texts.join('\n{new_song}\n') };
				new ImportModal(
					plugin.app,
					plugin.settings.defaultInstrument,
					(entries) => void importEntries(plugin, entries),
					chosen,
				).open();
			}).catch((error: unknown) => {
				console.error('Songfolio: could not read the files', error);
				new Notice(`Could not read the files: ${error instanceof Error ? error.message : String(error)}`);
			});
		},
	});
}

/**
 * Opens the system file picker. On desktop it offers ChordPro files only; Android's picker greys
 * out files whose type it does not know, as `.cho`, so there any file can be picked.
 * Resolves with no files when the picker is closed.
 */
function chooseFiles(): Promise<File[]> {
	const input = createEl('input', { type: 'file' });
	input.multiple = true;
	if (Platform.isDesktop) input.accept = EXTENSIONS.join(',');
	return new Promise((resolve) => {
		input.addEventListener('change', () => resolve(Array.from(input.files ?? [])));
		input.addEventListener('cancel', () => resolve([]));
		input.click();
	});
}

/** A file's text: UTF-8, or Windows-1252 for older files that are not valid UTF-8. */
async function readText(file: File): Promise<string> {
	const bytes = await file.arrayBuffer();
	try {
		return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
	} catch {
		return new TextDecoder('windows-1252').decode(bytes);
	}
}
