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

	'docs.title': 'Docs',
	'docs.description':
		'How to write a song in a songsheet block, every property and setting, and what each Songfolio command does.',
	'docs.lead':
		'Everything a `songsheet` block can hold, the properties and settings that shape it, and what each command does. Every example on these pages is drawn by the plugin itself.',
	'docs.nav': 'Docs',
	'docs.menu': 'Docs menu',
	'docs.group.getting-started': 'Getting started',
	'docs.group.writing': 'Writing a song',
	'docs.group.reference': 'Reference',
	'docs.group.library': 'Library and playing',
	'docs.toc': 'On this page',
	'docs.breadcrumb': 'Breadcrumb',
	'docs.previous': 'Previous',
	'docs.next': 'Next',
	'docs.pager': 'Previous and next page',
	'docs.edit': 'Edit this page on GitHub',
	'docs.playground': 'Try it in the playground',
	'docs.youWrite': 'You write',
	'docs.draws': 'Songfolio draws',
	'docs.demo': 'Example drawn by Songfolio',
	'docs.search': 'Search the docs',
	'docs.searchPlaceholder': 'capo, %shape…',
	'docs.searchOne': '1 result',
	'docs.searchMany': '{n} results',
	'docs.searchNone': 'No results',
	'docs.searchUnavailable': 'Search works on the published site only.',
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

	'docs.title': 'Documentação',
	'docs.description':
		'Como escrever uma canção num bloco songsheet, todas as propriedades e definições, e o que faz cada comando do Songfolio.',
	'docs.lead':
		'Tudo o que um bloco `songsheet` pode conter, as propriedades e definições que lhe dão forma, e o que faz cada comando. Todos os exemplos destas páginas são desenhados pelo próprio plugin.',
	'docs.nav': 'Documentação',
	'docs.menu': 'Menu da documentação',
	'docs.group.getting-started': 'Primeiros passos',
	'docs.group.writing': 'Escrever uma canção',
	'docs.group.reference': 'Referência',
	'docs.group.library': 'Biblioteca e tocar',
	'docs.toc': 'Nesta página',
	'docs.breadcrumb': 'Localização',
	'docs.previous': 'Anterior',
	'docs.next': 'Seguinte',
	'docs.pager': 'Página anterior e seguinte',
	'docs.edit': 'Editar esta página no GitHub',
	'docs.playground': 'Experimentar no playground',
	'docs.youWrite': 'O que escreve',
	'docs.draws': 'O que o Songfolio desenha',
	'docs.demo': 'Exemplo desenhado pelo Songfolio',
	'docs.search': 'Pesquisar na documentação',
	'docs.searchPlaceholder': 'capotraste, %shape…',
	'docs.searchOne': '1 resultado',
	'docs.searchMany': '{n} resultados',
	'docs.searchNone': 'Sem resultados',
	'docs.searchUnavailable': 'A pesquisa só funciona no site publicado.',
};

export const ui = { en, pt } as const;
