import { getCollection, type CollectionEntry } from 'astro:content';

export type ReleaseEntry = CollectionEntry<'releases'>;

/** The published releases, newest first; none when the notes have not been fetched. */
export async function releaseEntries(): Promise<ReleaseEntry[]> {
	const entries = await getCollection('releases');
	return entries.sort((a, b) => b.data.date.getTime() - a.data.date.getTime());
}
