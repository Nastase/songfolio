/**
 * Interface strings. English is the source; the Portuguese object is typed to have every English
 * key, so a missing translation fails `astro check`. Write European Portuguese, sentence case, and
 * use the terms in GLOSSARY.md.
 */
export const en = {
	'site.description':
		'Songfolio is a community plugin for Obsidian that draws a whole song for guitar, ukulele, baritone ukulele or cavaquinho from one code block.',
	'skip.main': 'Skip to content',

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

	'home.title': 'Songfolio: songs in Obsidian',
	'home.heading': 'Write a song once, play it from Obsidian.',
	// The lead wraps an inline `songsheet` code element: the text before it, then after it (with its own leading space).
	'home.leadBefore':
		'Chords over lyrics, strumming patterns, chord diagrams and tablature for guitar, ukulele, baritone ukulele and cavaquinho, all from one',
	'home.leadAfter': ' code block. With a clean PDF for your binder.',

	'demo.heading': 'A song drawn by the plugin',
	'demo.lead':
		'This is Songfolio\'s own code running in your browser, on the same songsheet block as in Obsidian: chord diagrams, a strumming pattern, chords over lyrics, ASCII tab and tab drawn by alphaTab.',
	'demo.label': 'Example song: Amazing Grace',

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

	'home.title': 'Songfolio: canções no Obsidian',
	'home.heading': 'Escreva a canção uma vez, toque-a no Obsidian.',
	'home.leadBefore':
		'Acordes sobre a letra, padrões de rasgueado, diagramas de acordes e tablatura para guitarra, ukulele, ukulele barítono e cavaquinho, tudo a partir de um único bloco de código',
	'home.leadAfter': '. Com um PDF limpo para o dossiê.',

	'demo.heading': 'Uma canção desenhada pelo plugin',
	'demo.lead':
		'É o próprio código do Songfolio a correr no navegador, com o mesmo bloco songsheet que no Obsidian: diagramas de acordes, um padrão de rasgueado, acordes sobre a letra, tablatura ASCII e tablatura desenhada pelo alphaTab.',
	'demo.label': 'Canção de exemplo: Amazing Grace',

	'notFound.title': 'Página não encontrada',
	'notFound.heading': 'Página não encontrada',
	'notFound.body': 'Não existe nenhuma página neste endereço. Pode ter mudado de sítio, ou a ligação pode ter um erro.',
	'notFound.home': 'Ir para a página inicial',
};

export const ui = { en, pt } as const;
