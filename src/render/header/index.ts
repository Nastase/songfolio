import { Menu, setIcon } from 'obsidian';
import { GUITAR, type Instrument } from '../../model/instrument';
import type { SongMeta, StrumPattern } from '../../model/song';
import { soundingKey } from '../../parser/key';
import { formatDuration } from '../../parser/properties';
import { formatTempo, FULL_SPEED, PRACTICE_SPEEDS } from '../../play/metronome/practice';
import { tempoProblem, type Beat, type Pulse } from '../../play/metronome/timing';
import type { TimeSignature } from '../../parser/strum';
import type { Tuning } from '../../parser/tuning';
import { CONTROLS, SCROLL_BUTTON } from '../scroll';
import { renderPattern } from '../strum';
import { renderChord } from './diagram';
import { stringNames } from './diagramLayout';
import { shapeChoices, type ChordDiagram, type ShapeChoice } from './voicings';

/** What the header reads besides the properties. */
export interface HeaderContext {
	patterns: readonly StrumPattern[];
	time: TimeSignature;
	instrument: Instrument;
	tuning: Tuning;
	/** The practice speed, shown beside the tempo (R28). */
	practice: number;
	/** One per distinct chord of the song, in order of first appearance. */
	diagrams: readonly ChordDiagram[];
	/** Opens the shape chooser for a chord (R4). Diagrams are only pickable when given. */
	onPick?: (diagram: ChordDiagram, choices: ShapeChoice[], names: readonly string[]) => void;
}

/** What the song's buttons do. Not drawn in print. */
export interface Controls {
	/** Starts or stops autoscroll (R17). */
	scroll: { scrolling: boolean; toggle: () => void };
	/** Transposes the song by some semitones (R13). */
	transpose: (semitones: number) => void;
	/** Turns the metronome on or off (R28); it needs the song's tempo. */
	metronome: { on: boolean; tempo: number | null; toggle: () => void };
	/** The practice speed (R28), a percentage of the tempo. */
	practice: { speed: () => number; set: (speed: number) => void };
}

export const METRONOME_BUTTON = 'songfolio-metronome-button';
export const PRACTICE_BUTTON = 'songfolio-practice-button';
const BEAT_LIGHT = 'songfolio-beat';
const COUNT = 'songfolio-count';

/**
 * Draws the song header: title, artist, then key, sounding key, capo, tuning, tempo and
 * difficulty (R3), a diagram for every chord (R4), and every strumming pattern of the song, used
 * or not (R5).
 */
export function renderHeader(meta: SongMeta, context: HeaderContext, el: HTMLElement): void {
	const { patterns, time, instrument, tuning, practice, diagrams, onPick } = context;
	el.createDiv({ cls: 'songfolio-title', text: meta.title });
	if (meta.artist) el.createDiv({ cls: 'songfolio-artist', text: meta.artist });
	renderFacts(meta, instrument, tuning, practice, el);
	const notes = tuning.valid ? tuning.notes : instrument.standard;
	renderChords(diagrams, stringNames(notes, instrument.reentrant), el, onPick);
	renderPatterns(patterns, time, el);
}

/**
 * The buttons at the top right of the song: transpose down and up, practice speed, metronome,
 * then autoscroll. Drawn in the block itself, before the header, so they stay on screen while the song scrolls (see styles).
 */
export function renderControls(el: HTMLElement, controls: Controls): void {
	const { scroll, transpose, metronome, practice } = controls;
	const row = el.createDiv({ cls: CONTROLS });
	addButton(row, 'songfolio-transpose-down', 'minus', 'Transpose down a semitone', () => transpose(-1));
	addButton(row, 'songfolio-transpose-up', 'plus', 'Transpose up a semitone', () => transpose(1));
	const speed: HTMLElement = addButton(row, PRACTICE_BUTTON, 'gauge', '', () => choosePractice(speed, practice));
	showPractice(speed, practice.speed());
	const click = addButton(row, METRONOME_BUTTON, 'metronome', '', () => metronome.toggle());
	// Older Obsidian versions, such as 1.12.4, have no metronome icon.
	if (!click.querySelector('svg')) setIcon(click, 'timer');
	click.createSpan({ cls: BEAT_LIGHT });
	showMetronome(click, metronome.on, metronome.tempo);
	const button = addButton(row, SCROLL_BUTTON, 'play', '', () => scroll.toggle());
	showScrolling(button, scroll.scrolling);
}

function addButton(el: HTMLElement, cls: string, icon: string, label: string, onClick: () => void): HTMLElement {
	const button = el.createEl('button', { cls: `${cls} clickable-icon` });
	setIcon(button, icon);
	if (label) button.setAttribute('aria-label', label);
	button.addEventListener('click', (event) => {
		event.preventDefault();
		event.stopPropagation();
		onClick();
	});
	return button;
}

/** Shows on the autoscroll button whether the song is scrolling. */
export function showScrolling(button: HTMLElement, scrolling: boolean): void {
	setIcon(button, scrolling ? 'pause' : 'play');
	button.setAttribute('aria-label', scrolling ? 'Stop autoscroll' : 'Start autoscroll');
	button.toggleClass('is-active', scrolling);
}

/**
 * Shows on the metronome button whether it is on, or why it cannot be. The button still takes
 * taps then, to say so: a tablet has no tooltips.
 */
export function showMetronome(button: HTMLElement, on: boolean, tempo: number | null): void {
	const problem = tempoProblem(tempo);
	button.toggleClass('is-active', on);
	button.setAttribute('aria-disabled', String(problem !== null));
	button.setAttribute('aria-label', problem ?? (on ? 'Stop metronome' : 'Start metronome'));
}

/** Shows the practice speed on its button: the icon alone at full speed. */
export function showPractice(button: HTMLElement, speed: number): void {
	const slowed = speed !== FULL_SPEED;
	button.querySelector('.songfolio-practice-speed')?.remove();
	if (slowed) button.createSpan({ cls: 'songfolio-practice-speed', text: `${speed}%` });
	button.toggleClass('is-active', slowed);
	button.setAttribute('aria-label', `Practice speed: ${speed}%`);
}

function choosePractice(button: HTMLElement, practice: Controls['practice']): void {
	const menu = new Menu();
	const current = practice.speed();
	for (const speed of PRACTICE_SPEEDS) {
		menu.addItem((item) =>
			item
				.setTitle(`${speed}%`)
				.setChecked(speed === current)
				.onClick(() => practice.set(speed)),
		);
	}
	const { left, bottom } = button.getBoundingClientRect();
	menu.showAtPosition({ x: left, y: bottom }, button.doc);
}

/** Flashes the metronome button, brighter on beat 1. */
export function flashBeat(root: HTMLElement, beat: Beat, pulse: Pulse): void {
	const light = root.querySelector<HTMLElement>(`.${BEAT_LIGHT}`);
	if (!light) return;
	light.toggleClass('is-accent', beat.index === 0);
	light.animate([{ opacity: 1 }, { opacity: 0 }], {
		duration: Math.min(400, pulse.secondsPerBeat * 800),
		easing: 'ease-in',
	});
}

/** Shows a count-in number over the song, in the middle of the screen; null removes it. */
export function showCount(root: HTMLElement, count: number | null): void {
	const shown = root.querySelector<HTMLElement>(`.${COUNT}`);
	if (count === null) {
		shown?.remove();
		return;
	}
	const el = shown ?? root.createDiv({ cls: COUNT, prepend: true, attr: { 'aria-hidden': 'true' } });
	el.empty();
	el.createSpan({ text: String(count) });
}

function renderFacts(
	meta: SongMeta,
	instrument: Instrument,
	tuning: Tuning,
	practice: number,
	el: HTMLElement,
): void {
	// A tuning that cannot be read counts as standard, as for the diagrams.
	const shift = tuning.valid ? tuning.shift : 0;
	const facts: [string, string | null][] = [
		// Guitar is what a song is for unless it says otherwise.
		['Instrument', instrument.id === GUITAR.id ? null : instrument.name],
		['Key', meta.key],
		['Sounding key', soundingKey(meta.key, meta.capo, shift)],
		['Capo', meta.capo === null ? null : String(meta.capo)],
		['Tuning', meta.tuning],
		['Tempo', meta.tempo === null ? null : formatTempo(meta.tempo, practice)],
		['Duration', meta.duration === null ? null : formatDuration(meta.duration)],
		['Difficulty', meta.difficulty],
	];
	const shown = facts.filter((fact): fact is [string, string] => fact[1] !== null);
	if (shown.length === 0) return;

	const list = el.createDiv({ cls: 'songfolio-meta' });
	for (const [label, value] of shown) {
		const item = list.createSpan({ cls: 'songfolio-meta-item' });
		item.createSpan({ cls: 'songfolio-meta-label', text: label });
		item.createSpan({ cls: 'songfolio-meta-value', text: value });
	}
}

function renderChords(
	diagrams: readonly ChordDiagram[],
	names: readonly string[],
	el: HTMLElement,
	onPick: HeaderContext['onPick'],
): void {
	if (diagrams.length === 0) return;
	const row = el.createDiv({ cls: 'songfolio-diagrams' });
	for (const diagram of diagrams) {
		// A chord with nothing to choose between (one fingering, or none) is not pickable.
		const choices = shapeChoices(diagram);
		const pick = onPick && choices.length > 0 ? () => onPick(diagram, choices, names) : undefined;
		renderChord(diagram, names, row, pick);
	}
}

function renderPatterns(
	patterns: readonly StrumPattern[],
	time: TimeSignature,
	el: HTMLElement,
): void {
	if (patterns.length === 0) return;
	const list = el.createDiv({ cls: 'songfolio-patterns' });
	for (const pattern of patterns) {
		const card = list.createDiv({ cls: 'songfolio-pattern' });
		card.createDiv({ cls: 'songfolio-pattern-name', text: pattern.name });
		renderPattern(pattern, time, card);
	}
}
