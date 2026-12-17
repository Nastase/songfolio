/**
 * The docs' Markdown, drawn in the site's style: a hast plugin for Astro's Markdown processor
 * (Sätteri), registered in astro.config.mjs. It runs where the config runs, without the
 * `obsidian` alias, so it imports only pure code: the parser (through highlight.ts) and the
 * interface strings.
 *
 * - A ```songsheet fence becomes a live example: the source as "You write" beside the song as the
 *   plugin draws it (an `.sf-demo`, mounted by demo/hydrate.ts). Words after `songsheet` set the
 *   example's note properties (`time=3/4 instrument="baritone ukulele"`), plus two options:
 *   `focus=song|body|diagrams|strumming` (what the demo shows; `body` when left out) and `stack`
 *   (source above the song rather than beside it, for wide songs such as tabs; a source with a
 *   line over 28 characters stacks anyway).
 * - Other code blocks get the `sf-code` style.
 * - Tables get `sf-table`, inside a box that scrolls sideways on narrow screens; tables of four
 *   columns or more keep a minimum width there rather than squeeze.
 * - A blockquote starting with `[!NOTE]` or `[!WARNING]` becomes an `sf-callout`.
 */
import { fileURLToPath } from 'node:url';
import { highlightNote } from '../demo/highlight';
import type { ExampleSong } from '../demo/songs';
import type { Locale } from '../i18n/config';
import { ui } from '../i18n/ui';

// The few hast shapes this plugin reads and writes (Sätteri uses the standard hast types).
interface Text {
	type: 'text';
	value: string;
}
interface Raw {
	type: 'raw';
	value: string;
}
interface Element {
	type: 'element';
	tagName: string;
	properties: Record<string, unknown>;
	children: Node[];
	data?: { lang?: string; meta?: string };
}
type Node = Element | Text | Raw | { type: string };

interface Context {
	readonly fileURL: URL | undefined;
	replaceNode(node: Node, replacement: Node | Node[]): void;
	wrapNode(node: Node, parent: Element): void;
	setProperty(node: Node, key: string, value: unknown): void;
	textContent(node: Node): string;
}

/** Source lines longer than this stack the example: source above, song below. */
const STACK_FROM = 28;

const FOCUS = ['song', 'body', 'diagrams', 'strumming'] as const;
type Focus = (typeof FOCUS)[number];

const isElement = (node: Node | undefined, tagName?: string): node is Element =>
	node?.type === 'element' && (tagName === undefined || (node as Element).tagName === tagName);

const element = (tagName: string, className: string[], children: Node[], extra: Record<string, unknown> = {}): Element => ({
	type: 'element',
	tagName,
	properties: { className, ...extra },
	children,
});

function escape(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

/** The page's language, from its folder: content/docs/<locale>/. */
function localeOf(ctx: Context): Locale {
	const path = ctx.fileURL ? fileURLToPath(ctx.fileURL) : '';
	return /[\\/]docs[\\/]pt[\\/]/.test(path) ? 'pt' : 'en';
}

/** `key=value`, `key="a value"` and bare `flag` words from a fence's meta string. */
export function parseMeta(meta: string): Record<string, string | true> {
	const result: Record<string, string | true> = {};
	for (const match of meta.matchAll(/([\w-]+)(?:=(?:"([^"]*)"|(\S+)))?/g)) {
		const [, key, quoted, plain] = match;
		if (key) result[key] = quoted ?? plain ?? true;
	}
	return result;
}

/** What a `songsheet` fence's meta asks for: note properties, focus and layout. */
export function demoOptions(meta: string): { properties: Record<string, string | number>; focus: Focus; stack: boolean } {
	const properties: Record<string, string | number> = {};
	let focus: Focus = 'body';
	let stack = false;
	for (const [key, value] of Object.entries(parseMeta(meta))) {
		if (key === 'stack') stack = true;
		else if (key === 'focus') {
			if (!FOCUS.includes(value as Focus)) throw new Error(`songsheet fence: unknown focus "${String(value)}"`);
			focus = value as Focus;
		} else if (value === true) throw new Error(`songsheet fence: "${key}" needs a value`);
		else properties[key] = /^\d+$/.test(value) ? Number(value) : value;
	}
	return { properties, focus, stack };
}

/** The HTML of a live example: the source as typed, then the song as the plugin draws it. */
export function demoHtml(source: string, meta: string, locale: Locale): string {
	const options = demoOptions(meta);
	const { properties, focus } = options;
	// Beside the song, a long line would leave the song too narrow and wrap its lyrics.
	const stack = options.stack || Math.max(...source.split('\n').map((line) => line.length)) > STACK_FROM;
	const strings = ui[locale];
	const yaml = Object.entries(properties)
		.map(([key, value]) => `${key}: ${value}`)
		.join('\n');
	const song: ExampleSong = { sourcePath: 'Songs/Example.md', properties, source };
	return [
		`<div class="sf-card docs-demo${stack ? ' docs-demo--stack' : ''}">`,
		`<pre class="sf-code docs-demo__source"><span class="sf-code__label">${escape(strings['docs.youWrite'])}</span>${highlightNote(source, yaml || undefined, false)}</pre>`,
		'<div class="docs-demo__out" data-pagefind-ignore>',
		`<p class="sf-eyebrow">${escape(strings['docs.draws'])}</p>`,
		`<div class="sf-demo sf-demo--${focus} sf-demo--bare" role="group" aria-label="${escape(strings['docs.demo'])}" data-song="${escape(JSON.stringify(song))}">`,
		`<pre class="sf-code sf-demo__source"><code>${escape(source)}</code></pre>`,
		'</div>',
		'</div>',
		'</div>',
	].join('');
}

/** The number of cells in the table's first row. */
function columnsOf(table: Element): number {
	const rows = (parent: Element): Element[] =>
		parent.children.filter((c): c is Element => isElement(c)).flatMap((c) => (c.tagName === 'tr' ? [c] : rows(c)));
	return rows(table)[0]?.children.filter((c) => isElement(c)).length ?? 0;
}

const ICONS = {
	note: '<svg class="sf-callout__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"></circle><path d="M12 11v5M12 8h.01"></path></svg>',
	warning:
		'<svg class="sf-callout__icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9v4M12 17h.01M10.3 3.9 2 18a2 2 0 0 0 1.7 3h16.6a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"></path></svg>',
};

/** The blockquote's children without the `[!NOTE]` marker, and its kind; null if it has none. */
function calloutOf(quote: Element): { kind: 'note' | 'warning'; children: Node[] } | null {
	const children = quote.children.filter((child) => !(child.type === 'text' && (child as Text).value.trim() === ''));
	const first = children[0];
	if (!isElement(first, 'p')) return null;
	const text = first.children[0];
	if (text?.type !== 'text') return null;
	const match = /^\[!(NOTE|WARNING)\][ \t]*\n?/.exec((text as Text).value);
	if (!match) return null;
	const rest = (text as Text).value.slice(match[0].length);
	const paragraph: Element = {
		...first,
		children: [...(rest ? [{ type: 'text', value: rest } as Text] : []), ...first.children.slice(1)],
	};
	return { kind: match[1] === 'NOTE' ? 'note' : 'warning', children: [paragraph, ...children.slice(1)] };
}

export function docsMarkdown() {
	return {
		name: 'songfolio-docs',
		element: [
			{
				filter: ['pre'],
				visit(node: Element, ctx: Context) {
					const code = node.children.find((child): child is Element => isElement(child, 'code'));
					const className = (code?.properties.className as string[] | undefined) ?? [];
					const lang = code?.data?.lang ?? className.find((c) => c.startsWith('language-'))?.slice('language-'.length);
					if (code && lang === 'songsheet') {
						const source = ctx.textContent(code).replace(/\n$/, '');
						ctx.replaceNode(node, { type: 'raw', value: demoHtml(source, code.data?.meta ?? '', localeOf(ctx)) } as Raw);
						return;
					}
					ctx.setProperty(node, 'className', ['sf-code']);
				},
			},
			{
				filter: ['table'],
				visit(node: Element, ctx: Context) {
					ctx.setProperty(node, 'className', ['sf-table']);
					// Four columns or more keep a readable width and scroll sideways on phones.
					const wide = columnsOf(node) >= 4;
					ctx.wrapNode(node, element('div', ['docs-table', ...(wide ? ['docs-table--wide'] : [])], []));
				},
			},
			{
				filter: ['blockquote'],
				visit(node: Element, ctx: Context) {
					const callout = calloutOf(node);
					if (!callout) return;
					ctx.replaceNode(
						node,
						element(
							'div',
							['sf-callout', ...(callout.kind === 'note' ? ['sf-callout--info'] : [])],
							[{ type: 'raw', value: ICONS[callout.kind] } as Raw, element('div', ['sf-callout__body'], callout.children)],
							{ role: 'note' },
						),
					);
				},
			},
		],
	};
}
