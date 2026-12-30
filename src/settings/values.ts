/** Songfolio's settings, their defaults, labels and how a new value is cleaned. No Obsidian. */

import { INSTRUMENTS, instrumentById } from '../model/instrument';

/** Font for chords and lyrics: monospace keeps the spacing as typed, text uses the theme font. */
export type LyricsFont = 'monospace' | 'text';

/** Bars counted in before autoscroll starts. */
export type CountIn = '0' | '1' | '2';

export interface SongfolioSettings {
	/** Code block language that Songfolio renders. */
	blockName: string;
	/** Id of the instrument of songs whose `instrument` property is empty. */
	defaultInstrument: string;
	lyricsFont: LyricsFont;
	/** Half a line of space after each line with lyrics, so it stands apart from the next chords. */
	lyricSpacing: boolean;
	/** Autoscroll speed in text lines per minute, for songs without a `duration` property. */
	autoscrollSpeed: number;
	/** Bars counted in before autoscroll, for songs with a `tempo` property. */
	countIn: CountIn;
	/** The count-in clicks; off, it counts with the numbers and the beat light only. */
	countInClick: boolean;
	/** 0 (silent, the light only) to 100. */
	metronomeVolume: number;
	/** Folder for new and imported songs; empty means Obsidian's default location for new notes. */
	songFolder: string;
	/** Property every new and imported song gets, and that the starter base filters on. */
	markerProperty: string;
	markerValue: string;
	/** Note whose properties are merged into new and imported songs; empty for none. */
	templatePath: string;
	/** Folder for exported ChordPro files; empty means next to the exported note. */
	exportFolder: string;
}

export type SettingKey = keyof SongfolioSettings;

export const DEFAULT_SETTINGS: SongfolioSettings = {
	blockName: 'songsheet',
	defaultInstrument: 'guitar',
	lyricsFont: 'monospace',
	lyricSpacing: true,
	autoscrollSpeed: 30,
	countIn: '1',
	countInClick: true,
	metronomeVolume: 60,
	songFolder: 'Songs',
	markerProperty: 'type',
	markerValue: 'song',
	templatePath: '',
	exportFolder: '',
};

/** Settings that change how songs on screen look: open songs are restyled when they change. */
export const RESTYLING: ReadonlySet<SettingKey> = new Set(['lyricsFont', 'lyricSpacing']);

/** Settings that change what songs on screen show: open songs are drawn again when they change. */
export const REDRAWING: ReadonlySet<SettingKey> = new Set(['defaultInstrument']);

/** Name and description of each setting row, shared by both ways of drawing the settings. */
export const LABELS = {
	blockName: {
		name: 'Code block name',
		desc: 'Language name of the code blocks this plugin renders. Reload the plugin after changing it.',
	},
	defaultInstrument: {
		name: 'Default instrument',
		desc: 'Instrument of songs without an instrument property: their chord diagrams, shapes, tuning and tabs.',
	},
	lyricsFont: {
		name: 'Lyrics font',
		desc: 'Monospace keeps the spacing as typed. Chords stay over their words with either font.',
	},
	lyricSpacing: {
		name: 'Space after lyric lines',
		desc: 'Adds half a line after each line with lyrics, so it stands apart from the chords of the next line. Turn off for a compact layout.',
	},
	autoscrollSpeed: {
		name: 'Autoscroll speed',
		desc: 'Lines per minute, for songs without a duration property. A song with a duration, such as 3:45, scrolls to its end in that time.',
	},
	countIn: {
		name: 'Count-in',
		desc: 'Bars counted, with a click and large numbers, before autoscroll starts. Only for songs with a tempo property.',
	},
	countInClick: {
		name: 'Click during count-in',
		desc: 'Turn off to count in silently, with the numbers and the beat light only. A metronome that is on keeps clicking.',
	},
	metronomeVolume: {
		name: 'Metronome volume',
		desc: 'Volume of the metronome and count-in clicks. At 0 only the beat light and the numbers show.',
	},
	songFolder: {
		name: 'Song folder',
		desc: 'Where new and imported songs and the starter base are created. Leave empty to use the default location for new notes.',
	},
	songProperty: {
		name: 'Song property',
		desc: 'Property name and value every new and imported song gets. The starter base lists the notes that have it. Changing it does not update existing notes or bases.',
	},
	templatePath: {
		name: 'Song template',
		desc: 'Optional note whose properties are added to new and imported songs. Its values replace the defaults; {{title}}, {{date}} and {{time}} are filled in.',
	},
	exportFolder: {
		name: 'ChordPro export folder',
		desc: 'Where "Export song as ChordPro file" saves its files. Leave empty to save each file next to its note.',
	},
} as const;

export const LYRICS_FONTS: Record<LyricsFont, string> = {
	monospace: 'Monospace',
	text: 'Theme text font',
};

export const COUNT_INS: Record<CountIn, string> = {
	'0': 'Off',
	'1': '1 bar',
	'2': '2 bars',
};

/** The instruments by id, as the default instrument dropdown lists them. */
export const INSTRUMENT_NAMES: Record<string, string> = Object.fromEntries(
	INSTRUMENTS.map((instrument) => [instrument.id, instrument.name]),
);

export const NEW_SONGS_HEADING = 'New songs';

export const CHORDPRO_HEADING = 'ChordPro';

/** The settings with one value changed, cleaned as typed: trimmed, and the default when empty. */
export function withSetting(settings: SongfolioSettings, key: SettingKey, value: unknown): SongfolioSettings {
	const text = typeof value === 'string' ? value.trim() : '';
	switch (key) {
		case 'blockName':
		case 'markerProperty':
		case 'markerValue':
			return { ...settings, [key]: text || DEFAULT_SETTINGS[key] };
		case 'songFolder':
		case 'templatePath':
		case 'exportFolder':
			return { ...settings, [key]: text };
		case 'defaultInstrument':
			return { ...settings, defaultInstrument: instrumentById(text).id };
		case 'lyricsFont':
			return { ...settings, lyricsFont: value === 'text' ? 'text' : 'monospace' };
		case 'lyricSpacing':
		case 'countInClick':
			return { ...settings, [key]: value === true };
		case 'countIn':
			return { ...settings, countIn: text === '0' || text === '2' ? text : DEFAULT_SETTINGS.countIn };
		case 'metronomeVolume': {
			const volume = typeof value === 'number' ? value : Number(text || NaN);
			return {
				...settings,
				metronomeVolume: Number.isFinite(volume)
					? Math.min(100, Math.max(0, Math.round(volume)))
					: DEFAULT_SETTINGS.metronomeVolume,
			};
		}
		case 'autoscrollSpeed': {
			const speed = typeof value === 'number' ? value : Number(text || NaN);
			return {
				...settings,
				autoscrollSpeed: Number.isFinite(speed) && speed > 0 ? speed : DEFAULT_SETTINGS.autoscrollSpeed,
			};
		}
	}
}
