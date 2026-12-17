/**
 * Marks the "On this page" link of the section being read: the last heading that has scrolled
 * past the top quarter of the screen, or the first one before any has.
 */
const links = [...document.querySelectorAll<HTMLAnchorElement>('.docs-toc a[href^="#"]')];
const headings = links
	.map((link) => document.getElementById(decodeURIComponent(link.hash.slice(1))))
	.filter((heading): heading is HTMLElement => heading !== null);

function update(): void {
	const line = window.innerHeight / 4;
	let current = 0;
	headings.forEach((heading, i) => {
		if (heading.getBoundingClientRect().top <= line) current = i;
	});
	links.forEach((link, i) => {
		if (i === current) link.setAttribute('aria-current', 'true');
		else link.removeAttribute('aria-current');
	});
}

if (headings.length > 0) {
	let queued = false;
	const schedule = () => {
		if (queued) return;
		queued = true;
		requestAnimationFrame(() => {
			queued = false;
			update();
		});
	};
	window.addEventListener('scroll', schedule, { passive: true });
	window.addEventListener('resize', schedule);
	update();
}
