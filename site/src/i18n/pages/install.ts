/**
 * Install's copy. English is the source; the Portuguese object has the same shape (a missing string
 * fails `astro check`). Strings may hold inline Markdown (`code`, **bold**), drawn by `inline()`.
 * `{version}`, `{date}` and `{obsidian}` are filled in by the page.
 */
export const en = {
	title: 'Install',
	headTitle: 'Install Songfolio',
	description:
		'Install Songfolio, the community plugin for Obsidian, from Community plugins or from a release’s three files. Needs Obsidian {obsidian} or later; works on desktop, phone and tablet.',
	badge: 'Latest version {version} · {date}',
	badgeNoDate: 'Latest version {version}',
	heading: 'Install Songfolio',
	lead: 'Songfolio is a free community plugin for Obsidian. Install it from inside Obsidian in a minute, or copy a release’s three files by hand.',
	facts: ['Obsidian {obsidian} or later', 'Desktop, phone and tablet', 'Works offline'],
	waysLabel: 'Ways to install',

	community: {
		heading: 'From Community plugins',
		badge: 'Recommended',
		text: 'Obsidian installs the plugin, and updates come through the same screen.',
		steps: [
			'In Obsidian, open **Settings › Community plugins**. If community plugins are off, turn them on.',
			'Select **Browse** and search for “Songfolio”.',
			'Select **Install**, then **Enable**.',
		],
		button: 'Open in Obsidian',
		note: 'The button opens Songfolio’s page in Obsidian’s plugin browser, if Obsidian is installed on this device.',
	},

	manual: {
		heading: 'From a release, by hand',
		text: 'For a vault without internet access, or to try a release before it reaches the plugin browser.',
		/** The first step is followed by the three file names. */
		steps: [
			'Download three files from the latest release on GitHub:',
			'Put them in a new folder in your vault: `.obsidian/plugins/songfolio/`. The `.obsidian` folder is hidden in most file managers.',
			'Reload Obsidian, then enable Songfolio in **Settings › Community plugins**.',
		],
		button: 'Latest release on GitHub',
	},

	first: {
		heading: 'Then write your first song',
		lead: 'Run **New song** from the command palette, or put any chord sheet in a `songsheet` code block.',
		docs: 'Your first song',
		playground: 'Try the playground',
		codeLabel: 'In any note',
		/** A starter block: its lyric lines are placeholders, so they are translated. */
		starter: ['[Verse]', 'C                  G', 'First lyric line here', 'F                            G', 'Second lyric line'],
	},

	notes: {
		heading: 'Good to know',
		pdf: {
			title: 'PDF needs the desktop app',
			text: 'Everything else works on phones and tablets. Print from Obsidian’s Export to PDF on Windows, macOS or Linux.',
		},
		privacy: {
			title: 'Nothing leaves your vault',
			text: 'Songfolio makes no network requests and changes only what you ask it to.',
		},
		updating: {
			title: 'Updating',
			text: 'In **Settings › Community plugins**, select **Check for updates**. Release notes list what changed.',
			link: 'Release notes',
		},
	},
};

export type InstallCopy = typeof en;

export const pt: InstallCopy = {
	title: 'Instalar',
	headTitle: 'Instalar o Songfolio',
	description:
		'Instale o Songfolio, o plugin da comunidade para o Obsidian, a partir dos plugins da comunidade ou dos três ficheiros de uma versão. Requer o Obsidian {obsidian} ou posterior; funciona no computador, no telemóvel e no tablet.',
	badge: 'Versão mais recente {version} · {date}',
	badgeNoDate: 'Versão mais recente {version}',
	heading: 'Instalar o Songfolio',
	lead: 'O Songfolio é um plugin da comunidade gratuito para o Obsidian. Instale-o a partir do próprio Obsidian num minuto, ou copie à mão os três ficheiros de uma versão.',
	facts: ['Obsidian {obsidian} ou posterior', 'Computador, telemóvel e tablet', 'Funciona offline'],
	waysLabel: 'Formas de instalar',

	community: {
		heading: 'A partir dos plugins da comunidade',
		badge: 'Recomendado',
		text: 'O Obsidian instala o plugin, e as atualizações chegam pelo mesmo ecrã.',
		steps: [
			'No Obsidian, abra **Definições › Plugins da comunidade**. Se os plugins da comunidade estiverem desligados, ative-os.',
			'Selecione **Procurar** e pesquise “Songfolio”.',
			'Selecione **Instalar** e depois **Ativar**.',
		],
		button: 'Abrir no Obsidian',
		note: 'O botão abre a página do Songfolio no explorador de plugins do Obsidian, se o Obsidian estiver instalado neste dispositivo.',
	},

	manual: {
		heading: 'A partir de uma versão, à mão',
		text: 'Para um cofre sem acesso à internet, ou para experimentar uma versão antes de chegar ao explorador de plugins.',
		steps: [
			'Descarregue três ficheiros da versão mais recente no GitHub:',
			'Ponha-os numa pasta nova dentro do cofre: `.obsidian/plugins/songfolio/`. A pasta `.obsidian` está oculta na maioria dos gestores de ficheiros.',
			'Recarregue o Obsidian e ative o Songfolio em **Definições › Plugins da comunidade**.',
		],
		button: 'Versão mais recente no GitHub',
	},

	first: {
		heading: 'Depois, escreva a primeira canção',
		lead: 'Execute **New song** na paleta de comandos, ou ponha qualquer folha de acordes num bloco de código `songsheet`.',
		docs: 'A sua primeira canção',
		playground: 'Experimentar o playground',
		codeLabel: 'Em qualquer nota',
		starter: [
			'[Estrofe]',
			'C                      G',
			'Primeira linha da letra',
			'F                       G',
			'Segunda linha da letra',
		],
	},

	notes: {
		heading: 'A ter em conta',
		pdf: {
			title: 'O PDF precisa da aplicação para computador',
			text: 'Tudo o resto funciona em telemóveis e tablets. Imprima com a exportação para PDF do Obsidian, no Windows, macOS ou Linux.',
		},
		privacy: {
			title: 'Nada sai do cofre',
			text: 'O Songfolio não faz pedidos à rede e só altera o que lhe for pedido.',
		},
		updating: {
			title: 'Atualizar',
			text: 'Em **Definições › Plugins da comunidade**, selecione **Verificar atualizações**. As notas de versão dizem o que mudou.',
			link: 'Notas de versão',
		},
	},
};
