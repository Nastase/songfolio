import { getCollection, type CollectionEntry } from 'astro:content';

export type ReleaseEntry = CollectionEntry<'releases'>;

/* eslint-disable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return -- the types come from site/node_modules, which Obsidian's review does not install; `astro check` checks them */
/** The published releases, newest first; none when the notes have not been fetched. */
export async function releaseEntries(): Promise<ReleaseEntry[]> {
	const entries = await getCollection('releases');
	return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
/* eslint-enable @typescript-eslint/no-unsafe-assignment, @typescript-eslint/no-unsafe-call, @typescript-eslint/no-unsafe-member-access, @typescript-eslint/no-unsafe-return -- types from site/node_modules end here */
