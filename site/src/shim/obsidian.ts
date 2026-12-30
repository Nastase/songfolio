/**
 * Stand-ins for the parts of Obsidian's API that the plugin's renderers use, so the site can run
 * the plugin's own code (`site/astro.config.mjs` aliases `obsidian` to this file). Only what the
 * render graph imports is here; list it again with:
 *
 *   npx esbuild src/render/index.ts --bundle --format=esm --external:obsidian \
 *     --external:@coderline/alphatab | grep 'from "obsidian"'
 *
 * Interaction with a note (transposing, saving a chord shape, opening the source) cannot happen
 * on the site: those paths find no note and show the plugin's own notice. The shim adds no text
 * of its own, so a Portuguese page shows only the plugin's English, as Obsidian does.
 */

// ---------------------------------------------------------------------------------------------
// DOM helpers Obsidian adds to elements (createDiv, empty, toggleClass, …)
// ---------------------------------------------------------------------------------------------

type AttrValue = string | number | boolean | null | undefined;

interface DomElementInfo {
	cls?: string | string[];
	text?: string | DocumentFragment;
	attr?: Record<string, AttrValue>;
	title?: string;
	parent?: Node;
	value?: string;
	type?: string;
	prepend?: boolean;
	placeholder?: string;
	href?: string;
}

function classList(cls: string | string[] | undefined): string[] {
	if (!cls) return [];
	return (Array.isArray(cls) ? cls : [cls]).flatMap((c) => c.split(/\s+/)).filter((c) => c !== '');
}

function applyInfo(el: Element, info: DomElementInfo | string | undefined): void {
	if (info === undefined) return;
	const o: DomElementInfo = typeof info === 'string' ? { cls: info } : info;
	const classes = classList(o.cls);
	if (classes.length > 0) el.classList.add(...classes);
	if (o.text !== undefined) {
		if (typeof o.text === 'string') el.textContent = o.text;
		else el.appendChild(o.text);
	}
	if (o.attr) {
		for (const [name, value] of Object.entries(o.attr)) {
			if (value === null || value === undefined || value === false) continue;
			el.setAttribute(name, value === true ? '' : String(value));
		}
	}
	if (o.title !== undefined) el.setAttribute('title', o.title);
	if (o.type !== undefined) el.setAttribute('type', o.type);
	if (o.href !== undefined) el.setAttribute('href', o.href);
	if (o.placeholder !== undefined) el.setAttribute('placeholder', o.placeholder);
	if (o.value !== undefined && 'value' in el) (el as HTMLInputElement).value = o.value;
}

function attach(parent: Node, el: Element, info: DomElementInfo | string | undefined): void {
	const o = typeof info === 'object' ? info : undefined;
	const target = o?.parent ?? parent;
	if (o?.prepend) target.insertBefore(el, target.firstChild);
	else target.appendChild(el);
}

function createIn<K extends keyof HTMLElementTagNameMap>(
	parent: Node,
	tag: K,
	info?: DomElementInfo | string,
	callback?: (el: HTMLElementTagNameMap[K]) => void,
): HTMLElementTagNameMap[K] {
	const doc = parent.ownerDocument ?? (parent as Document);
	const el = doc.createElement(tag);
	applyInfo(el, info);
	attach(parent, el, info);
	callback?.(el);
	return el;
}

function createSvgIn(
	parent: Node,
	tag: string,
	info?: DomElementInfo | string,
	callback?: (el: SVGElement) => void,
): SVGElement {
	const doc = parent.ownerDocument ?? (parent as Document);
	const el = doc.createElementNS('http://www.w3.org/2000/svg', tag);
	applyInfo(el, info);
	attach(parent, el, info);
	callback?.(el);
	return el;
}

function define(target: object, name: string, value: unknown): void {
	if (Object.prototype.hasOwnProperty.call(target, name)) return;
	Object.defineProperty(target, name, { value, configurable: true, writable: true });
}

function defineGetter(target: object, name: string, get: () => unknown): void {
	if (Object.prototype.hasOwnProperty.call(target, name)) return;
	Object.defineProperty(target, name, { get, configurable: true });
}

/** Installs the helpers once; harmless if called again. Runs when this module is first imported. */
function installDomHelpers(): void {
	if (typeof Node === 'undefined') return;
	const node = Node.prototype;
	const element = Element.prototype;

	define(node, 'createEl', function (this: Node, tag: keyof HTMLElementTagNameMap, info?: DomElementInfo | string, cb?: (el: HTMLElement) => void) {
		return createIn(this, tag, info, cb);
	});
	define(node, 'createDiv', function (this: Node, info?: DomElementInfo | string, cb?: (el: HTMLDivElement) => void) {
		return createIn(this, 'div', info, cb);
	});
	define(node, 'createSpan', function (this: Node, info?: DomElementInfo | string, cb?: (el: HTMLSpanElement) => void) {
		return createIn(this, 'span', info, cb);
	});
	define(node, 'createSvg', function (this: Node, tag: string, info?: DomElementInfo | string, cb?: (el: SVGElement) => void) {
		return createSvgIn(this, tag, info, cb);
	});
	define(node, 'empty', function (this: Node) {
		while (this.firstChild) this.removeChild(this.firstChild);
	});
	define(node, 'detach', function (this: ChildNode) {
		this.remove();
	});
	define(node, 'appendText', function (this: Node, text: string) {
		this.appendChild((this.ownerDocument ?? document).createTextNode(text));
	});
	define(node, 'instanceOf', function (this: Node, type: abstract new (...args: never[]) => unknown) {
		return this instanceof type;
	});
	defineGetter(node, 'doc', function (this: Node) {
		return this.ownerDocument ?? this;
	});
	defineGetter(node, 'win', function (this: Node) {
		return (this.ownerDocument ?? (this as unknown as Document)).defaultView ?? window;
	});

	define(element, 'addClass', function (this: Element, ...classes: string[]) {
		this.classList.add(...classList(classes));
	});
	define(element, 'removeClass', function (this: Element, ...classes: string[]) {
		this.classList.remove(...classList(classes));
	});
	define(element, 'toggleClass', function (this: Element, classes: string | string[], value: boolean) {
		for (const c of classList(classes)) this.classList.toggle(c, value);
	});
	define(element, 'hasClass', function (this: Element, cls: string) {
		return this.classList.contains(cls);
	});
	define(element, 'setText', function (this: Element, text: string | DocumentFragment) {
		this.textContent = '';
		if (typeof text === 'string') this.textContent = text;
		else this.appendChild(text);
	});
	define(element, 'setAttr', function (this: Element, name: string, value: AttrValue) {
		if (value === null || value === undefined || value === false) this.removeAttribute(name);
		else this.setAttribute(name, value === true ? '' : String(value));
	});
	define(element, 'setAttrs', function (this: Element, attrs: Record<string, AttrValue>) {
		for (const [name, value] of Object.entries(attrs)) {
			if (value === null || value === undefined || value === false) this.removeAttribute(name);
			else this.setAttribute(name, value === true ? '' : String(value));
		}
	});
	define(element, 'find', function (this: Element, selector: string) {
		return this.querySelector(selector);
	});
	define(element, 'findAll', function (this: Element, selector: string) {
		return Array.from(this.querySelectorAll(selector));
	});
	define(element, 'isShown', function (this: HTMLElement) {
		return this.offsetParent !== null || this.getClientRects().length > 0;
	});
	define(element, 'setCssProps', function (this: HTMLElement | SVGElement, props: Record<string, string>) {
		for (const [name, value] of Object.entries(props)) this.style.setProperty(name, value);
	});
	define(element, 'setCssStyles', function (this: HTMLElement | SVGElement, styles: Partial<CSSStyleDeclaration>) {
		Object.assign(this.style, styles);
	});

	if (typeof Event !== 'undefined') {
		define(Event.prototype, 'instanceOf', function (this: Event, type: abstract new (...args: never[]) => unknown) {
			return this instanceof type;
		});
	}
}

installDomHelpers();

// ---------------------------------------------------------------------------------------------
// Functions
// ---------------------------------------------------------------------------------------------

/** Icons the renderers ask for, as path data (24px grid, stroked like Obsidian's icons). */
const ICONS: Record<string, string> = {
	minus: 'M5 12h14',
	plus: 'M5 12h14M12 5v14',
	play: 'M7 4.5v15l12-7.5z',
	pause: 'M8 5v14M16 5v14',
	gauge: 'm12 14 4-4M3.34 19a10 10 0 1 1 17.32 0',
	metronome: 'M8.5 3h7L19 21H5zM6.5 14h11M12 14l6-9',
};

export function setIcon(parent: HTMLElement, iconId: string): void {
	parent.querySelectorAll(':scope > svg.svg-icon').forEach((el) => el.remove());
	const path = ICONS[iconId];
	if (!path) return;
	const svg = createSvgIn(parent, 'svg', {
		cls: ['svg-icon', `lucide-${iconId}`],
		attr: {
			width: 24,
			height: 24,
			viewBox: '0 0 24 24',
			fill: 'none',
			stroke: 'currentColor',
			'stroke-width': 2,
			'stroke-linecap': 'round',
			'stroke-linejoin': 'round',
			'aria-hidden': 'true',
		},
		prepend: true,
	});
	createSvgIn(svg, 'path', { attr: { d: path } });
}

/** Obsidian shows its own tooltip; the site uses the browser's, from `title`. */
export function setTooltip(el: HTMLElement, tooltip: string): void {
	if (tooltip) el.setAttribute('title', tooltip);
	else el.removeAttribute('title');
}

export function normalizePath(path: string): string {
	return path.replace(/\\/g, '/').replace(/\/+/g, '/').replace(/^\/|\/$/g, '') || '/';
}

/** Only the note-writing commands use moment, and they never run on the site. */
export function moment(): never {
	throw new Error('moment is not available on the site');
}

// ---------------------------------------------------------------------------------------------
// Classes
// ---------------------------------------------------------------------------------------------

export interface EventRef {
	off: () => void;
}

/** Obsidian's Component: children and cleanups that run when it unloads. */
export class Component {
	private loaded = false;
	private cleanups: (() => void)[] = [];
	private children: Component[] = [];

	load(): void {
		if (this.loaded) return;
		this.loaded = true;
		this.onload();
		for (const child of this.children) child.load();
	}

	unload(): void {
		if (!this.loaded) return;
		this.loaded = false;
		for (const child of this.children.splice(0)) child.unload();
		for (const cleanup of this.cleanups.splice(0)) cleanup();
		this.onunload();
	}

	onload(): void {}

	onunload(): void {}

	addChild<T extends Component>(child: T): T {
		this.children.push(child);
		if (this.loaded) child.load();
		return child;
	}

	removeChild<T extends Component>(child: T): T {
		const index = this.children.indexOf(child);
		if (index >= 0) this.children.splice(index, 1);
		child.unload();
		return child;
	}

	register(cleanup: () => void): void {
		this.cleanups.push(cleanup);
	}

	registerEvent(ref: EventRef): void {
		this.register(() => ref.off());
	}

	registerDomEvent(
		el: EventTarget,
		type: string,
		listener: (event: never) => unknown,
		options?: boolean | AddEventListenerOptions,
	): void {
		el.addEventListener(type, listener as EventListener, options);
		this.register(() => el.removeEventListener(type, listener as EventListener, options));
	}

	registerInterval(id: number): number {
		this.register(() => window.clearInterval(id));
		return id;
	}
}

export class MarkdownRenderChild extends Component {
	constructor(public containerEl: HTMLElement) {
		super();
	}
}

/** A short message at the bottom of the screen, as Obsidian shows it. */
export class Notice {
	noticeEl: HTMLElement;
	private timer: number | null = null;

	constructor(message: string | DocumentFragment, duration = 4000) {
		let container = document.querySelector<HTMLElement>('.sf-notices');
		if (!container) {
			container = document.body.createDiv({ cls: 'sf-notices', attr: { role: 'status', 'aria-live': 'polite' } });
		}
		this.noticeEl = container.createDiv({ cls: 'sf-notice', text: message });
		this.noticeEl.addEventListener('click', () => this.hide());
		if (duration > 0) this.timer = window.setTimeout(() => this.hide(), duration);
	}

	setMessage(message: string | DocumentFragment): this {
		this.noticeEl.setText(message);
		return this;
	}

	hide(): void {
		if (this.timer !== null) window.clearTimeout(this.timer);
		this.noticeEl.remove();
	}
}

/** A dialog, as Obsidian's Modal: `titleEl`, `contentEl`, `onOpen` and `onClose`. */
export class Modal {
	modalEl: HTMLDialogElement;
	titleEl: HTMLElement;
	contentEl: HTMLElement;
	private open_ = false;

	constructor(public app: App) {
		this.modalEl = document.createElement('dialog');
		this.modalEl.className = 'sf-modal';
		this.titleEl = this.modalEl.createDiv({ cls: 'sf-modal__title' });
		this.contentEl = this.modalEl.createDiv({ cls: 'sf-modal__content' });
		this.modalEl.addEventListener('close', () => this.closed());
		// A click on the backdrop (the dialog itself, outside its content) closes it.
		this.modalEl.addEventListener('click', (event) => {
			if (event.target === this.modalEl) this.close();
		});
	}

	setTitle(title: string): this {
		this.titleEl.setText(title);
		this.modalEl.setAttribute('aria-label', title);
		return this;
	}

	open(): void {
		if (this.open_) return;
		this.open_ = true;
		document.body.appendChild(this.modalEl);
		this.onOpen();
		this.modalEl.showModal();
	}

	close(): void {
		if (this.modalEl.open) this.modalEl.close();
		else this.closed();
	}

	private closed(): void {
		if (!this.open_) return;
		this.open_ = false;
		this.onClose();
		this.modalEl.remove();
	}

	onOpen(): void {}

	onClose(): void {}
}

/** One row of a Menu. */
class MenuItem {
	private readonly el: HTMLElement;

	constructor(menu: Menu, parent: HTMLElement) {
		this.el = parent.createEl('button', { cls: 'sf-menu__item', type: 'button', attr: { role: 'menuitemradio' } });
		this.el.addEventListener('click', () => menu.hide());
	}

	setTitle(title: string): this {
		this.el.setText(title);
		return this;
	}

	setChecked(checked: boolean | null): this {
		this.el.setAttribute('aria-checked', String(checked === true));
		return this;
	}

	onClick(callback: () => void): this {
		this.el.addEventListener('click', () => callback());
		return this;
	}
}

/** A list of choices at a point of the window; a click elsewhere, a scroll or Escape closes it. */
export class Menu {
	private readonly el = document.createElement('div');
	private readonly close = (event: Event) => {
		if (event instanceof KeyboardEvent ? event.key === 'Escape' : !this.el.contains(event.target as Node)) this.hide();
	};

	constructor() {
		this.el.className = 'sf-menu';
		this.el.setAttribute('role', 'menu');
	}

	addItem(build: (item: MenuItem) => void): this {
		build(new MenuItem(this, this.el));
		return this;
	}

	showAtPosition(position: { x: number; y: number }, _doc?: Document): this {
		document.body.appendChild(this.el);
		const { offsetWidth, offsetHeight } = this.el;
		const left = Math.max(8, Math.min(position.x, document.documentElement.clientWidth - offsetWidth - 8));
		const top = Math.max(8, Math.min(position.y, window.innerHeight - offsetHeight - 8));
		this.el.setCssStyles({ left: `${left}px`, top: `${top}px` });
		(this.el.querySelector<HTMLElement>('[aria-checked="true"]') ?? this.el.querySelector('button'))?.focus();
		for (const type of ['pointerdown', 'wheel', 'keydown']) window.addEventListener(type, this.close, true);
		return this;
	}

	hide(): this {
		for (const type of ['pointerdown', 'wheel', 'keydown']) window.removeEventListener(type, this.close, true);
		this.el.remove();
		return this;
	}
}

/** Never matched on the site: there are no note views. */
export class MarkdownView {}
export class TFile {}
export class TFolder {}

// ---------------------------------------------------------------------------------------------
// Types the renderers import
// ---------------------------------------------------------------------------------------------

export type App = {
	workspace: unknown;
	metadataCache: unknown;
	vault: unknown;
};

export interface MarkdownPostProcessorContext {
	docId: string;
	sourcePath: string;
	frontmatter: unknown;
	addChild(child: MarkdownRenderChild): void;
	getSectionInfo(el: HTMLElement): { text: string; lineStart: number; lineEnd: number } | null;
}

export type Editor = unknown;
