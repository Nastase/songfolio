/**
 * The playground in the browser. The note's text (properties and one songsheet block) is the
 * only state: typing edits its block, the toolbar edits it with the plugin's own transpose and
 * property code, and the song's own buttons (transpose, the shape chooser) edit it through the
 * stand-in vault in demo/mount.ts. After each change the song is drawn again by the plugin's
 * SongBlock, and the address keeps the note so it can be shared. Nothing leaves the browser.
 */
import type { SongBlock } from '../../../src/render';
import type { PlaygroundExample } from './examples';
import { decodeNote, encodeNote, instrumentOf, noteParts, transposeNote, withBody, withInstrument } from './note';

/** How long typing must pause before the song is drawn again. */
const REDRAW_DELAY = 300;
const COPIED_FOR = 2000;
/** The callout's warning triangle, as path data (24px grid). */
const WARNING_ICON =
	'M12 9v4M12 17h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z';

const root = document.querySelector<HTMLElement>('[data-playground]');
if (root) start(root);

function start(root: HTMLElement): void {
	const examples = JSON.parse(root.dataset.examples ?? '[]') as PlaygroundExample[];
	const find = <T extends Element = HTMLElement>(selector: string): T => {
		const el = root.querySelector<T>(selector);
		if (!el) throw new Error(`Playground: no ${selector}`);
		return el;
	};
	const source = find<HTMLTextAreaElement>('[data-source]');
	const head = find('[data-head]');
	const close = find('[data-close]');
	const file = find('[data-file]');
	const key = find('[data-key]');
	const instrument = find<HTMLSelectElement>('[data-instrument]');
	const errors = find('[data-errors]');
	const song = find('[data-song]');
	const panes = find('[data-panes]');
	const copy = find<HTMLButtonElement>('[data-copy]');
	const copyLabel = copy.querySelector('span') ?? copy;
	const copyText = copyLabel.textContent ?? '';

	let note = initialNote(examples);
	let block: SongBlock | null = null;
	let timer: number | undefined;

	/** The note as it would be saved in Obsidian, for the address and the stand-in vault. */
	const editable = {
		read: () => note,
		write: (text: string) => {
			setNote(text, true);
			draw();
		},
	};

	/** Shows `text` as the note; `fillSource` puts its block in the textarea (not while typing). */
	function setNote(text: string, fillSource: boolean): void {
		note = text;
		const parts = noteParts(note);
		if (!parts) return;
		if (fillSource && source.value !== parts.body) source.value = parts.body;
		head.textContent = [parts.before, parts.open].filter((part) => part !== '').join('\n');
		close.textContent = parts.close;
		file.textContent = `Songs / ${parts.properties.title ?? 'Untitled'}.md`;
		key.textContent = parts.properties.key ?? '–';
		instrument.value = instrumentOf(note);
		for (const button of root.querySelectorAll<HTMLElement>('[data-example]')) {
			const example = examples.find((item) => item.id === button.dataset.example);
			button.setAttribute('aria-pressed', String(example?.note === note));
		}
		keepInAddress();
	}

	/** Draws the note's song again, now. */
	function draw(): void {
		window.clearTimeout(timer);
		timer = undefined;
		void drawSong();
	}

	async function drawSong(): Promise<void> {
		const parts = noteParts(note);
		if (!parts) return;
		// Also installs Obsidian's DOM helpers (createDiv, createSvg), used below and in showErrors.
		const { mountSong } = await import('../demo/mount');
		// Keep the box's height while the new song (and any tab) is drawn, so the view does not jump.
		song.style.minHeight = `${song.offsetHeight}px`;
		block?.unload();
		song.replaceChildren();
		const target = song.createDiv();
		const title = parts.properties.title ?? 'Untitled';
		const drawn = mountSong(target, { sourcePath: `Songs/${title}.md`, properties: parts.properties, source: parts.body }, editable);
		block = drawn;
		showErrors(target);
		void drawn.ready.then(() => {
			if (block === drawn) song.style.removeProperty('min-height');
		});
	}

	/** Moves the plugin's list of block errors into the site's callout, which is a live region. */
	function showErrors(target: HTMLElement): void {
		const list = target.querySelector('.songfolio-errors');
		if (!list) {
			errors.replaceChildren();
			return;
		}
		errors.replaceChildren();
		const callout = errors.createDiv({ cls: 'sf-callout pg-errors' });
		const icon = callout.createSvg('svg', {
			cls: 'sf-callout__icon',
			attr: {
				viewBox: '0 0 24 24',
				fill: 'none',
				stroke: 'currentColor',
				'stroke-width': 2,
				'stroke-linecap': 'round',
				'stroke-linejoin': 'round',
				'aria-hidden': 'true',
			},
		});
		icon.createSvg('path', { attr: { d: WARNING_ICON } });
		callout.append(list);
	}

	/** The address keeps the note: nothing for the first example, its id for another, else the text. */
	function keepInAddress(): void {
		const example = examples.find((item) => item.note === note);
		const hash = example === examples[0] ? '' : example ? `#example=${example.id}` : `#note=${encodeNote(note)}`;
		if (hash === window.location.hash) return;
		history.replaceState(history.state, '', `${window.location.pathname}${window.location.search}${hash}`);
	}

	source.addEventListener('input', () => {
		setNote(withBody(note, source.value), false);
		window.clearTimeout(timer);
		timer = window.setTimeout(draw, REDRAW_DELAY);
	});

	instrument.addEventListener('change', () => {
		setNote(withInstrument(note, instrument.value), true);
		draw();
	});

	for (const button of root.querySelectorAll<HTMLElement>('[data-transpose]')) {
		button.addEventListener('click', () => {
			setNote(transposeNote(note, Number(button.dataset.transpose)), true);
			draw();
		});
	}

	for (const button of root.querySelectorAll<HTMLElement>('[data-example]')) {
		button.addEventListener('click', () => {
			const example = examples.find((item) => item.id === button.dataset.example);
			if (!example || example.note === note) return;
			setNote(example.note, true);
			draw();
		});
	}

	let copied: number | undefined;
	copy.addEventListener('click', () => {
		const done = (label: string) => {
			copyLabel.textContent = label;
			window.clearTimeout(copied);
			copied = window.setTimeout(() => (copyLabel.textContent = copyText), COPIED_FOR);
		};
		navigator.clipboard
			.writeText(`${note}\n`)
			.then(() => done(copy.dataset.copied ?? copyText))
			.catch(() => done(copy.dataset.failed ?? copyText));
	});

	for (const button of root.querySelectorAll<HTMLElement>('[data-pane]')) {
		button.addEventListener('click', () => {
			const pane = button.dataset.pane ?? 'edit';
			panes.dataset.panes = pane;
			for (const other of root.querySelectorAll<HTMLElement>('[data-pane]')) {
				other.setAttribute('aria-pressed', String(other === button));
			}
			// A redraw still waiting for typing to pause happens now, before the song is shown.
			if (pane === 'preview' && timer !== undefined) draw();
		});
	}

	setNote(note, true);
	draw();
}

/** The note the address holds (`#note=…` or `#example=…`), else the first example's. */
function initialNote(examples: readonly PlaygroundExample[]): string {
	const params = new URLSearchParams(window.location.hash.slice(1));
	const shared = params.get('note');
	const text = shared === null ? null : decodeNote(shared);
	if (text !== null && noteParts(text)) return text;
	const example = examples.find((item) => item.id === params.get('example')) ?? examples[0];
	return example?.note ?? '';
}
