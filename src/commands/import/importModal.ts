import {
	debounce,
	Modal,
	Setting,
	type App,
	type ButtonComponent,
	type DropdownComponent,
	type TextComponent,
} from 'obsidian';
import {
	describeLeftOut,
	looksLikeChordPro,
	readChordPro,
	totalLeftOut,
	type ChordProSong,
} from '../../chordpro/read';
import { instrumentById, type Instrument } from '../../model/instrument';
import { INSTRUMENT_NAMES } from '../../settings/values';
import { parseSong } from '../../parser';
import { checkShapes } from '../../parser/shape';
import { songFileName } from '../songNote';
import { importSong, type ImportedSong } from './convert';

/** A song to import, with the title and artist its note gets. */
export interface ImportEntry {
	song: ImportedSong;
	title: string;
	artist: string | null;
}

/** ChordPro files chosen to import, read as one text (songs apart with `{new_song}`). */
export interface ChosenFiles {
	names: string[];
	text: string;
}

/**
 * "Import song from clipboard" (R11, R24): a paste box filled from the clipboard, the title and
 * artist found (editable), the instrument (the one the paste names, else the default instrument),
 * and a summary of what will be imported, updated as the text changes.
 * The clipboard cannot always be read (on Android it may be refused), so the box can be pasted
 * into by hand.
 *
 * ChordPro is recognised by its directives and inline chords; a paste or files holding several
 * songs import as one note each, named from their own title and artist, so the title and artist
 * fields are hidden, and each song gets its own instrument dropdown in place of the one for the
 * song. With `files`, the dialog shows the files' songs instead of the paste box.
 */
export class ImportModal extends Modal {
	private songs: ImportedSong[] = [];
	/** The same songs, read as ChordPro; empty for a paste that is not. */
	private chordProSongs: ChordProSong[] = [];
	private chordPro = false;
	private leftOut = '';
	private title = '';
	private artist = '';
	/** Fields you typed in keep your text when the paste changes. */
	private titleEdited = false;
	private artistEdited = false;
	/** The instrument picked in the dropdown; until then it follows the paste. */
	private chosenInstrument: string | null = null;
	/** Instruments picked for ChordPro songs, by their place in the text. */
	private readonly choices = new Map<number, Instrument>();
	/** How many ChordPro songs the choices were made for. */
	private chordProCount = 0;

	private paste!: HTMLTextAreaElement;
	private titleSetting!: Setting;
	private artistSetting!: Setting;
	private titleField!: TextComponent;
	private artistField!: TextComponent;
	private instrumentSetting!: Setting;
	private instrumentField!: DropdownComponent;
	private songsEl!: HTMLElement;
	private summaryEl!: HTMLElement;
	private button: ButtonComponent | null = null;

	/** `defaultInstrument` is the instrument of a paste that names none. */
	constructor(
		app: App,
		private readonly defaultInstrument: string,
		private readonly onSubmit: (entries: ImportEntry[]) => void,
		private readonly files: ChosenFiles | null = null,
	) {
		super(app);
	}

	onOpen(): void {
		this.setTitle(this.files ? 'Import ChordPro files' : 'Import song');
		this.modalEl.addClass('songfolio-import-modal');
		const { contentEl } = this;

		const { files } = this;
		contentEl.createEl('p', {
			cls: 'setting-item-description',
			text: files
				? `${files.names.length === 1 ? 'File' : 'Files'}: ${files.names.join(', ')}`
				: 'Paste a song copied from a chord site, or ChordPro: chords over lyrics, with any tab.',
		});
		this.paste = contentEl.createEl('textarea', {
			cls: 'songfolio-import-paste',
			attr: { placeholder: 'Paste the song here', spellcheck: 'false', rows: '10' },
		});
		if (files) {
			this.paste.value = files.text;
			this.paste.hide();
		}
		const update = debounce(() => this.update(), 200, true);
		this.paste.addEventListener('input', update);

		this.titleSetting = new Setting(contentEl).setName('Title').addText((text) => {
			this.titleField = text;
			text.setPlaceholder('Song title').onChange((value) => {
				this.title = value;
				this.titleEdited = true;
				this.updateButton();
			});
		});
		this.artistSetting = new Setting(contentEl).setName('Artist').addText((text) => {
			this.artistField = text;
			text.setPlaceholder('Artist').onChange((value) => {
				this.artist = value;
				this.artistEdited = true;
			});
		});
		this.instrumentSetting = new Setting(contentEl).setName('Instrument').addDropdown((dropdown) => {
			this.instrumentField = dropdown;
			dropdown
				.addOptions(INSTRUMENT_NAMES)
				.setValue(this.defaultInstrument)
				.onChange((value) => {
					const song = this.chordProSongs[0];
					if (song) this.choose(song, value);
					else {
						this.chosenInstrument = value;
						this.update();
					}
				});
		});

		this.songsEl = contentEl.createDiv();
		this.summaryEl = contentEl.createDiv({ cls: 'songfolio-import-summary' });
		new Setting(contentEl).addButton((button) => {
			this.button = button;
			button.setButtonText('Import').setCta().setDisabled(true).onClick(() => this.submit());
		});

		this.update();
		if (!files) void this.readClipboard();
	}

	onClose(): void {
		this.contentEl.empty();
	}

	/** Fills the paste box from the clipboard, if it can be read and the box is still empty. */
	private async readClipboard(): Promise<void> {
		let text = '';
		try {
			text = await navigator.clipboard.readText();
		} catch {
			// Refused or not available: the box stays empty to paste into.
		}
		if (text.trim() !== '' && this.paste.value.trim() === '') {
			this.paste.value = text;
			this.update();
		} else {
			this.paste.focus();
		}
	}

	/** Reads a ChordPro song again for the instrument picked for it. */
	private choose(song: ChordProSong, instrument: string): void {
		this.choices.set(song.index, instrumentById(instrument));
		this.update();
	}

	private update(): void {
		const text = this.paste.value;
		const chosen = this.chosenInstrument;
		const instrument = instrumentById(chosen ?? this.defaultInstrument);
		const options = { instrument, chosen: chosen !== null };
		this.chordPro = this.files !== null || looksLikeChordPro(text);
		this.chordProSongs = [];
		if (text.trim() === '') {
			this.songs = [];
			this.leftOut = '';
		} else if (this.chordPro) {
			const chordProOptions = { instrument: instrumentById(this.defaultInstrument), choices: this.choices };
			let songs = readChordPro(text, chordProOptions);
			if (songs.length !== this.chordProCount && this.choices.size > 0) {
				// The paste now holds other songs: the choices were for the songs it held.
				this.choices.clear();
				songs = readChordPro(text, chordProOptions);
			}
			this.chordProCount = songs.length;
			this.chordProSongs = songs;
			this.songs = songs;
			this.leftOut = describeLeftOut(totalLeftOut(songs.map((song) => song.leftOut)));
		} else {
			this.songs = [importSong(text, options)];
			this.leftOut = '';
		}

		const first = this.songs[0] ?? null;
		const single = this.songs.length <= 1;
		this.titleSetting.settingEl.toggle(single);
		this.artistSetting.settingEl.toggle(single);
		this.instrumentSetting.settingEl.toggle(single);
		this.instrumentField.setValue((first?.instrument ?? instrument).id);
		if (!this.titleEdited) {
			this.title = first?.title ?? '';
			this.titleField.setValue(this.title);
		}
		if (!this.artistEdited) {
			this.artist = first?.artist ?? '';
			this.artistField.setValue(this.artist);
		}
		this.renderSongs();
		this.renderSummary();
		this.updateButton();
	}

	/** Several songs: one row each, with the instrument it is imported for. */
	private renderSongs(): void {
		this.songsEl.empty();
		if (this.chordProSongs.length < 2) return;
		for (const song of this.chordProSongs) {
			new Setting(this.songsEl)
				.setName(songFileName(song.title ?? 'Untitled song', song.artist))
				.setDesc(song.named ? '' : 'No instrument named in the file')
				.addDropdown((dropdown) =>
					dropdown
						.addOptions(INSTRUMENT_NAMES)
						.setValue(song.instrument.id)
						.onChange((value) => this.choose(song, value)),
				);
		}
	}

	private renderSummary(): void {
		this.summaryEl.empty();
		const { songs } = this;
		if (songs.length === 0) {
			if (this.chordPro && this.paste.value.trim() !== '') this.summaryEl.setText('Read as ChordPro · No songs');
			return;
		}
		const errors = songs.reduce((sum, song) => sum + songErrors(song), 0);
		const song = songs[0];
		const parts: (string | null)[] = [this.chordPro ? 'Read as ChordPro' : null];
		if (songs.length === 1 && song) {
			const parsed = parseSong(song.body);
			const items = parsed.sections.flatMap((section) => section.items);
			parts.push(
				song.key ? `Key ${song.key}` : null,
				song.capo ? `Capo ${song.capo}` : null,
				song.tuning ? `Tuning ${song.tuning}` : null,
				plural(parsed.sections.filter((section) => section.name !== null).length, 'section'),
				plural(items.filter((item) => item.kind === 'ascii').length, 'tab'),
			);
		} else {
			parts.push(plural(songs.length, 'song'));
		}
		parts.push(errors > 0 ? plural(errors, 'error') : null);
		this.summaryEl.createDiv({ text: parts.filter((part) => part !== null).join(' · ') });
		this.summaryEl.toggleClass('mod-warning', errors > 0);

		if (this.leftOut !== '') this.summaryEl.createDiv({ text: `Left out: ${this.leftOut}.` });
	}

	private updateButton(): void {
		const count = this.songs.length;
		this.button?.setButtonText(count > 1 ? `Import ${count} songs` : 'Import');
		this.button?.setDisabled(count === 0 || (count === 1 && this.title.trim() === ''));
	}

	private submit(): void {
		const { songs } = this;
		const first = songs[0];
		if (!first) return;
		let entries: ImportEntry[];
		if (songs.length === 1) {
			const title = this.title.trim();
			if (title === '') return;
			entries = [{ song: first, title, artist: this.artist.trim() || null }];
		} else {
			entries = songs.map((song) => ({ song, title: song.title ?? 'Untitled song', artist: song.artist }));
		}
		this.close();
		this.onSubmit(entries);
	}
}

/** Parser errors and shapes that do not fit the instrument. */
function songErrors(song: ImportedSong): number {
	const parsed = parseSong(song.body);
	return parsed.errors.length + checkShapes(parsed, song.instrument).length;
}

function plural(count: number, word: string): string {
	return `${count} ${word}${count === 1 ? '' : 's'}`;
}
