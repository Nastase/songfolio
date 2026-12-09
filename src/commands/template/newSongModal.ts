import { Modal, Setting, type App, type ButtonComponent } from 'obsidian';
import { INSTRUMENT_NAMES } from '../../settings/values';

export interface NewSong {
	title: string;
	artist: string | null;
	/** Instrument id. */
	instrument: string;
}

/** Asks for the title, artist and instrument of a new song; the title is required. */
export class NewSongModal extends Modal {
	private title = '';
	private artist = '';
	private button: ButtonComponent | null = null;

	/** `instrument` is the one chosen first: the default instrument setting. */
	constructor(
		app: App,
		private instrument: string,
		private readonly onSubmit: (song: NewSong) => void,
	) {
		super(app);
	}

	onOpen(): void {
		this.setTitle('New song');
		const { contentEl } = this;

		new Setting(contentEl).setName('Title').addText((text) => {
			text.setPlaceholder('Song title').onChange((value) => {
				this.title = value;
				this.button?.setDisabled(this.title.trim() === '');
			});
			this.submitOnEnter(text.inputEl);
			window.setTimeout(() => text.inputEl.focus(), 0);
		});
		new Setting(contentEl).setName('Artist').addText((text) => {
			text.setPlaceholder('Artist').onChange((value) => (this.artist = value));
			this.submitOnEnter(text.inputEl);
		});
		new Setting(contentEl).setName('Instrument').addDropdown((dropdown) =>
			dropdown
				.addOptions(INSTRUMENT_NAMES)
				.setValue(this.instrument)
				.onChange((value) => (this.instrument = value)),
		);
		new Setting(contentEl).addButton((button) => {
			this.button = button;
			button.setButtonText('Create').setCta().setDisabled(true).onClick(() => this.submit());
		});
	}

	onClose(): void {
		this.contentEl.empty();
	}

	private submitOnEnter(input: HTMLInputElement): void {
		input.addEventListener('keydown', (event) => {
			if (event.key === 'Enter' && !event.isComposing) {
				event.preventDefault();
				this.submit();
			}
		});
	}

	private submit(): void {
		const title = this.title.trim();
		if (title === '') return;
		this.close();
		this.onSubmit({ title, artist: this.artist.trim() || null, instrument: this.instrument });
	}
}
