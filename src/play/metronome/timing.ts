/**
 * When the metronome's beats fall (R27, R28). Pure: no Obsidian imports, unit-tested. Times are
 * in seconds on whatever clock the caller uses.
 */

import type { Meter } from '../../parser/tab';

/** The tempos the metronome plays, in beats per minute. */
const MIN_TEMPO = 20;
const MAX_TEMPO = 400;

/** What the metronome clicks: how many beats a bar has, and how long each lasts. */
export interface Pulse {
	beatsPerBar: number;
	secondsPerBeat: number;
}

/**
 * Beats in a bar. 6/8, 9/8 and 12/8 are felt in dotted quarters, so three 8ths make a beat; any
 * other time has one beat for each note of its denominator (3/4 has 3, 5/8 has 5). `tempo`
 * counts these beats.
 */
export function beatsPerBar(meter: Meter): number {
	const compound = meter.value >= 8 && meter.beats > 3 && meter.beats % 3 === 0;
	return compound ? meter.beats / 3 : meter.beats;
}

/** Why the metronome cannot play a song's tempo, to show the user; null when it can. */
export function tempoProblem(tempo: number | null): string | null {
	if (tempo === null) return 'Add a tempo property to use the metronome';
	if (tempo < MIN_TEMPO || tempo > MAX_TEMPO) return `The metronome plays from ${MIN_TEMPO} to ${MAX_TEMPO} bpm`;
	return null;
}

/**
 * The pulse of a song at a practice speed (a percentage of its tempo). Null when the song has no
 * tempo the metronome can play. A `time` that cannot be read (null) counts as 4/4, as for tabs.
 */
export function songPulse(tempo: number | null, meter: Meter | null, practice: number): Pulse | null {
	if (tempo === null || tempoProblem(tempo) !== null) return null;
	return {
		beatsPerBar: beatsPerBar(meter ?? { beats: 4, value: 4 }),
		secondsPerBeat: 60 / (tempo * (practice / 100)),
	};
}

export interface Beat {
	time: number;
	/** Place in the bar, from 0: beat 0 is accented. */
	index: number;
	/** The number to show during a count-in, null outside one. */
	count: number | null;
	/** The first beat after a count-in, when the song starts. */
	downbeat: boolean;
}

/** Further behind than this, missed beats are dropped rather than caught up with. */
const STALLED_SECONDS = 1;

/**
 * The run of beats from a start time. `take` hands them out in order, a little ahead of time, so
 * each can be scheduled exactly; the pulse is read on every call, so a new tempo or practice speed
 * applies from the next beat not handed out yet.
 */
export class BeatRun {
	private nextIndex = 0;
	/** Bars left to count, null outside a count-in. It starts on the next beat 1. */
	private barsLeft: number | null = null;
	private counting = false;

	constructor(private nextTime: number) {}

	/** Moves the first beat, before any is handed out. */
	startAt(time: number): void {
		this.nextTime = time;
	}

	/** Counts in the given bars, from the next beat 1 not handed out yet. */
	countIn(bars: number): void {
		this.barsLeft = bars;
		this.counting = false;
	}

	cancelCountIn(): void {
		this.barsLeft = null;
		this.counting = false;
	}

	/** The beats from the last call up to `until`. */
	take(pulse: Pulse, now: number, until: number): Beat[] {
		// The device slept or froze: carry on from here, at the same place in the bar.
		if (this.nextTime < now - STALLED_SECONDS) this.nextTime = now;
		// The time signature may have changed to a shorter bar.
		if (this.nextIndex >= pulse.beatsPerBar) this.nextIndex = 0;

		const beats: Beat[] = [];
		while (this.nextTime < until) {
			const index = this.nextIndex;
			const downbeat = index === 0 && this.startBar();
			beats.push({ time: this.nextTime, index, count: this.counting ? index + 1 : null, downbeat });
			this.nextIndex = (index + 1) % pulse.beatsPerBar;
			this.nextTime += pulse.secondsPerBeat;
		}
		return beats;
	}

	/** Moves the count-in on at a beat 1; true when that beat ends it. */
	private startBar(): boolean {
		if (this.barsLeft === null) return false;
		if (this.barsLeft > 0) {
			this.barsLeft--;
			this.counting = true;
			return false;
		}
		this.cancelCountIn();
		return true;
	}
}
