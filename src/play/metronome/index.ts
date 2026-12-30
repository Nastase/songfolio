import { keepAwake } from '../../render/scroll';
import { SilentClock, openAudioClock, type Clock } from './clock';
import { BeatRun, type Beat, type Pulse } from './timing';

/** A rendered song that can be clicked along to: a songsheet block on screen. */
export interface MetronomeTarget {
	/** The block's element, in the window whose audio and timers are used. */
	readonly containerEl: HTMLElement;
	/** The song's pulse now, or null when it has no tempo; read on every tick. */
	readonly pulse: Pulse | null;
	/** Shows whether the metronome is on (its button). */
	showMetronome(on: boolean): void;
	/** Flashes the beat light. */
	showBeat(beat: Beat, pulse: Pulse): void;
	/** Shows a count-in number over the song, or removes it. */
	showCount(count: number | null): void;
}

/**
 * How far ahead beats are scheduled. Longer than the page is ever busy (drawing tabs on the
 * tablet takes up to 160 ms), short enough that a new practice speed is heard at once.
 */
const LOOKAHEAD = 0.25;
/** A hidden window runs its timers only once a second. */
const HIDDEN_LOOKAHEAD = 1.5;
const TICK_MS = 25;
/** From starting to the first beat, so it is scheduled in time. */
const LEAD = 0.12;
/** A beat later than this is not clicked: it would sound out of time. */
const LATE = 0.03;

interface Run {
	target: MetronomeTarget;
	win: Window;
	/** Null until the sound has started. */
	clock: Clock | null;
	beats: BeatRun;
	/** Handed out and maybe already sounding soon, not shown yet. */
	pending: Beat[];
	/** The metronome is on; off when only counting in. */
	clicking: boolean;
	/** Called on the downbeat after the count-in; null when not counting in. */
	onDownbeat: (() => void) | null;
	timer: number;
	frame: number;
	wakeLock: Promise<WakeLockSentinel | null>;
}

/**
 * The metronome and the count-in (R27, R28), for one song at a time. Both use one run of beats,
 * so a count-in while the metronome is on follows its beat. Clicks are scheduled on the audio
 * clock, a little ahead, so they stay in time while the page scrolls or draws; the beat light and
 * the count follow the same clock. Without sound (volume 0, a silent count-in, or a device that
 * refuses it) the light and the count go on alone. Keeps the screen on while running, where the device allows it.
 */
export class Metronome {
	private run: Run | null = null;

	/**
	 * `volume` is the "Metronome volume" setting, 0 to 100, and `countInClick` the "Click during
	 * count-in" setting; both are read at every beat.
	 */
	constructor(
		private readonly volume: () => number,
		private readonly countInClick: () => boolean = () => true,
	) {}

	isOn(target: MetronomeTarget): boolean {
		return this.run?.target === target && this.run.clicking;
	}

	toggle(target: MetronomeTarget): void {
		const { run } = this;
		if (run?.target !== target) {
			const started = this.start(target);
			if (started) started.clicking = true;
		} else if (run.clicking && run.onDownbeat === null) {
			this.stop();
			return;
		} else {
			run.clicking = !run.clicking;
		}
		target.showMetronome(this.isOn(target));
	}

	/**
	 * Counts in `bars` bars, then calls `onDownbeat` on the next beat 1. Returns a function that
	 * cancels it, or null when the song has no tempo to count in.
	 */
	countIn(target: MetronomeTarget, bars: number, onDownbeat: () => void): (() => void) | null {
		const run = this.run?.target === target ? this.run : this.start(target);
		if (!run) return null;
		run.beats.countIn(bars);
		run.onDownbeat = onDownbeat;
		return () => {
			if (this.run === run && run.onDownbeat === onDownbeat) this.endCountIn(run);
		};
	}

	/** Stops the metronome and any count-in; with a target, only when it is that song's. */
	stop(target?: MetronomeTarget): void {
		const { run } = this;
		if (!run || (target && run.target !== target)) return;
		this.run = null;
		run.win.clearInterval(run.timer);
		run.win.cancelAnimationFrame(run.frame);
		run.clock?.close();
		void run.wakeLock.then((lock) => lock?.release()).catch(() => undefined);
		run.target.showCount(null);
		run.target.showMetronome(false);
	}

	private start(target: MetronomeTarget): Run | null {
		if (!target.pulse) return null;
		this.stop();
		const { win } = target.containerEl;
		const run: Run = {
			target,
			win,
			clock: null,
			beats: new BeatRun(0),
			pending: [],
			clicking: false,
			onDownbeat: null,
			timer: 0,
			frame: 0,
			wakeLock: keepAwake(win),
		};
		this.run = run;
		void openAudioClock(win).then((audio) => {
			// Stopped, or another song started, while the sound was starting.
			if (this.run !== run) {
				audio?.close();
				return;
			}
			run.clock = audio ?? new SilentClock(win);
			run.beats.startAt(run.clock.now() + LEAD);
			// The interval keeps the clicks coming when frames stop; frames keep the light on time.
			run.timer = win.setInterval(() => this.tick(run), TICK_MS);
			const frame = () => {
				this.tick(run);
				if (this.run === run) run.frame = win.requestAnimationFrame(frame);
			};
			frame();
		});
		return run;
	}

	private tick(run: Run): void {
		const { target, clock } = run;
		if (this.run !== run || !clock) return;
		const { pulse } = target;
		// The tempo was removed, or the song is no longer shown.
		if (!pulse || !target.containerEl.isShown()) {
			this.abandon(run);
			return;
		}
		const now = clock.now();
		const ahead = run.win.document.hidden ? HIDDEN_LOOKAHEAD : LOOKAHEAD;
		for (const beat of run.beats.take(pulse, now, now + ahead)) {
			const sounds = run.clicking || (beat.count !== null && this.countInClick());
			if (sounds && beat.time >= now - LATE) clock.click(beat.time, beat.index === 0, this.volume());
			run.pending.push(beat);
		}
		const heard = clock.heard();
		while (this.run === run) {
			const beat = run.pending[0];
			if (!beat || beat.time > heard) break;
			run.pending.shift();
			this.show(run, beat, pulse);
		}
	}

	private show(run: Run, beat: Beat, pulse: Pulse): void {
		const { target, onDownbeat } = run;
		if (beat.downbeat && onDownbeat) {
			run.onDownbeat = null;
			target.showCount(null);
			onDownbeat();
			// Only counting in: the song plays on without the click.
			if (!run.clicking) {
				this.stop(target);
				return;
			}
		}
		if (beat.count !== null && run.onDownbeat) target.showCount(beat.count);
		if (run.clicking || run.onDownbeat) target.showBeat(beat, pulse);
	}

	/** Cancels the count-in; the metronome goes on if it is on. */
	private endCountIn(run: Run): void {
		run.onDownbeat = null;
		run.beats.cancelCountIn();
		run.pending = run.pending.map((beat) => ({ ...beat, count: null, downbeat: false }));
		run.target.showCount(null);
		if (!run.clicking) this.stop(run.target);
	}

	/** Stops a run that can no longer beat; a song waiting for its count-in starts without it. */
	private abandon(run: Run): void {
		const { onDownbeat } = run;
		this.stop(run.target);
		onDownbeat?.();
	}
}
