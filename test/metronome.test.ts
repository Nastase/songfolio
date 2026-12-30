import { describe, expect, it } from 'vitest';
import { formatTempo, PRACTICE_SPEEDS, PracticeSpeeds, stepPractice } from '../src/play/metronome/practice';
import { BeatRun, beatsPerBar, songPulse, tempoProblem, type Beat, type Pulse } from '../src/play/metronome/timing';
import { parseMeter } from '../src/parser/tab';

const pulseOf = (tempo: number | null, time: string | null, practice = 100) =>
	songPulse(tempo, parseMeter(time), practice);

describe('the beat', () => {
	it('is the denominator of the time signature', () => {
		const beats = (time: string | null) => pulseOf(60, time)?.beatsPerBar;
		expect(beats('3/4')).toBe(3);
		expect(beats('2/2')).toBe(2);
		expect(beats('6/4')).toBe(6);
		expect(beats('3/8')).toBe(3);
		expect(beats('5/8')).toBe(5);
		expect(beats('7/8')).toBe(7);
	});

	it('is a dotted quarter in compound time', () => {
		expect(beatsPerBar({ beats: 6, value: 8 })).toBe(2);
		expect(beatsPerBar({ beats: 9, value: 8 })).toBe(3);
		expect(beatsPerBar({ beats: 12, value: 8 })).toBe(4);
	});

	it('is a quarter of 4/4 when the time is empty or unreadable', () => {
		expect(pulseOf(60, null)?.beatsPerBar).toBe(4);
		expect(pulseOf(60, 'waltz')?.beatsPerBar).toBe(4);
	});

	it('lasts as long as the tempo and the practice speed say', () => {
		expect(pulseOf(120, '4/4')?.secondsPerBeat).toBe(0.5);
		expect(pulseOf(60, '6/8')?.secondsPerBeat).toBe(1);
		expect(pulseOf(120, '4/4', 50)?.secondsPerBeat).toBe(1);
	});

	it('needs a tempo it can play', () => {
		for (const tempo of [null, 0, 19, 401]) expect(pulseOf(tempo, '4/4')).toBeNull();
		for (const tempo of [20, 400]) expect(pulseOf(tempo, '4/4')).not.toBeNull();
		expect(tempoProblem(null)).toBe('Add a tempo property to use the metronome');
		expect(tempoProblem(500)).toBe('The metronome plays from 20 to 400 bpm');
		expect(tempoProblem(80)).toBeNull();
	});
});

describe('a run of beats', () => {
	const waltz: Pulse = { beatsPerBar: 3, secondsPerBeat: 0.5 };
	const indexes = (beats: Beat[]) => beats.map((beat) => beat.index);

	it('hands out each beat once, in short windows as in one long one', () => {
		const run = new BeatRun(1);
		const beats: Beat[] = [];
		for (let now = 0; now < 4; now += 0.025) beats.push(...run.take(waltz, now, now + 0.25));
		expect(beats.map((beat) => beat.time)).toEqual([1, 1.5, 2, 2.5, 3, 3.5, 4]);
		expect(indexes(beats)).toEqual([0, 1, 2, 0, 1, 2, 0]);
		expect(beats.every((beat) => beat.count === null && !beat.downbeat)).toBe(true);
	});

	it('does not drift over three minutes', () => {
		const pulse: Pulse = { beatsPerBar: 4, secondsPerBeat: 60 / 180 };
		const beats = new BeatRun(0).take(pulse, 0, 180.1);
		expect(beats).toHaveLength(541);
		expect(beats[540]?.time).toBeCloseTo(180, 6);
	});

	it('counts in whole bars, then marks the downbeat', () => {
		const run = new BeatRun(0);
		run.countIn(2);
		const beats = run.take(waltz, 0, 4);
		expect(beats.map((beat) => beat.count)).toEqual([1, 2, 3, 1, 2, 3, null, null]);
		expect(beats.map((beat) => beat.downbeat)).toEqual([false, false, false, false, false, false, true, false]);
	});

	it('starts the count-in of a running metronome on the next beat 1', () => {
		const run = new BeatRun(0);
		run.take(waltz, 0, 0.6);
		run.countIn(1);
		const beats = run.take(waltz, 0.6, 4);
		expect(indexes(beats)).toEqual([2, 0, 1, 2, 0, 1]);
		expect(beats.map((beat) => beat.count)).toEqual([null, 1, 2, 3, null, null]);
		expect(beats.findIndex((beat) => beat.downbeat)).toBe(4);
	});

	it('forgets a cancelled count-in and keeps the beat', () => {
		const run = new BeatRun(0);
		run.countIn(1);
		run.take(waltz, 0, 0.6);
		run.cancelCountIn();
		const beats = run.take(waltz, 0.6, 4);
		expect(indexes(beats)).toEqual([2, 0, 1, 2, 0, 1]);
		expect(beats.every((beat) => beat.count === null && !beat.downbeat)).toBe(true);
	});

	it('takes a new tempo and a shorter bar from the next beat', () => {
		const run = new BeatRun(0);
		run.take(waltz, 0, 0.6);
		const beats = run.take({ beatsPerBar: 2, secondsPerBeat: 1 }, 0.6, 3.5);
		expect(beats.map((beat) => [beat.time, beat.index])).toEqual([
			[1, 0],
			[2, 1],
			[3, 0],
		]);
	});

	it('does not catch up after a long freeze', () => {
		const run = new BeatRun(0);
		run.take(waltz, 0, 0.6);
		const beats = run.take(waltz, 60, 60.6);
		expect(beats.map((beat) => [beat.time, beat.index])).toEqual([
			[60, 2],
			[60.5, 0],
		]);
	});
});

describe('practice speed', () => {
	it('goes from 100% to 50% in steps of 5', () => {
		expect(PRACTICE_SPEEDS).toEqual([100, 95, 90, 85, 80, 75, 70, 65, 60, 55, 50]);
		expect(stepPractice(100, -1)).toBe(95);
		expect(stepPractice(95, 1)).toBe(100);
		expect(stepPractice(100, 1)).toBe(100);
		expect(stepPractice(50, -1)).toBe(50);
	});

	it('shows beside the tempo', () => {
		expect(formatTempo(80, 100)).toBe('80 bpm');
		expect(formatTempo(80, 60)).toBe('80 bpm (60%: 48)');
		expect(formatTempo(75, 55)).toBe('75 bpm (55%: 41)');
	});

	it('is kept for each note, through a rename', () => {
		const speeds = new PracticeSpeeds();
		speeds.set('A.md', 60);
		expect(speeds.of('A.md')).toBe(60);
		expect(speeds.of('B.md')).toBe(100);
		speeds.rename('A.md', 'B.md');
		speeds.rename('A.md', 'B.md');
		expect(speeds.of('A.md')).toBe(100);
		expect(speeds.of('B.md')).toBe(60);
	});
});
