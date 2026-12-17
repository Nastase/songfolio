/**
 * Interface strings. English is the source; the Portuguese object is typed to have every English
 * key, so a missing translation fails `astro check`. Write European Portuguese, sentence case, and
 * use the terms in GLOSSARY.md.
 */
export const en = {
	'site.description':
		'Songfolio is a community plugin for Obsidian that draws a whole song for guitar, ukulele, baritone ukulele or cavaquinho from one code block.',
	'skip.main': 'Skip to content',
	'social.imageAlt': 'Songfolio: write a song once, play it from Obsidian. Beside it, a song drawn by the plugin.',

	'nav.main': 'Main',
	'nav.home': 'Songfolio home',
	'nav.features': 'Features',
	'nav.docs': 'Docs',
	'nav.playground': 'Playground',
	'nav.releases': 'Release notes',
	'nav.language': 'Language',
	'nav.dark': 'Dark theme',
	'nav.github': 'Songfolio on GitHub',
	'nav.install': 'Install',

	'footer.tagline': 'Songs for guitar, ukulele, baritone ukulele and cavaquinho, written and played in Obsidian.',
	'footer.plugin': 'Plugin',
	'footer.docs': 'Docs',
	'footer.project': 'Project',
	'footer.writing': 'Writing a song',
	'footer.properties': 'Song properties',
	'footer.instruments': 'Instruments',
	'footer.chordpro': 'ChordPro',
	'footer.github': 'GitHub',
	'footer.issue': 'Report an issue',
	'footer.licence': 'MIT licence',
	'footer.notices': 'Third-party notices',
	'footer.disclaimer': 'Songfolio is a community plugin for Obsidian, not made by or affiliated with Obsidian.',

	'notFound.title': 'Page not found',
	'notFound.heading': 'Page not found',
	'notFound.body': 'There is no page at this address. It may have moved, or the link may be mistyped.',
	'notFound.home': 'Go to the home page',
} as const;

export type UiKey = keyof typeof en;

export const pt: Record<UiKey, string> = {
	'site.description':
		'O Songfolio é um plugin da comunidade para o Obsidian que desenha uma canção completa para guitarra, ukulele, ukulele barítono ou cavaquinho a partir de um único bloco de código.',
	'skip.main': 'Saltar para o conteúdo',
	'social.imageAlt': 'Songfolio: escreva a canção uma vez, toque-a no Obsidian. Ao lado, uma canção desenhada pelo plugin.',

	'nav.main': 'Principal',
	'nav.home': 'Página inicial do Songfolio',
	'nav.features': 'Funções',
	'nav.docs': 'Documentação',
	'nav.playground': 'Playground',
	'nav.releases': 'Novidades',
	'nav.language': 'Idioma',
	'nav.dark': 'Tema escuro',
	'nav.github': 'Songfolio no GitHub',
	'nav.install': 'Instalar',

	'footer.tagline': 'Canções para guitarra, ukulele, ukulele barítono e cavaquinho, escritas e tocadas no Obsidian.',
	'footer.plugin': 'Plugin',
	'footer.docs': 'Documentação',
	'footer.project': 'Projeto',
	'footer.writing': 'Escrever uma canção',
	'footer.properties': 'Propriedades da canção',
	'footer.instruments': 'Instrumentos',
	'footer.chordpro': 'ChordPro',
	'footer.github': 'GitHub',
	'footer.issue': 'Comunicar um problema',
	'footer.licence': 'Licença MIT',
	'footer.notices': 'Avisos de terceiros',
	'footer.disclaimer':
		'O Songfolio é um plugin da comunidade para o Obsidian, sem ligação ao Obsidian nem feito pela sua equipa.',

	'notFound.title': 'Página não encontrada',
	'notFound.heading': 'Página não encontrada',
	'notFound.body': 'Não existe nenhuma página neste endereço. Pode ter mudado de sítio, ou a ligação pode ter um erro.',
	'notFound.home': 'Ir para a página inicial',
};

export const ui = { en, pt } as const;
