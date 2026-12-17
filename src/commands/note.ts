import { MarkdownView, moment, normalizePath, Notice, TFile, TFolder, type App, type Editor } from 'obsidian';
import type { SongfolioSettings } from '../settings';
import { assignPropertyTypes } from './propertyTypes';
import { blockAt, findSongBlocks, renderedBlock, splitLines, type SongBlockRange } from './songBlocks';
import { codeBlock, songFileName, songProperties, type SongValues } from './songNote';

/**
 * The folder for new songs: the song folder setting, created if missing, or Obsidian's default
 * location for new notes when the setting is empty.
 */
export async function songFolder(app: App, settings: SongfolioSettings): Promise<TFolder> {
	if (isUnset(settings.songFolder)) {
		return app.fileManager.getNewFileParent(app.workspace.getActiveFile()?.path ?? '');
	}
	return ensureFolder(app, settings.songFolder);
}

/** Whether a folder setting is empty, which means the default location. */
export function isUnset(folder: string): boolean {
	const path = normalizePath(folder.trim());
	return path === '' || path === '/';
}

/** The vault folder at the path, created if missing. Throws when a file has that path. */
export async function ensureFolder(app: App, folder: string): Promise<TFolder> {
	const path = normalizePath(folder.trim());
	const existing = app.vault.getAbstractFileByPath(path);
	if (existing instanceof TFolder) return existing;
	if (existing) throw new Error(`${path} is a file, not a folder.`);
	return app.vault.createFolder(path);
}

/** A path in the folder that no file uses yet: `name.ext`, then `name 2.ext`, `name 3.ext`… */
export function freePath(app: App, folder: TFolder, name: string, extension: string): string {
	const base = folder.isRoot() ? '' : `${folder.path}/`;
	for (let count = 1; ; count++) {
		const path = normalizePath(`${base}${name}${count === 1 ? '' : ` ${count}`}.${extension}`);
		if (!app.vault.getAbstractFileByPath(path)) return path;
	}
}

/** Properties of the song template note, or null when there is none or it cannot be read. */
function templateProperties(app: App, settings: SongfolioSettings): Record<string, unknown> | null {
	const path = settings.templatePath.trim();
	if (path === '') return null;
	const file = app.vault.getAbstractFileByPath(normalizePath(path));
	if (!(file instanceof TFile)) {
		new Notice(`Song template ${path} was not found, so the default properties are used.`);
		return null;
	}
	const frontmatter = app.metadataCache.getFileCache(file)?.frontmatter;
	return frontmatter ? structuredClone(frontmatter) : null;
}

/** Moment.js as far as Songfolio uses it: now, formatted. */
type Now = () => { format(format: string): string };

/**
 * The current date and time in a Moment.js format, as `{{date:…}}` in a template asks for, with
 * the Moment.js that Obsidian ships. Typed here: a type check that cannot resolve Moment.js's own
 * types (Obsidian's community review) would otherwise read the call as `any`.
 */
function formatNow(format: string): string {
	return (moment as unknown as Now)().format(format);
}

/**
 * Creates a song note in the song folder, named `Artist - Title`, with its properties (and
 * `extra` ones, see `songProperties`) and a block holding `body`, then opens it.
 */
export async function createSongNote(
	app: App,
	settings: SongfolioSettings,
	values: SongValues,
	body: string,
	extra: Record<string, unknown> = {},
): Promise<TFile> {
	const marker = { name: settings.markerProperty, value: settings.markerValue };
	const template = templateProperties(app, settings);
	const properties = songProperties(values, marker, template, formatNow, settings.defaultInstrument, extra);
	const artist = typeof values.artist === 'string' ? values.artist : null;

	const folder = await songFolder(app, settings);
	const path = freePath(app, folder, songFileName(values.title, artist), 'md');
	// The leading newline leaves a blank line between the properties and the block.
	const file = await app.vault.create(path, `\n${codeBlock(settings.blockName, body)}`);
	// Obsidian writes the YAML, so any value a template holds is quoted the way it expects.
	await app.fileManager.processFrontMatter(file, (frontmatter: Record<string, unknown>) => {
		Object.assign(frontmatter, properties);
	});
	await assignPropertyTypes(app, marker.name);
	await app.workspace.getLeaf(false).openFile(file);
	return file;
}

// --- Editing the songs of the open note -----------------------------------------------------

/** The editor of a note, when it is open in live preview or source mode. */
export function openEditor(app: App, path: string): Editor | null {
	for (const leaf of app.workspace.getLeavesOfType('markdown')) {
		const view = leaf.view;
		if (view instanceof MarkdownView && view.file?.path === path && view.getMode() === 'source') {
			return view.editor;
		}
	}
	return null;
}

/**
 * The editor showing an element: the live preview or source view it is drawn in, when that view
 * holds the note at `path` (not a note embedding it). Null in reading view.
 */
export function editorShowing(app: App, el: HTMLElement, path: string): Editor | null {
	for (const leaf of app.workspace.getLeavesOfType('markdown')) {
		const view = leaf.view;
		if (
			view instanceof MarkdownView &&
			view.getMode() === 'source' &&
			view.file?.path === path &&
			view.contentEl.contains(el)
		) {
			return view.editor;
		}
	}
	return null;
}

/** Whether the active view is a Markdown note, where the song commands apply. */
export function hasActiveNote(app: App): boolean {
	return app.workspace.getActiveViewOfType(MarkdownView)?.file != null;
}

/** An edit of a note's lines, given the song blocks to edit. Null when nothing can be done. */
export type SongTransform<R extends { lines: string[] }> = (
	lines: readonly string[],
	blocks: readonly SongBlockRange[],
) => R | null;

/**
 * Edits the songs of the active note: the songsheet block under the cursor in live preview or
 * source mode, otherwise every songsheet block in the note.
 * Through the editor when the note is open in live preview or source mode, as one change, so
 * one Ctrl+Z undoes it; otherwise (reading view) through the vault. Returns the transform's
 * result, or null when there was no note, no song, or nothing to do.
 */
export async function editSongs<R extends { lines: string[] }>(
	app: App,
	blockName: string,
	transform: SongTransform<R>,
): Promise<R | null> {
	const view = app.workspace.getActiveViewOfType(MarkdownView);
	const file = view?.file;
	if (!view || !file) return null;

	const active = view.getMode() === 'source' ? view.editor : null;
	const editor = active ?? openEditor(app, file.path);
	const cursor = active ? active.getCursor().line : null;

	const run = (text: string): { text: string; result: R | null } => {
		const { lines, eol } = splitLines(text);
		const blocks = findSongBlocks(lines, blockName);
		const atCursor = cursor === null ? null : blockAt(blocks, cursor);
		if (blocks.length === 0) {
			new Notice('There is no song in this note.');
			return { text, result: null };
		}
		const result = transform(lines, atCursor ? [atCursor] : blocks);
		return { text: result ? result.lines.join(eol) : text, result };
	};

	if (editor) {
		const before = editor.getValue();
		const { text, result } = run(before);
		if (text !== before) replaceChanged(editor, before, text);
		return result;
	}

	let result: R | null = null;
	await app.vault.process(file, (text) => {
		const edit = run(text);
		result = edit.result;
		return edit.text;
	});
	return result;
}

/** A rendered songsheet block: where it was drawn from. */
export interface RenderedSong {
	/** The note holding the block. */
	sourcePath: string;
	/** The block's opening fence line (from 0). */
	fenceStart: number;
	/** The source the block was rendered from; the edit is refused if the note no longer has it. */
	source: string;
}

/**
 * Edits one rendered songsheet block, as `editSongs` edits the active note's: through the
 * editor when the note is open in live preview or source mode (one undo step), otherwise
 * through the vault. Returns the transform's result, or null when nothing was done.
 */
export async function editRenderedSong<R extends { lines: string[] }>(
	app: App,
	blockName: string,
	song: RenderedSong,
	transform: SongTransform<R>,
): Promise<R | null> {
	let stale = false;
	const run = (text: string): { text: string; result: R | null } => {
		const { lines, eol } = splitLines(text);
		const block = renderedBlock(lines, blockName, song.fenceStart, song.source);
		if (!block) {
			stale = true;
			return { text, result: null };
		}
		const result = transform(lines, [block]);
		return { text: result ? result.lines.join(eol) : text, result };
	};

	let result: R | null = null;
	const editor = openEditor(app, song.sourcePath);
	if (editor) {
		const before = editor.getValue();
		const edit = run(before);
		if (edit.text !== before) replaceChanged(editor, before, edit.text);
		result = edit.result;
	} else {
		const file = app.vault.getFileByPath(song.sourcePath);
		if (!file) return null;
		await app.vault.process(file, (text) => {
			const edit = run(text);
			result = edit.result;
			return edit.text;
		});
	}
	if (stale) new Notice('The song changed since it was shown. Try again.');
	return result;
}

/** Replaces only the part of the editor's text that changed, as one undoable change. */
function replaceChanged(editor: Editor, before: string, after: string): void {
	let prefix = 0;
	const shortest = Math.min(before.length, after.length);
	while (prefix < shortest && before[prefix] === after[prefix]) prefix++;
	let suffix = 0;
	while (
		suffix < shortest - prefix &&
		before[before.length - 1 - suffix] === after[after.length - 1 - suffix]
	) {
		suffix++;
	}
	replaceInPlace(editor, prefix, before.length - suffix, after.slice(prefix, after.length - suffix));
}

/** The part of CodeMirror's editor view that `replaceInPlace` uses. */
interface CodeMirrorView {
	dispatch(spec: { changes: { from: number; to: number; insert: string }; effects?: unknown }): void;
	/** Since CodeMirror 6.22: an effect that puts the view back where it is now. */
	scrollSnapshot?(): unknown;
}

/**
 * Replaces the text between two offsets as one undoable change, leaving the view where it is.
 * Obsidian's `transaction` and `replaceRange` scroll the cursor into view: in live preview, a
 * cursor at a song's opening fence brings the end of the drawn song on screen. And when the
 * change makes live preview draw the song again, the note is briefly without it, so CodeMirror
 * keeps the line after the song in place and the view jumps by the song's height. So the change
 * goes to the CodeMirror view behind the editor (`editor.cm`, as Obsidian's docs reach it),
 * which does not scroll to the cursor, with a snapshot that puts the view back where it was.
 */
export function replaceInPlace(editor: Editor, from: number, to: number, text: string): void {
	const cm = (editor as { cm?: Partial<CodeMirrorView> }).cm;
	if (typeof cm?.dispatch === 'function') {
		cm.dispatch({ changes: { from, to, insert: text }, effects: cm.scrollSnapshot?.() });
		return;
	}
	editor.transaction({ changes: [{ from: editor.offsetToPos(from), to: editor.offsetToPos(to), text }] });
}
