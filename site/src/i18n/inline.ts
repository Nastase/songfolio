/**
 * Inline Markdown for the site's own copy and release summaries: `code` and **bold**, nothing
 * else. Everything is escaped first, so the result is safe to pass to `set:html`.
 */
export function inline(text: string): string {
	return escape(text)
		.replace(/`([^`]+)`/g, '<code class="sf-inline-code">$1</code>')
		.replace(/\*\*([^*]+)\*\*/g, '<b>$1</b>');
}

function escape(text: string): string {
	return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
