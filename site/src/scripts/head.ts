/**
 * Runs inline in <head>, before the page paints. Base.astro inlines it with
 * `(${applyHead.toString()})(options)`, so it must not use anything from outside its own body.
 *
 * - Sets data-script on <html>, so controls that need JavaScript (`data-needs-script`) show from
 *   the first paint instead of appearing later and pushing the page down. site.css hides them
 *   when it is missing.
 * - Sets data-theme on <html> from the saved choice, else from the system setting.
 * - On English pages only: on a first visit (no language saved) from a browser whose first
 *   language is Portuguese, saves 'pt' and replaces the location with the Portuguese page, so it
 *   happens once. Nothing redirects from Portuguese to English, and a saved choice always wins.
 */
export interface HeadOptions {
	/** The Portuguese version of this page, on English pages that have one; else null. */
	ptPath: string | null;
	langKey: string;
	themeKey: string;
}

export function applyHead(options: HeadOptions): void {
	const root = document.documentElement;
	root.setAttribute('data-script', '');
	let theme: string | null = null;
	try {
		theme = localStorage.getItem(options.themeKey);
	} catch {
		// Storage can be blocked; follow the system then.
	}
	const dark =
		theme === 'dark' || (theme !== 'light' && window.matchMedia('(prefers-color-scheme: dark)').matches);
	root.setAttribute('data-theme', dark ? 'dark' : 'light');

	if (!options.ptPath) return;
	try {
		if (localStorage.getItem(options.langKey)) return;
		const first = (navigator.languages && navigator.languages[0]) || navigator.language || '';
		if (!/^pt(-|$)/i.test(first)) return;
		localStorage.setItem(options.langKey, 'pt');
		window.location.replace(options.ptPath + window.location.search + window.location.hash);
	} catch {
		// Without storage the redirect could repeat on every visit, so skip it.
	}
}
