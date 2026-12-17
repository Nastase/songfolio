/**
 * The Features page's copy. English is the source; the Portuguese object has the same shape (a
 * missing string fails `astro check`). Strings may hold inline Markdown (`code`, **bold**).
 * Directives, property names, chord names and the plugin's command names stay in English: they
 * are what the plugin shows.
 */
export const en = {
	title: 'Features',
	description:
		'Everything Songfolio draws from one songsheet block: chords over lyrics, chord diagrams, strumming patterns, tablature, four instruments, transpose, autoscroll, PDF, a song library and ChordPro.',
	heading: 'Everything Songfolio draws from one block',
	lead: "A song is one `songsheet` code block: chord lines over lyric lines, and a line starting with `%` for anything more. The examples below run the plugin's own code in your browser.",
	jumpLabel: 'On this page',
	youWrite: 'You write',
	live: 'Live example',
	docs: 'Read the docs',

	words: {
		jump: 'Chords and lyrics',
		heading: 'Chords over lyrics',
		lead: 'Paste the chord sheet you already have. Each chord stays over the word it was written over, on screen and on paper.',
		points: [
			'A line is read as chords when most of its words are chords; `%c` and `%t` at the end of a line settle it when the guess is wrong.',
			'Inline chords such as `[Am]` are drawn above their place in the line.',
			'Pop, jazz and Brazilian cifra spellings: `D/F#`, `Cmaj7`, `C7M`, `Bm7(5-)`.',
			'Sections with `[Verse]`, `[Chorus]` and a note beside the title: `[Intro] (fingerpicked)`.',
		],
		demo: 'Example: a verse with chords over lyrics',
	},
	diagrams: {
		jump: 'Chord diagrams',
		heading: 'Chord diagrams',
		lead: 'The song header shows a diagram for every chord in the song, from a built-in library for its instrument.',
		points: [
			'A chord the library does not know gets a placeholder until you give it a shape.',
			'`%shape` lines can be written by hand too, one fret per string: `x32010` or `8 10 10 9 8 8`.',
			'The chosen fingering is used on screen and in the PDF.',
		],
		demo: 'Example: the chord diagrams of a song',
		caption:
			'Click a diagram to see other fingerings. In Obsidian, Songfolio writes the one you choose at the top of the block: `%shape F 1 3 3 2 1 1`',
	},
	strumming: {
		jump: 'Strumming',
		heading: 'Strumming patterns',
		lead: 'Write a pattern as a line of strokes. Songfolio draws it as arrows, with accents and muted strokes, and checks it fits the bar.',
		points: [
			'`d` and `u` for down and up, `x` for a muted stroke, `.` for no stroke, capitals for accents.',
			'8th or 16th note grids, checked against the `time` property in any n/4 time.',
			"`%strum Waltz` names a section's pattern beside its title; add `+draw` to draw it there too.",
		],
		demo: 'Example: a waltz strumming pattern',
	},
	tab: {
		jump: 'Tablature',
		heading: 'Tablature',
		lead: 'Two kinds of tab, both inside the song: tab with rhythm, and plain ASCII tab as you find it online.',
		points: [
			"`%tab` holds the beats in alphaTex; Songfolio adds the staff and tuning from the song's instrument.",
			'`%ascii` keeps tab as typed, in a box that never wraps and scrolls sideways on a phone.',
			'`Convert ASCII tab to %tab` turns one into the other, keeping frets, bends and chord names.',
		],
		demoTab: 'Example: a tab drawn by alphaTab',
		demoAscii: 'Example: an ASCII tab',
		tabNote: 'Drawn by alphaTab, loaded only on pages with a tab.',
	},
	instruments: {
		jump: 'Instruments',
		heading: 'Four instruments, one syntax',
		lead: "Set the instrument in the note's properties. Lyrics, strumming, transpose, autoscroll and PDF work the same for every one.",
		points: [
			'Each instrument has its own chord library, tunings and tab staff.',
			'A tuning that moves every string keeps the shapes and shows the sounding key, as a capo does.',
		],
		columns: ['Instrument', 'Property', 'Strings', 'Standard tuning', 'Other tunings'],
		rows: [
			{ name: 'Guitar', other: 'Drop D, Eb, open D and G, and more' },
			{ name: 'Ukulele', other: 'High or low G, D tuning' },
			{ name: 'Baritone ukulele', other: 'Standard' },
			{ name: 'Cavaquinho', other: 'Samba, Portuguese (C G A D)' },
		],
	},
	transpose: {
		jump: 'Transpose',
		heading: 'Transpose and capo',
		lead: 'Change key from the song header or a command. Every chord moves, the key moves with it, and the chords keep their columns.',
		points: [
			'Chords are spelled like the new key: sharps in sharp keys, flats in flat keys.',
			'“Raise capo, keep the sound” and “Lower capo, keep the sound” move the capo and the chords the other way.',
			'A `%shape` follows its chord; tab is never transposed.',
		],
		before: 'Before',
		after: 'After',
		keyChange: 'Key **{from}** → **{to}**',
		taps: 'Two taps on +',
		demoBefore: 'Example: a line in G',
		demoAfter: 'Example: the same line transposed to A',
	},
	autoscroll: {
		jump: 'Autoscroll',
		heading: 'Autoscroll',
		lead: 'Press play and the song scrolls by itself, so both hands stay on the instrument.',
		points: [
			'With a `duration` such as `3:45`, the song reaches its end in that time; otherwise it moves at the speed set in the settings.',
			'It starts at the first section, past the header. Scrolling yourself stops it.',
			'The screen stays on while it scrolls, and the buttons stay in reach at the top.',
		],
		demo: 'Example: Scarborough Fair in a scrolling window',
		caption: 'Press play at the top right of the song. This one has a `duration` of `1:00`.',
	},
	pdf: {
		jump: 'PDF',
		heading: 'PDF for your binder',
		lead: "Use Obsidian's own Export to PDF in the desktop app. Songfolio prints in a light style whatever your theme, and waits for every tab to be drawn.",
		points: [
			'Any page size, orientation and margin from the export dialog.',
			'Patterns, chord lines and ASCII tabs never split; tabs break only between rows.',
			'“Title · page 2 of 3” at the bottom of later pages.',
		],
		alt: 'The first page of Amazing Grace exported to PDF on A4, in the light print style',
	},
	library: {
		jump: 'Song library',
		heading: 'A song library',
		lead: 'Keep every song as a note, and see them all in a base sorted by what you are learning.',
		points: [
			'**New song**: asks for the title, artist and instrument, and fills in every song property.',
			'**Create starter songs base**: views for learning now, to start, by artist, by instrument and learned.',
			'**Import song from clipboard**: reads a song copied from Ultimate Guitar or Cifra Club, or ChordPro.',
		],
		codeLabel: 'What “New song” writes',
		caption: 'The properties of a new guitar song, with the default settings. The base sorts and filters on them.',
	},
	chordpro: {
		jump: 'ChordPro',
		heading: 'ChordPro in and out',
		lead: 'Bring songs in from ChordPro apps and files, and send them back out to apps such as SongbookPro or OnSong.',
		points: [
			'`Import ChordPro files` makes one note per song; the dialog lists anything left out.',
			'`Copy song as ChordPro` and `Export song as ChordPro file` write it back, strumming included.',
			'An import of an export gives back the same song; only the rhythm of a tab is lost.',
		],
		from: 'ChordPro',
		to: 'Songfolio',
	},
	more: {
		heading: 'And the small things',
		items: [
			{
				title: 'Errors you can see',
				text: 'Mistakes are listed at the top of the block with their line, and the rest of the song is still drawn.',
			},
			{ title: 'Autocomplete', text: "Type `%` for the directives, and get the song's patterns and chords as you write." },
			{ title: 'Offline and private', text: 'No network requests. The chord library and the music font are inside the plugin.' },
			{ title: 'Desktop and mobile', text: 'Everything works on phones and tablets too, apart from PDF export.' },
		],
	},
	cta: {
		heading: 'Try it before you install',
		lead: 'Edit a song in the playground and see it drawn, right in your browser.',
		playground: 'Open the playground',
		install: 'Install',
	},
};

export type FeaturesCopy = typeof en;

export const pt: FeaturesCopy = {
	title: 'Funcionalidades',
	description:
		'Tudo o que o Songfolio desenha a partir de um bloco songsheet: acordes sobre a letra, diagramas de acordes, padrões de rasgueado, tablatura, quatro instrumentos, transposição, deslocamento automático, PDF, uma biblioteca de canções e ChordPro.',
	heading: 'Tudo o que o Songfolio desenha a partir de um bloco',
	lead: 'Uma canção é um bloco de código `songsheet`: linhas de acordes sobre linhas de letra, e uma linha começada por `%` para tudo o resto. Os exemplos abaixo correm o próprio código do plugin no navegador.',
	jumpLabel: 'Nesta página',
	youWrite: 'O que escreve',
	live: 'Exemplo ao vivo',
	docs: 'Ler a documentação',

	words: {
		jump: 'Acordes e letra',
		heading: 'Acordes sobre a letra',
		lead: 'Cole a folha de acordes que já tem. Cada acorde fica sobre a palavra onde foi escrito, no ecrã e no papel.',
		points: [
			'Uma linha é lida como acordes quando a maioria das suas palavras são acordes; `%c` e `%t` no fim da linha resolvem os casos em que a leitura falha.',
			'Acordes no meio do texto, como `[Am]`, são desenhados por cima do seu lugar na linha.',
			'Grafias pop, jazz e de cifra brasileira: `D/F#`, `Cmaj7`, `C7M`, `Bm7(5-)`.',
			'Secções com `[Verse]`, `[Chorus]` e uma nota ao lado do título: `[Intro] (dedilhado)`.',
		],
		demo: 'Exemplo: uma estrofe com acordes sobre a letra',
	},
	diagrams: {
		jump: 'Diagramas de acordes',
		heading: 'Diagramas de acordes',
		lead: 'O cabeçalho da canção mostra um diagrama para cada acorde, a partir de uma biblioteca incluída para o seu instrumento.',
		points: [
			'Um acorde que a biblioteca não conhece fica com um marcador até lhe dar uma posição.',
			'As linhas `%shape` também se escrevem à mão, uma casa por corda: `x32010` ou `8 10 10 9 8 8`.',
			'A posição escolhida é usada no ecrã e no PDF.',
		],
		demo: 'Exemplo: os diagramas de acordes de uma canção',
		caption:
			'Clique num diagrama para ver outras posições. No Obsidian, o Songfolio escreve a que escolher no início do bloco: `%shape F 1 3 3 2 1 1`',
	},
	strumming: {
		jump: 'Rasgueado',
		heading: 'Padrões de rasgueado',
		lead: 'Escreva um padrão como uma linha de toques. O Songfolio desenha-o com setas, acentos e toques abafados, e verifica se cabe no compasso.',
		points: [
			'`d` e `u` para baixo e para cima, `x` para um toque abafado, `.` para nenhum toque, maiúsculas para acentos.',
			'Grelhas de colcheias ou semicolcheias, verificadas contra a propriedade `time` em qualquer compasso n/4.',
			'`%strum Waltz` indica o padrão de uma secção ao lado do título; acrescente `+draw` para o desenhar também aí.',
		],
		demo: 'Exemplo: um padrão de rasgueado em valsa',
	},
	tab: {
		jump: 'Tablatura',
		heading: 'Tablatura',
		lead: 'Dois tipos de tablatura, ambos dentro da canção: tablatura com ritmo e tablatura ASCII simples, tal como se encontra na internet.',
		points: [
			'`%tab` guarda os tempos em alphaTex; o Songfolio acrescenta a pauta e a afinação a partir do instrumento da canção.',
			'`%ascii` mantém a tablatura como foi escrita, numa caixa que nunca quebra a linha e desliza para o lado no telemóvel.',
			'`Convert ASCII tab to %tab` converte uma na outra, mantendo casas, bends e nomes de acordes.',
		],
		demoTab: 'Exemplo: uma tablatura desenhada pelo alphaTab',
		demoAscii: 'Exemplo: uma tablatura ASCII',
		tabNote: 'Desenhada pelo alphaTab, carregado apenas nas páginas com tablatura.',
	},
	instruments: {
		jump: 'Instrumentos',
		heading: 'Quatro instrumentos, uma só sintaxe',
		lead: 'Defina o instrumento nas propriedades da nota. Letra, rasgueado, transposição, deslocamento automático e PDF funcionam da mesma forma em todos.',
		points: [
			'Cada instrumento tem a sua biblioteca de acordes, afinações e pauta de tablatura.',
			'Uma afinação que muda todas as cordas mantém as posições e mostra o tom real, como faz o capotraste.',
		],
		columns: ['Instrumento', 'Propriedade', 'Cordas', 'Afinação padrão', 'Outras afinações'],
		rows: [
			{ name: 'Guitarra', other: 'Drop D, Eb, D e G abertas, e mais' },
			{ name: 'Ukulele', other: 'G agudo ou grave, afinação em D' },
			{ name: 'Ukulele barítono', other: 'Padrão' },
			{ name: 'Cavaquinho', other: 'Samba, portuguesa (C G A D)' },
		],
	},
	transpose: {
		jump: 'Transposição',
		heading: 'Transposição e capotraste',
		lead: 'Mude de tom a partir do cabeçalho da canção ou de um comando. Todos os acordes mudam, o tom muda com eles e os acordes mantêm as colunas.',
		points: [
			'Os acordes são escritos como no novo tom: sustenidos nos tons com sustenidos, bemóis nos tons com bemóis.',
			'“Raise capo, keep the sound” e “Lower capo, keep the sound” mudam o capotraste e os acordes no sentido contrário.',
			'Um `%shape` acompanha o seu acorde; a tablatura nunca é transposta.',
		],
		before: 'Antes',
		after: 'Depois',
		keyChange: 'Tom **{from}** → **{to}**',
		taps: 'Dois toques em +',
		demoBefore: 'Exemplo: uma linha em G',
		demoAfter: 'Exemplo: a mesma linha transposta para A',
	},
	autoscroll: {
		jump: 'Deslocamento automático',
		heading: 'Deslocamento automático',
		lead: 'Carregue em reproduzir e a canção avança sozinha, para que as duas mãos fiquem no instrumento.',
		points: [
			'Com uma `duration` como `3:45`, a canção chega ao fim nesse tempo; sem ela, avança à velocidade definida nas definições.',
			'Começa na primeira secção, depois do cabeçalho. Deslocar a página à mão para-o.',
			'O ecrã mantém-se ligado enquanto a canção avança, e os botões ficam à mão no topo.',
		],
		demo: 'Exemplo: Scarborough Fair numa janela que se desloca',
		caption: 'Carregue em reproduzir, no canto superior direito da canção. Esta tem uma `duration` de `1:00`.',
	},
	pdf: {
		jump: 'PDF',
		heading: 'PDF para o dossiê',
		lead: 'Use a exportação para PDF do próprio Obsidian, na aplicação para computador. O Songfolio imprime num estilo claro, seja qual for o tema, e espera que todas as tablaturas estejam desenhadas.',
		points: [
			'Qualquer tamanho de página, orientação e margem, escolhidos na janela de exportação.',
			'Padrões, linhas de acordes e tablaturas ASCII nunca se dividem; as tablaturas só quebram entre sistemas.',
			'“Título · página 2 de 3” no fundo das páginas seguintes.',
		],
		alt: 'A primeira página de Amazing Grace exportada para PDF em A4, no estilo de impressão claro',
	},
	library: {
		jump: 'Biblioteca',
		heading: 'Uma biblioteca de canções',
		lead: 'Guarde cada canção como uma nota e veja-as todas numa base ordenada pelo que está a aprender.',
		points: [
			'**New song**: pede o título, o artista e o instrumento, e preenche todas as propriedades da canção.',
			'**Create starter songs base**: vistas para o que está a aprender, o que vai começar, por artista, por instrumento e o que já aprendeu.',
			'**Import song from clipboard**: lê uma canção copiada do Ultimate Guitar ou do Cifra Club, ou em ChordPro.',
		],
		codeLabel: 'O que “New song” escreve',
		caption:
			'As propriedades de uma nova canção para guitarra, com as definições de origem. A base ordena e filtra por elas.',
	},
	chordpro: {
		jump: 'ChordPro',
		heading: 'ChordPro, de e para',
		lead: 'Traga canções de aplicações e ficheiros ChordPro e envie-as de volta para aplicações como SongbookPro ou OnSong.',
		points: [
			'`Import ChordPro files` cria uma nota por canção; a janela indica tudo o que fica de fora.',
			'`Copy song as ChordPro` e `Export song as ChordPro file` voltam a escrevê-la, com o rasgueado incluído.',
			'Importar uma exportação devolve a mesma canção; só se perde o ritmo de uma tablatura.',
		],
		from: 'ChordPro',
		to: 'Songfolio',
	},
	more: {
		heading: 'E os pequenos pormenores',
		items: [
			{
				title: 'Erros à vista',
				text: 'Os erros aparecem no topo do bloco com a respetiva linha, e o resto da canção é desenhado na mesma.',
			},
			{
				title: 'Preenchimento automático',
				text: 'Escreva `%` para ver as diretivas, e receba os padrões e acordes da canção enquanto escreve.',
			},
			{
				title: 'Offline e privado',
				text: 'Sem pedidos à rede. A biblioteca de acordes e a fonte musical vêm dentro do plugin.',
			},
			{
				title: 'Computador e telemóvel',
				text: 'Tudo funciona também em telemóveis e tablets, exceto a exportação para PDF.',
			},
		],
	},
	cta: {
		heading: 'Experimente antes de instalar',
		lead: 'Edite uma canção no playground e veja-a desenhada, no próprio navegador.',
		playground: 'Abrir o playground',
		install: 'Instalar',
	},
};
