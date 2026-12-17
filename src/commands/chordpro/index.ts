import { MarkdownView, normalizePath, Notice, Platform, TFile, type App } from 'obsidian';
import { joinSongs, writeChordPro } from '../../chordpro/write';
import type SongfolioPlugin from '../../main';
import { resolveInstrument } from '../../model/instrument';
import { parseSong } from '../../parser';
import { readMeta } from '../../parser/properties';
import { importEntries } from '../import';
import { ImportModal } from '../import/importModal';
import { ensureFolder, hasActiveNote, isUnset } from '../note';
import { blockAt, findSongBlocks, splitLines } from '../songBlocks';
import { songFileName } from '../songNote';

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

// --- Export (R25) --------------------------------------------------------------------------------

/** The songs of the active note as ChordPro, and where they came from. */
interface Export {
	text: string;
	songs: number;
	/** `Artist - Title`, from the note's properties. */
	name: string;
	file: TFile;
}

/**
 * The songs of the active note as ChordPro (R25): the songsheet block under the cursor in live
 * preview or source mode, otherwise every block in the note, separated by `{new_song}`. Each
 * song takes the note's properties. Null, with a notice, when the note holds no song.
 */
function exportActiveNote(app: App, settings: { blockName: string; defaultInstrument: string }): Export | null {
	const view = app.workspace.getActiveViewOfType(MarkdownView);
	const file = view?.file;
	if (!view || !file) return null;

	const { lines } = splitLines(view.getViewData());
	const blocks = findSongBlocks(lines, settings.blockName);
	if (blocks.length === 0) {
		new Notice('There is no song in this note.');
		return null;
	}
	const cursor = view.getMode() === 'source' ? view.editor.getCursor().line : null;
	const atCursor = cursor === null ? null : blockAt(blocks, cursor);

	const meta = readMeta(app.metadataCache.getFileCache(file)?.frontmatter, file.basename);
	const { instrument } = resolveInstrument(meta.instrument, settings.defaultInstrument);
	const songs = (atCursor ? [atCursor] : blocks).map((block) =>
		writeChordPro(parseSong(lines.slice(block.start + 1, block.end).join('\n')), meta, instrument),
	);
	return { text: joinSongs(songs), songs: songs.length, name: songFileName(meta.title, meta.artist), file };
}

function songs(count: number): string {
	return count === 1 ? 'Song' : `${count} songs`;
}

/**
 * Writes `Artist - Title.cho` in the ChordPro export folder, created if missing, or next to the
 * note when that setting is empty. It goes through the vault so it works on Android; an earlier
 * export of the same song is replaced. Returns the file and whether it was replaced.
 */
async function writeFile(
	app: App,
	exported: Export,
	exportFolder: string,
): Promise<{ path: string; replaced: boolean }> {
	const folder = isUnset(exportFolder) ? exported.file.parent : await ensureFolder(app, exportFolder);
	const base = folder && !folder.isRoot() ? `${folder.path}/` : '';
	const path = normalizePath(`${base}${exported.name}.cho`);
	const existing = app.vault.getAbstractFileByPath(path);
	if (existing instanceof TFile) {
		await app.vault.modify(existing, exported.text);
		return { path, replaced: true };
	}
	if (existing) throw new Error(`${path} is a folder.`);
	await app.vault.create(path, exported.text);
	return { path, replaced: false };
}

function failed(action: string, error: unknown): void {
	console.error(`Songfolio: could not ${action}`, error);
	new Notice(`Could not ${action}: ${error instanceof Error ? error.message : String(error)}`);
}

/** "Copy song as ChordPro" and "Export song as ChordPro file" (R25). */
export function registerChordProExportCommands(plugin: SongfolioPlugin): void {
	const { app } = plugin;

	plugin.addCommand({
		id: 'copy-song-as-chordpro',
		name: 'Copy song as ChordPro',
		checkCallback: (checking) => {
			if (!hasActiveNote(app)) return false;
			if (checking) return true;
			const exported = exportActiveNote(app, plugin.settings);
			if (!exported) return true;
			navigator.clipboard
				.writeText(exported.text)
				.then(() => new Notice(`${songs(exported.songs)} copied as ChordPro.`))
				.catch((error: unknown) => failed('copy the song', error));
			return true;
		},
	});

	plugin.addCommand({
		id: 'export-song-as-chordpro',
		name: 'Export song as ChordPro file',
		checkCallback: (checking) => {
			if (!hasActiveNote(app)) return false;
			if (checking) return true;
			const exported = exportActiveNote(app, plugin.settings);
			if (!exported) return true;
			writeFile(app, exported, plugin.settings.exportFolder)
				.then(({ path, replaced }) => new Notice(`${replaced ? 'Replaced' : 'Saved'} ${path}.`))
				.catch((error: unknown) => failed('export the song', error));
			return true;
		},
	});
}
