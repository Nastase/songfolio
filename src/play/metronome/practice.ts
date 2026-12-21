/**
 * Practice speed (R28): a percentage of the song's tempo for the metronome, the count-in and
 * autoscroll. Kept for each note while Obsidian runs, never written to the note. Pure:
 * unit-tested.
 */

export const FULL_SPEED = 100;
const SLOWEST = 50;
const STEP = 5;

/** The speeds to choose from, fastest first. */
export const PRACTICE_SPEEDS: readonly number[] = Array.from(
	{ length: (FULL_SPEED - SLOWEST) / STEP + 1 },
	(_, index) => FULL_SPEED - index * STEP,
);

/** The next speed down (-1) or up (1), staying within the range. */
export function stepPractice(speed: number, direction: -1 | 1): number {
	return Math.min(FULL_SPEED, Math.max(SLOWEST, speed + direction * STEP));
}

/** The header's tempo: "80 bpm", or "80 bpm (60%: 48)" at a practice speed. */
export function formatTempo(tempo: number, practice: number): string {
	if (practice === FULL_SPEED) return `${tempo} bpm`;
	return `${tempo} bpm (${practice}%: ${Math.round((tempo * practice) / 100)})`;
}

/** The practice speed of each note, by path. */
export class PracticeSpeeds {
	private readonly speeds = new Map<string, number>();

	of(path: string): number {
		return this.speeds.get(path) ?? FULL_SPEED;
	}

	set(path: string, speed: number): void {
		if (speed === FULL_SPEED) this.speeds.delete(path);
		else this.speeds.set(path, speed);
	}

	/** Keeps the speed of a renamed note. Safe to call once for each of its blocks. */
	rename(from: string, to: string): void {
		const speed = this.speeds.get(from);
		if (speed === undefined) return;
		this.speeds.delete(from);
		this.speeds.set(to, speed);
	}
}
