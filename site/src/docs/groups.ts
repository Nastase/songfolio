/** The docs sidebar's groups, in order. Their names are `docs.group.<id>` in i18n/ui.ts. */
export const docGroups = ['getting-started', 'writing', 'reference', 'library'] as const;

export type DocGroup = (typeof docGroups)[number];
