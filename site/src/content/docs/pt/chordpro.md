---
title: ChordPro
description: 'O ChordPro é o formato de texto simples que a maioria das aplicações de acordes lê e escreve. O Songfolio importa-o como um bloco `songsheet` comum, e exporta uma canção de volta para ele.'
group: library
order: 3
translatedFrom: 2026-12-17
---

As aplicações e ferramentas que o usam incluem o OnSong, o SongbookPro, o programa ChordPro e muitos sites de canções. O Songfolio usa-o para trocar canções: uma canção importada passa a ter os acordes sobre a letra, e o bloco continua a ser a única fonte da canção.

## Importar ChordPro

- **Import song from clipboard** reconhece o ChordPro pelas linhas de diretivas `{…}` e pelos acordes na letra, como `Swing [G]low`, e a janela indica "Read as ChordPro".
- **Import ChordPro files** abre o seletor de ficheiros para ficheiros `.cho`, `.chordpro`, `.chopro`, `.crd` e `.pro`; é possível escolher vários de uma vez. No Android, o seletor desativa os ficheiros de tipos desconhecidos, por isso aí pode escolher-se qualquer ficheiro. Os ficheiros que não estão em UTF-8 são lidos como Windows-1252.
- Um texto colado ou um ficheiro com várias canções (`{new_song}`) dá uma nota por canção, com o nome "Artista - Título". Cada canção é uma linha da janela, com o seu próprio instrumento.
- Antes de importar, a janela lista o que fica de fora, por exemplo "Left out: 2 font, size or colour directives, 1 image".

Este ChordPro:

```text
{title: Swing Low, Sweet Chariot}
{artist: Traditional}
{key: G}
{start_of_chorus}
Swing [G]low, sweet [C]chari[G]ot,
Comin' for to carry me [D]home
{end_of_chorus}
{comment: Verse 1}
I [G]looked over Jordan and [C]what did I [G]see
{chorus}
```

dá uma nota com as propriedades `title`, `artist` e `key`, e este bloco:

```songsheet title="Swing Low, Sweet Chariot" artist=Traditional key=G
[Chorus]
      G          C    G
Swing low, sweet chariot,
                       D
Comin' for to carry me home

[Verse 1]
  G                      C          G
I looked over Jordan and what did I see

[Chorus] (repeat)
```

### O instrumento

O instrumento é o que a canção indica: `{meta: instrument ukulele}`, uma afinação em `{meta: tuning …}` que só um instrumento tem, seletores de instrumento como `{define-ukulele: …}`, ou o número de cordas das linhas `{define}`. Caso contrário, é o instrumento por omissão, que pode ser mudado na janela.

### O que passa a quê

| ChordPro | Songfolio |
| --- | --- |
| `title` (`t`), `artist`, `key`, `capo`, `tempo`, `time`, `duration` | As propriedades com o mesmo nome. `subtitle` (`st`) é o artista quando não há `artist`. |
| `{meta: instrument …}`, `{meta: tuning …}`, `{meta: difficulty …}` | `instrument`, `tuning`, `difficulty` |
| `{tag: …}` | `tags` |
| Outros metadados, como `composer`, `album`, `year`, ou outro `{meta: name …}` | Uma propriedade da nota com o mesmo nome; uma lista quando se repete. |
| Acordes na letra, `Swing [G]low` | Acordes sobre a letra. Onde dois acordes ficariam colados, a letra ganha espaços, para que cada acorde fique sobre a sua sílaba. |
| Anotações, `[*Rit.]` | Palavras na linha de acordes |
| `{start_of_verse}`, `_chorus`, `_bridge` e outros `{start_of_…}` | `[Verse]`, `[Chorus]`, `[Bridge]`, ou o rótulo: `{start_of_verse: Verse 2}` dá `[Verse 2]`. |
| `{comment: Intro}` que dá nome a uma secção | `[Intro]`; outro comentário passa a uma linha de letra entre parênteses. |
| `{chorus}` | `[Chorus] (repeat)` |
| `{define: …}`, `{chord: …}` | `%shape`, quando a posição serve ao instrumento |
| `{start_of_tab}` | Uma caixa `%ascii`, tal como está escrita |
| `{start_of_grid}` | Uma linha de acordes terminada em `%c` |
| `{transpose: n}` | Aplicado aos acordes e ao tom |
| Linhas de comentário `#`, diretivas para outro instrumento | Ficam de fora |

Ficam de fora, e são listadas na janela: diretivas de tipo de letra, tamanho e cor, a paginação (`{columns}`, `{new_page}`), imagens, os blocos `abc`, `ly` e `svg`, diretivas para outro instrumento, um segundo `key`, `time` ou `tempo` (uma mudança a meio da canção), e posições que não servem ao instrumento.

## Exportar ChordPro

- **Copy song as ChordPro** põe a canção na área de transferência, para colar noutra aplicação.
- **Export song as ChordPro file** escreve "Artista - Título.cho" ao lado da nota, ou na **ChordPro export folder** das [definições](../settings/); exportar outra vez substitui o ficheiro. O Obsidian só lista ficheiros `.cho` com **Detetar todas as extensões de ficheiros** ativo (**Definições → Ficheiros e ligações**), por isso o aviso indica o caminho do ficheiro.

Os dois comandos exportam a canção onde está o cursor em pré-visualização ao vivo ou no modo de código-fonte; caso contrário, todas as canções da nota, separadas por `{new_song}`. Cada canção leva as propriedades da nota.

| Songfolio | ChordPro |
| --- | --- |
| `title`, `artist`, `key`, `capo`, `tempo`, `time`, `duration` | As diretivas com o mesmo nome |
| `instrument`, `tuning`, `difficulty` | `{meta: instrument guitar}` e assim por diante |
| `[Verse]`, `[Chorus]`, `[Bridge]`, também em português (`[Refrão]`, `[Ponte]`) | `{start_of_verse: Verse}` … `{end_of_verse}`, e os ambientes de refrão e ponte |
| Outras secções, como `[Intro]` ou `[Solo] (fast)` | `{comment: Intro}`, com a observação da secção |
| Um `[Chorus] (repeat)` vazio | `{chorus: Chorus}` |
| Uma secção só com uma tablatura | `{start_of_tab: Solo}` |
| Acordes sobre a letra | Acordes na letra, na coluna do acorde |
| Uma linha de acordes sozinha | `[C]   [G]`; as outras palavras, como `x4`, passam a anotações, `[*x4]`. |
| `%shape C x32010` | `{define: C base-fret 1 frets x 3 2 0 1 0}`; noutros instrumentos `{define-ukulele: …}` e assim por diante, para que uma aplicação configurada para guitarra os ignore. |
| `%ascii` | `{start_of_tab}` … `{end_of_tab}` |
| `%tab` | Tablatura ASCII em `{start_of_tab}`: uma coluna por tempo, com barras de compasso e nomes de acordes. O ritmo perde-se. |
| `%pattern`, `%strum` | `{x_songfolio_pattern: …}`, `{x_songfolio_strum: …}` |

### Uma ida e volta mantém a canção

As diretivas que começam por `x_` são só para o Songfolio, e os outros programas ignoram-nas. O Songfolio escreve-as para que importar uma exportação devolva a mesma canção, com os padrões rítmicos e as observações das secções. A única perda é o ritmo dos blocos `%tab`, que voltam como caixas `%ascii`.
