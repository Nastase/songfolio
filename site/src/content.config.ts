import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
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

export const collections = { docs };
