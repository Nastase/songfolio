/**
 * Code blocks and tables that scroll sideways (wide tables, long song lines on a phone) take
 * focus while they overflow, so they can be scrolled with the keyboard; the ones that fit stay
 * out of the tab order. Checked once the page is read and again when the window is resized.
 */
const boxes = [...document.querySelectorAll<HTMLElement>('main pre, main .docs-table, main .feat-table')];

function markScrollBoxes(): void {
	for (const box of boxes) {
		const scrolls = box.scrollWidth > box.clientWidth + 1;
		if (scrolls && !box.hasAttribute('tabindex')) {
			box.tabIndex = 0;
			box.setAttribute('data-scroll-box', '');
		} else if (!scrolls && box.hasAttribute('data-scroll-box')) {
			box.removeAttribute('tabindex');
			box.removeAttribute('data-scroll-box');
		}
	}
}

if (boxes.length > 0) {
	markScrollBoxes();
	let frame = 0;
	window.addEventListener('resize', () => {
		cancelAnimationFrame(frame);
		frame = requestAnimationFrame(markScrollBoxes);
	});
}
