import { MarkdownRenderChild, Notice, type App, type MarkdownPostProcessorContext } from 'obsidian';
import { transposeRenderedSong } from '../commands/transpose';
import type { ParseError, Song, SongMeta, TabBlock } from '../model/song';
import { parseSong } from '../parser';
import { readMeta, sameMeta } from '../parser/properties';
import { byLine, checkStrumming, parseTime } from '../parser/strum';
import { songChords } from '../parser/chords';
import { checkTabTime, parseMeter, type Meter } from '../parser/tab';
import { checkTuning, parseTuning, type Tuning } from '../parser/tuning';
import { checkShapes, playableShapes } from '../parser/shape';
import { resolveInstrument, type Instrument, type ResolvedInstrument } from '../model/instrument';
import type { Metronome, MetronomeTarget } from '../play/metronome';
import { FULL_SPEED, type PracticeSpeeds } from '../play/metronome/practice';
import { songPulse, tempoProblem, type Beat, type Pulse } from '../play/metronome/timing';
import type { CountIn, LyricsFont } from '../settings';
import { editOnClick } from './editOnClick';
import {
	flashBeat,
	METRONOME_BUTTON,
	PRACTICE_BUTTON,
	renderControls,
	renderHeader,
	showCount,
	showMetronome,
	showPractice,
	showScrolling,
} from './header';
import { ShapeChooser } from './header/chooser';
import { saveShape } from './header/saveShape';
import { chordDiagrams, type ChordDiagram, type ShapeChoice } from './header/voicings';
import { addPageFooter, fitWideParts, isPrinting, readPrintPage, type PrintPage } from '../print';
import { renderSections } from './lyrics';
import { SCROLL_BUTTON, type AutoScroller, type ScrollTarget } from './scroll';
import { TabView } from './tab';

/** What a block needs from the plugin. */
export interface SongBlockHost {
	app: App;
	settings: {
		lyricsFont: LyricsFont;
		lyricSpacing: boolean;
		blockName: string;
		defaultInstrument: string;
		countIn: CountIn;
	};
	/** Blocks on screen, so a settings change can reach them. */
	blocks: Set<SongBlock>;
	scroller: AutoScroller;
	metronome: Metronome;
	practice: PracticeSpeeds;
}

/**
 * One rendered songsheet block. Lives as long as the block is on screen; its listeners are
 * removed when Obsidian unloads it.
 */
export class SongBlock extends MarkdownRenderChild implements ScrollTarget, MetronomeTarget {
	private sourcePath: string;
	private meta: SongMeta | null = null;
	/** The block source never changes for this child: Obsidian makes a new one when it does. */
	private readonly song: Song;
	/**
	 * Frontmatter given with the block; the metadata cache can lag behind it. Live preview gives
	 * an empty object instead, so an empty one means "ask the cache".
	 */
	private readonly initialFrontmatter: unknown;
	/** Kept to locate the block in the note when a shape is picked. */
	private readonly ctx: MarkdownPostProcessorContext;
	private readonly source: string;
	/** The block's tabs as drawn now; removed (and alphaTab destroyed) when the block is redrawn. */
	private tabs: TabView[] = [];
	/** The page when rendered for "Export to PDF" (spike S2), null on screen. */
	readonly print: PrintPage | null;
	/** Settles once every tab of the first render is drawn (or failed); the PDF export waits for it. */
	readonly ready: Promise<void>;
	private setReady: () => void = () => {};

	constructor(
		containerEl: HTMLElement,
		private readonly host: SongBlockHost,
		source: string,
		ctx: MarkdownPostProcessorContext,
	) {
		super(containerEl);
		this.sourcePath = ctx.sourcePath;
		this.initialFrontmatter = ctx.frontmatter as unknown;
		this.ctx = ctx;
		this.source = source;
		this.song = parseSong(source);
		this.print = isPrinting(containerEl) ? readPrintPage(host.app, containerEl) : null;
		this.ready = new Promise((resolve) => (this.setReady = resolve));
	}

	/** Rendered for "Export to PDF": the export waits for `ready`. */
	get printing(): boolean {
		return this.print !== null;
	}

	onload(): void {
		this.host.blocks.add(this);
		const given = hasProperties(this.initialFrontmatter) ? this.initialFrontmatter : null;
		this.meta = readMeta(given ?? this.cachedFrontmatter(), this.basename());
		this.render(this.meta);
		if (this.print) this.register(addPageFooter(this.containerEl.doc, this.meta.title));
		else {
			this.registerDomEvent(this.containerEl, 'click', (event) => {
				const target = { ctx: this.ctx, el: this.containerEl, sourcePath: this.sourcePath };
				editOnClick(this.host.app, target, event);
			});
		}
		void Promise.all(this.tabs.map((tab) => tab.done)).then(() => this.setReady());

		const { metadataCache, vault, workspace } = this.host.app;
		// alphaTab cannot follow CSS variables, so tabs are drawn again when the theme changes.
		this.registerEvent(workspace.on('css-change', () => this.tabs.forEach((tab) => tab.recolor())));
		this.registerEvent(
			metadataCache.on('changed', (file) => {
				if (file.path === this.sourcePath) this.update();
			}),
		);
		this.registerEvent(
			vault.on('rename', (file, oldPath) => {
				if (oldPath !== this.sourcePath) return;
				this.host.practice.rename(oldPath, file.path);
				this.sourcePath = file.path;
				this.update();
			}),
		);
	}

	onunload(): void {
		this.host.blocks.delete(this);
		this.host.scroller.stop(this);
		this.host.metronome.stop(this);
		this.setReady();
	}

	/** The song's `duration` property in seconds, for autoscroll. */
	get duration(): number | null {
		return this.meta?.duration ?? null;
	}

	showScrolling(scrolling: boolean): void {
		const button = this.button(SCROLL_BUTTON);
		if (button) showScrolling(button, scrolling);
	}

	/** The song's practice speed, shared by every block of the note. Paper has only the tempo. */
	get practice(): number {
		return this.print ? FULL_SPEED : this.host.practice.of(this.sourcePath);
	}

	/** Changes the practice speed, also in the note's other blocks on screen. */
	setPractice(speed: number): void {
		this.host.practice.set(this.sourcePath, speed);
		for (const block of this.host.blocks) {
			if (block.sourcePath === this.sourcePath) block.showPractice();
		}
	}

	private showPractice(): void {
		const button = this.button(PRACTICE_BUTTON);
		if (button) showPractice(button, this.practice);
		if (this.meta) this.redrawHeader(this.meta);
	}

	/** What the metronome clicks, null without a tempo it can play. */
	get pulse(): Pulse | null {
		const { meta } = this;
		return meta && songPulse(meta.tempo, parseMeter(meta.time), this.practice);
	}

	showMetronome(on: boolean): void {
		const button = this.button(METRONOME_BUTTON);
		if (button) showMetronome(button, on, this.meta?.tempo ?? null);
	}

	/** Turns the metronome on or off, or says why the song has none. */
	toggleMetronome(): void {
		const problem = tempoProblem(this.meta?.tempo ?? null);
		if (problem) new Notice(problem);
		else this.host.metronome.toggle(this);
	}

	showBeat(beat: Beat, pulse: Pulse): void {
		flashBeat(this.containerEl, beat, pulse);
	}

	showCount(count: number | null): void {
		const root = this.containerEl.querySelector<HTMLElement>('.songfolio');
		if (root) showCount(root, count);
	}

	/** Counts in before autoscroll (R27), as many bars as the "Count-in" setting says. */
	countIn(onDownbeat: () => void): (() => void) | null {
		const bars = Number(this.host.settings.countIn);
		return bars > 0 ? this.host.metronome.countIn(this, bars, onDownbeat) : null;
	}

	private button(cls: string): HTMLElement | null {
		return this.containerEl.querySelector<HTMLElement>(`.${cls}`);
	}

	/** Draws the whole block again, its tabs included, for a setting that changes what it shows. */
	redraw(): void {
		if (!this.meta) return;
		this.removeTabs();
		this.containerEl.empty();
		this.render(this.meta);
	}

	/** Applies settings that only change styling, without parsing again. */
	applySettings(): void {
		const root = this.containerEl.querySelector<HTMLElement>('.songfolio');
		if (root) this.styleRoot(root);
	}

	/** The classes the styling settings set on the block. */
	private styleRoot(root: HTMLElement): void {
		const { settings } = this.host;
		root.toggleClass('songfolio-font-text', settings.lyricsFont === 'text');
		root.toggleClass('songfolio-spaced', settings.lyricSpacing);
	}

	private render(meta: SongMeta): void {
		const { song } = this;
		const root = this.containerEl.createDiv({ cls: 'songfolio' });
		this.styleRoot(root);
		if (this.print) root.setCssProps({ '--songfolio-print-width': `${this.print.width}px` });

		const time = parseTime(meta.time);
		const { instrument, error } = this.instrumentOf(meta);
		const tuning = parseTuning(meta.tuning, instrument);
		const errors = [
			...(error ? [error] : []),
			...checkShapes(song, instrument),
			...song.errors,
			...checkTuning(tuning, instrument),
			...checkStrumming(song, time),
			...checkTabTime(song, meta.time),
		].sort(byLine);
		if (errors.length > 0) renderErrors(errors, root);

		if (!this.print) {
			const { scroller, metronome } = this.host;
			renderControls(root, {
				scroll: { scrolling: scroller.isScrolling(this), toggle: () => scroller.toggle(this) },
				transpose: (semitones) => this.transpose(semitones),
				metronome: { on: metronome.isOn(this), tempo: meta.tempo, toggle: () => this.toggleMetronome() },
				practice: { speed: () => this.practice, set: (speed) => this.setPractice(speed) },
			});
		}
		this.renderHeader(meta, root.createDiv({ cls: 'songfolio-header' }));
		const meter = parseMeter(meta.time);
		const renderTab = (tab: TabBlock, el: HTMLElement) => this.addTab(tab, el, instrument, tuning, meter);
		renderSections(song.sections, time, root.createDiv({ cls: 'songfolio-body' }), renderTab);
		if (this.print) fitWideParts(root, this.print.width);
	}

	private renderHeader(meta: SongMeta, el: HTMLElement): void {
		const { song } = this;
		const time = parseTime(meta.time);
		const { instrument } = this.instrumentOf(meta);
		const tuning = parseTuning(meta.tuning, instrument);
		const diagrams = chordDiagrams(songChords(song), playableShapes(song, instrument), tuning, instrument);
		const onPick = (diagram: ChordDiagram, choices: ShapeChoice[], names: readonly string[]) =>
			this.chooseShape(diagram, choices, names);
		const { practice } = this;
		renderHeader(meta, { patterns: song.patterns, time, instrument, tuning, practice, diagrams, onPick }, el);
	}

	/** The song's instrument: its `instrument` property, or the default instrument setting. */
	private instrumentOf(meta: SongMeta): ResolvedInstrument {
		return resolveInstrument(meta.instrument, this.host.settings.defaultInstrument);
	}

	/** Transposes this block's chords in the note, and the `key` property; the block then renders again. */
	private transpose(semitones: number): void {
		const info = this.ctx.getSectionInfo(this.containerEl);
		if (!info) {
			new Notice('Songs can only be transposed from the note itself.');
			return;
		}
		const song = { sourcePath: this.sourcePath, fenceStart: info.lineStart, source: this.source };
		transposeRenderedSong(this.host.app, this.host.settings, song, semitones);
	}

	private addTab(tab: TabBlock, el: HTMLElement, instrument: Instrument, tuning: Tuning, meter: Meter | null): void {
		this.tabs.push(this.addChild(new TabView(el, tab, { instrument, tuning, meter, print: this.print })));
	}

	private removeTabs(): void {
		for (const tab of this.tabs) this.removeChild(tab);
		this.tabs = [];
	}

	/**
	 * Redraws the block when a property it uses changed. `time`, `tuning` and `instrument` change
	 * the errors, the strum drawings and the tabs, so the whole block is drawn again; any other
	 * property changes only the header, and the tabs are kept.
	 */
	private update(): void {
		const meta = readMeta(this.cachedFrontmatter(), this.basename());
		const previous = this.meta;
		if (previous && sameMeta(meta, previous)) return;
		this.meta = meta;

		const sameBody =
			previous !== null &&
			meta.time === previous.time &&
			meta.tuning === previous.tuning &&
			meta.instrument === previous.instrument;
		if (sameBody && this.redrawHeader(meta)) {
			this.showMetronome(this.host.metronome.isOn(this));
			return;
		}
		this.redraw();
	}

	/** Draws the header again and keeps the rest; false when there is no header yet. */
	private redrawHeader(meta: SongMeta): boolean {
		const header = this.containerEl.querySelector<HTMLElement>('.songfolio-header');
		if (!header) return false;
		header.empty();
		this.renderHeader(meta, header);
		return true;
	}

	/** Opens the shape chooser; a pick is written to this block, which then renders again. */
	private chooseShape(diagram: ChordDiagram, choices: ShapeChoice[], names: readonly string[]): void {
		const { app } = this.host;
		const target = { ctx: this.ctx, el: this.containerEl, sourcePath: this.sourcePath, source: this.source };
		new ShapeChooser(app, diagram, choices, names, (frets) => {
			void saveShape(app, target, diagram.chord.text, frets);
		}).open();
	}

	private cachedFrontmatter(): unknown {
		return this.host.app.metadataCache.getCache(this.sourcePath)?.frontmatter;
	}

	private basename(): string {
		const name = this.sourcePath.split('/').pop() ?? this.sourcePath;
		return name.replace(/\.md$/i, '');
	}
}

function hasProperties(frontmatter: unknown): boolean {
	return typeof frontmatter === 'object' && frontmatter !== null && Object.keys(frontmatter).length > 0;
}

function renderErrors(errors: readonly ParseError[], el: HTMLElement): void {
	const list = el.createEl('ul', { cls: 'songfolio-errors' });
	for (const error of errors) {
		const text = error.line === null ? error.message : `Line ${error.line}: ${error.message}`;
		list.createEl('li', { text });
	}
}
