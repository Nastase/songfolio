/**
 * Marks the version being read in the release notes' sidebar and chip row: the last release
 * whose card has scrolled past the top quarter of the screen, or the first before any has. The
 * chip row scrolls sideways to keep its current chip in view, without moving the page.
 */
const links = [...document.querySelectorAll<HTMLAnchorElement>('[data-release-nav] a[href^="#"]')];
const ids = [...new Set(links.map((link) => decodeURIComponent(link.hash.slice(1))))];
const cards = ids.map((id) => document.getElementById(id)).filter((card): card is HTMLElement => card !== null);
const row = document.querySelector<HTMLElement>('.rel-chips');

let shown = '';

function update(): void {
	const line = window.innerHeight / 4;
	let current = cards[0]?.id ?? '';
	for (const card of cards) {
		if (card.getBoundingClientRect().top <= line) current = card.id;
	}
	if (current === shown) return;
	shown = current;
	for (const link of links) {
		if (decodeURIComponent(link.hash.slice(1)) === current) link.setAttribute('aria-current', 'location');
		else link.removeAttribute('aria-current');
	}
	const chip = row?.querySelector<HTMLElement>('[aria-current]');
	if (row && chip) {
		const left = chip.offsetLeft - row.offsetLeft;
		if (left < row.scrollLeft || left + chip.offsetWidth > row.scrollLeft + row.clientWidth) {
			row.scrollTo({ left: Math.max(0, left - 16) });
		}
	}
}

if (cards.length > 0) {
	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		window.requestAnimationFrame(() => {
			queued = false;
			update();
		});
	};
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule);
	update();
}

export {};
