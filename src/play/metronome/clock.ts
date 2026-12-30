/**
 * The clocks the metronome runs on: the audio clock, with a click, or a silent one for a device
 * that gives no sound. Clicks are short oscillator bursts: no sound files, no network.
 */

export interface Clock {
	/** Seconds; clicks are scheduled on it. */
	now(): number;
	/** The time of what is heard now: behind `now` by the output's delay (Bluetooth, Android). */
	heard(): number;
	/** Clicks at `time`, higher when accented; `volume` is 0 to 100. */
	click(time: number, accent: boolean, volume: number): void;
	close(): void;
}

const ACCENT_HZ = 1600;
const BEAT_HZ = 1000;
const ATTACK_SECONDS = 0.001;
const CLICK_SECONDS = 0.05;
/** Exponential ramps cannot reach zero. */
const SILENCE = 0.0001;
/** An output delay longer than this is a wrong report, not a delay. */
const MAX_DELAY = 0.5;
/** How long to wait for the sound to start before going on without it. */
const START_TIMEOUT_MS = 1000;

class AudioClock implements Clock {
	constructor(private readonly audio: AudioContext) {
		// Paused by the system (a call, headphones unplugged): the clock stands still until resumed.
		audio.onstatechange = () => {
			if (audio.state !== 'running' && audio.state !== 'closed') void audio.resume().catch(() => undefined);
		};
	}

	now(): number {
		return this.audio.currentTime;
	}

	heard(): number {
		const delay = this.audio.outputLatency || this.audio.baseLatency || 0;
		return this.audio.currentTime - Math.min(delay, MAX_DELAY);
	}

	click(time: number, accent: boolean, volume: number): void {
		if (volume <= 0) return;
		const { audio } = this;
		const start = Math.max(time, audio.currentTime);
		// Squared, so the setting's steps sound even.
		const peak = Math.max(SILENCE, Math.min(1, volume / 100) ** 2);
		const gain = audio.createGain();
		gain.gain.setValueAtTime(SILENCE, start);
		gain.gain.exponentialRampToValueAtTime(peak, start + ATTACK_SECONDS);
		gain.gain.exponentialRampToValueAtTime(SILENCE, start + CLICK_SECONDS);
		gain.connect(audio.destination);
		const oscillator = audio.createOscillator();
		oscillator.frequency.value = accent ? ACCENT_HZ : BEAT_HZ;
		oscillator.connect(gain);
		oscillator.onended = () => gain.disconnect();
		oscillator.start(start);
		oscillator.stop(start + CLICK_SECONDS);
	}

	close(): void {
		this.audio.onstatechange = null;
		void this.audio.close().catch(() => undefined);
	}
}

/** Beats without sound. */
export class SilentClock implements Clock {
	constructor(private readonly win: Window) {}

	now(): number {
		return this.win.performance.now() / 1000;
	}

	heard(): number {
		return this.now();
	}

	click(): void {}

	close(): void {}
}

/**
 * The window's sound, started: call it from a tap or a key press, as browsers ask. Null when the
 * device gives none.
 */
export async function openAudioClock(win: Window): Promise<Clock | null> {
	let audio: AudioContext | null = null;
	try {
		// A popout window plays through its own context.
		const { AudioContext } = win as Window & typeof globalThis;
		audio = new AudioContext({ latencyHint: 'interactive' });
		const timeout = new Promise((resolve) => win.setTimeout(resolve, START_TIMEOUT_MS));
		await Promise.race([audio.resume(), timeout]);
		if (audio.state === 'running') return new AudioClock(audio);
	} catch {
		// No sound on this device: the caller goes on without it.
	}
	void audio?.close().catch(() => undefined);
	return null;
}
