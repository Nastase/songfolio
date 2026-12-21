/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- the types come from site/node_modules, which Obsidian's review does not install; `astro check` checks them */
import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { releases as releaseData, splitNotes } from './data/releases';
import { docGroups } from './docs/groups';

/**
 * The docs, one Markdown file per page and language: content/docs/en/<slug>.md and
 * content/docs/pt/<slug>.md. docs/pages.ts checks that both languages have the same pages, in the
 * same group and order.
 */
const docs = defineCollection({
	loader: glob({ pattern: '{en,pt}/*.md', base: './src/content/docs' }),
	schema: z.object({
		title: z.string(),
		/** The meta description, and the lead paragraph under the title. */
		description: z.string(),
		group: z.enum(docGroups),
		/** The page's place in its group, from 1. */
		order: z.number().int().positive(),
		/**
		 * Portuguese pages: the date the English page was translated from (YYYY-MM-DD). English
		 * changes since: `git log --since=<date> -- site/src/content/docs/en/<slug>.md`.
		 */
		translatedFrom: z.coerce.date().optional(),
	}),
});

/**
 * The plugin's published releases, from data/releases.json (`npm run releases`, and in CI). Each
 * entry is one release, its id the tag; the Markdown after the opening paragraph is drawn with the
 * site's Markdown processor, as the docs are. With no file, the collection is empty.
 */
const releases = defineCollection({
	loader: {
		name: 'songfolio-releases',
		async load({ store, parseData, renderMarkdown, generateDigest }) {
			store.clear();
			for (const release of releaseData) {
				const notes = splitNotes(release.body);
				const data = await parseData({
					id: release.tag,
					data: { tag: release.tag, date: release.date, lead: notes.lead, requires: notes.requires, sectioned: notes.sectioned },
				});
				const rendered = notes.body ? await renderMarkdown(notes.body) : undefined;
				if (rendered) {
					// Section headings are eyebrows, and the same ones ("Fixes") recur in every
					// release on one page, so they get no ids.
					rendered.html = rendered.html.replace(/<h3(?:\s[^>]*)?>/g, '<h3 class="sf-eyebrow">');
					rendered.metadata = { ...rendered.metadata, headings: [] };
				}
				store.set({ id: release.tag, data, body: notes.body, rendered, digest: generateDigest({ ...release }) });
			}
		},
	},
	schema: z.object({
		tag: z.string(),
		date: z.coerce.date(),
		/** The opening paragraph, inline Markdown; empty if the notes start with a list. */
		lead: z.string(),
		/** The Obsidian version the release needs, from its opening paragraph. */
		requires: z.string().nullable(),
		/** The notes have headings, so the lead is the release's title. */
		sectioned: z.boolean(),
	}),
});

export const collections = { docs, releases };
/* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access -- types from site/node_modules end here */
