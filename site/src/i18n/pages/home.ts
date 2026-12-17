/**
 * Home's copy. English is the source; the Portuguese object has the same shape (a missing string
 * fails `astro check`). Strings may hold inline Markdown (`code`, **bold**), drawn by `inline()`.
 * `{version}` and `{date}` are filled in by the page.
 */
export const en = {
	title: 'Songfolio: songs in Obsidian',
	badge: 'Obsidian community plugin · {version}',
	heading: 'Write a song once, play it from Obsidian.',
	lead: 'Chords over lyrics, strumming patterns, chord diagrams and tablature for guitar, ukulele, baritone ukulele and cavaquinho, all from one `songsheet` code block. With a clean PDF for your binder.',
	install: 'Install in Obsidian',
	playground: 'Try the playground',
	facts: 'Free and open source · Desktop and mobile · Works offline, no network requests',
	shotPath: 'Songs / Amazing Grace.md',
	shotAlt:
		'Amazing Grace in Songfolio: the header with chord diagrams and a waltz strumming pattern, an ASCII tab intro, and a verse with chords over lyrics',
	chipLabel: 'What you type',

	instrumentsHeading: 'Four instruments, one syntax',
	instrumentsLead:
		"Set `instrument` in the note's properties. Each one has its own chord library, tunings and tab staff; lyrics, strumming, transpose, autoscroll and PDF work the same.",
	instruments: [
		{
			name: 'Guitar',
			text: 'Standard, drop D, Eb, open D and G, and more. Its own slash-chord fingerings.',
			diagram: 'Six strings tuned E A D G B E, fingering a C chord',
		},
		{
			name: 'Ukulele',
			text: 'Soprano, concert and tenor, in high or low G, or D tuning.',
			diagram: 'Four strings tuned G C E A, fingering a C chord',
		},
		{
			name: 'Baritone ukulele',
			text: 'Tuned like the top four strings of a guitar, with its own diagrams.',
			diagram: 'Four strings tuned D G B E, fingering a C chord',
		},
		{
			name: 'Cavaquinho',
			text: 'D G B D, standard or samba, and the Portuguese C G A D.',
			diagram: 'Four strings tuned D G B D, fingering a C chord',
		},
	],

	featuresHeading: 'Everything a song sheet needs',
	featuresLead: 'Paste the chord sheet you already have. Add a `%` line when you want more.',
	features: {
		lyrics: {
			title: 'Chords over lyrics',
			text: 'Chords stay over their words, from plain chord sheets or inline `[Am]` chords.',
		},
		strum: { title: 'Strumming patterns', text: 'Drawn as arrows with accents and mutes, checked against the time signature.' },
		diagram: { title: 'Chord diagrams', text: 'One for every chord in the song. Click a diagram to pick another fingering.' },
		tab: { title: 'Tablature', text: 'Tab with rhythm, written in alphaTex and drawn by alphaTab, and plain ASCII tab.' },
		library: {
			title: 'A song library',
			text: 'New songs from a template, a starter base, and an importer for Ultimate Guitar and Cifra Club.',
		},
		chordpro: {
			title: 'ChordPro in and out',
			text: 'Import from ChordPro apps and files; export for apps such as SongbookPro or OnSong.',
		},
		transpose: {
			title: 'Transpose and autoscroll',
			text: 'Change key or capo in one tap, then let the song scroll at its own pace.',
		},
		pdf: { title: 'PDF export', text: 'A light print style; tabs and patterns are never split across pages.' },
	},

	pdfEyebrow: 'From your vault to your binder',
	pdfHeading: 'Print-ready, whatever your theme',
	pdfLead:
		"Use Obsidian's own Export to PDF on the desktop app. Songfolio switches to a light print style and waits for every tab to be drawn.",
	pdfPoints: [
		'Any page size, orientation and margin from the export dialog.',
		'Patterns, chord lines and ASCII tabs never split; tabs break only between rows.',
		'“Title · page 2 of 3” at the bottom of later pages.',
	],
	pdfAlt: 'The first page of Amazing Grace exported to PDF on A4, in the light print style',

	startHeading: 'Start in a minute',
	startSteps: [
		'**Install.** Settings › Community plugins › Browse, search for “Songfolio”, then Install and Enable.',
		'**Write.** Run “New song”, or put any chord sheet in a `songsheet` block.',
		'**Play.** Transpose from the header, start autoscroll, or export a PDF.',
	],
	startDocs: 'Read the docs',
	starterLabel: 'A song to start from',
	/** The starter block: its lyric lines are placeholders, so they are translated. */
	starter: [
		'%pattern Ballad 8: d.d. dudu',
		'',
		'[Verse]',
		'%strum Ballad',
		'C                  G',
		'First lyric line here',
		'F                            G',
		'Second lyric line',
		'A line with [Am]inline [F]chords',
	],

	newEyebrow: 'New in {version} · {date}',
	newAll: 'All release notes',
};

export type HomeCopy = typeof en;

export const pt: HomeCopy = {
	title: 'Songfolio: canções no Obsidian',
	badge: 'Plugin da comunidade do Obsidian · {version}',
	heading: 'Escreva a canção uma vez, toque-a no Obsidian.',
	lead: 'Acordes sobre a letra, padrões de rasgueado, diagramas de acordes e tablatura para guitarra, ukulele, ukulele barítono e cavaquinho, tudo a partir de um único bloco de código `songsheet`. Com um PDF limpo para o dossiê.',
	install: 'Instalar no Obsidian',
	playground: 'Experimentar o playground',
	facts: 'Gratuito e de código aberto · Computador e telemóvel · Funciona offline, sem pedidos à rede',
	shotPath: 'Songs / Amazing Grace.md',
	shotAlt:
		'Amazing Grace no Songfolio: o cabeçalho com diagramas de acordes e um padrão de rasgueado em valsa, uma introdução em tablatura ASCII e uma estrofe com acordes sobre a letra',
	chipLabel: 'O que escreve',

	instrumentsHeading: 'Quatro instrumentos, uma só sintaxe',
	instrumentsLead:
		'Defina `instrument` nas propriedades da nota. Cada um tem a sua biblioteca de acordes, afinações e pauta de tablatura; letra, rasgueado, transposição, deslocamento automático e PDF funcionam da mesma forma.',
	instruments: [
		{
			name: 'Guitarra',
			text: 'Afinação padrão, drop D, Eb, D e G abertas, e mais. Posições próprias para acordes com baixo, como C/G.',
			diagram: 'Seis cordas afinadas E A D G B E, com a posição de um acorde de C',
		},
		{
			name: 'Ukulele',
			text: 'Soprano, concerto e tenor, com G agudo ou grave, ou afinação em D.',
			diagram: 'Quatro cordas afinadas G C E A, com a posição de um acorde de C',
		},
		{
			name: 'Ukulele barítono',
			text: 'Afinado como as quatro cordas mais agudas da guitarra, com diagramas próprios.',
			diagram: 'Quatro cordas afinadas D G B E, com a posição de um acorde de C',
		},
		{
			name: 'Cavaquinho',
			text: 'D G B D, padrão ou de samba, e a afinação portuguesa C G A D.',
			diagram: 'Quatro cordas afinadas D G B D, com a posição de um acorde de C',
		},
	],

	featuresHeading: 'Tudo o que uma folha de acordes precisa',
	featuresLead: 'Cole a folha de acordes que já tem. Acrescente uma linha `%` quando quiser mais.',
	features: {
		lyrics: {
			title: 'Acordes sobre a letra',
			text: 'Cada acorde fica sobre a sua palavra, a partir de folhas de acordes simples ou de acordes `[Am]` no meio do texto.',
		},
		strum: {
			title: 'Padrões de rasgueado',
			text: 'Desenhados como setas, com acentos e abafados, e verificados contra o compasso.',
		},
		diagram: {
			title: 'Diagramas de acordes',
			text: 'Um para cada acorde da canção. Clique num diagrama para escolher outra posição.',
		},
		tab: {
			title: 'Tablatura',
			text: 'Tablatura com ritmo, escrita em alphaTex e desenhada pelo alphaTab, e tablatura ASCII simples.',
		},
		library: {
			title: 'Uma biblioteca de canções',
			text: 'Canções novas a partir de um modelo, uma base para começar e um importador para Ultimate Guitar e Cifra Club.',
		},
		chordpro: {
			title: 'ChordPro, de e para',
			text: 'Importe de aplicações e ficheiros ChordPro; exporte para aplicações como SongbookPro ou OnSong.',
		},
		transpose: {
			title: 'Transposição e deslocamento automático',
			text: 'Mude de tom ou de capotraste com um toque e deixe a canção avançar ao seu ritmo.',
		},
		pdf: {
			title: 'Exportação para PDF',
			text: 'Um estilo de impressão claro; tablaturas e padrões nunca ficam divididos entre páginas.',
		},
	},

	pdfEyebrow: 'Do cofre para o dossiê',
	pdfHeading: 'Pronto a imprimir, seja qual for o tema',
	pdfLead:
		'Use a exportação para PDF do próprio Obsidian, na aplicação para computador. O Songfolio muda para um estilo de impressão claro e espera que todas as tablaturas estejam desenhadas.',
	pdfPoints: [
		'Qualquer tamanho de página, orientação e margem, escolhidos na janela de exportação.',
		'Padrões, linhas de acordes e tablaturas ASCII nunca se dividem; as tablaturas só quebram entre sistemas.',
		'“Título · página 2 de 3” no fundo das páginas seguintes.',
	],
	pdfAlt: 'A primeira página de Amazing Grace exportada para PDF em A4, no estilo de impressão claro',

	startHeading: 'Comece num minuto',
	startSteps: [
		'**Instalar.** Definições › Plugins da comunidade › Procurar, pesquise “Songfolio” e depois Instalar e Ativar.',
		'**Escrever.** Execute “New song”, ou ponha qualquer folha de acordes num bloco `songsheet`.',
		'**Tocar.** Transponha a partir do cabeçalho, ligue o deslocamento automático ou exporte um PDF.',
	],
	startDocs: 'Ler a documentação',
	starterLabel: 'Uma canção para começar',
	starter: [
		'%pattern Balada 8: d.d. dudu',
		'',
		'[Estrofe]',
		'%strum Balada',
		'C                      G',
		'Primeira linha da letra',
		'F                       G',
		'Segunda linha da letra',
		'Uma linha com acordes [Am]no [F]meio',
	],

	newEyebrow: 'Novidades da {version} · {date}',
	newAll: 'Todas as notas de versão',
};
