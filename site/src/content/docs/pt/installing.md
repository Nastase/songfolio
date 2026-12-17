---
title: Instalar
description: 'Instale o Songfolio a partir dos plugins da comunidade do Obsidian, ou à mão a partir de uma versão publicada. Funciona no computador e no telemóvel, sem ligação à rede.'
group: getting-started
order: 1
translatedFrom: 2026-12-17
---

## A partir dos plugins da comunidade

1. No Obsidian, abra **Definições → Plugins da comunidade**. Se os plugins da comunidade estiverem desligados, ative-os.
2. Selecione **Procurar**, pesquise "Songfolio" e selecione **Instalar**.
3. Depois de instalado, selecione **Ativar**.

O Songfolio precisa do Obsidian 1.10 ou posterior, no computador ou no telemóvel. Tudo funciona em telemóveis e tablets, exceto a exportação para PDF, que precisa da aplicação para computador.

## A partir de uma versão publicada

Para instalar uma versão à mão, por exemplo para experimentar uma versão antes de chegar aos plugins da comunidade:

1. Descarregue `main.js`, `manifest.json` e `styles.css` da [versão mais recente](https://github.com/Nastase/songfolio/releases/latest).
2. Copie-os para `<cofre>/.obsidian/plugins/songfolio/`, criando a pasta se ainda não existir.
3. Recarregue o Obsidian e ative o Songfolio em **Definições → Plugins da comunidade**.

A [página de instalação](../../install/) mostra as duas formas passo a passo.

## Privacidade

O Songfolio funciona sem ligação à rede e não faz pedidos à rede. A biblioteca de acordes e o tipo de letra musical estão dentro do plugin, e nada é enviado para lado nenhum.

Só altera o que lhe pedir: o bloco e as propriedades de uma canção (transpor, capotraste, uma posição que escolha, uma tablatura convertida), as notas que os seus comandos criam, os ficheiros ChordPro que exportar e o tipo de uma propriedade da canção que ainda não tenha nenhum.

- **Import song from clipboard** só lê a área de transferência quando o executa, e **Copy song as ChordPro** só escreve nela quando o executa.
- **Import ChordPro files** lê apenas os ficheiros que escolher.
- No Obsidian anterior à 1.13, a definição **Song template** lista os caminhos das suas notas enquanto escreve, para sugerir uma. Nada mais lê a lista de ficheiros do cofre.

## Limites

- Quatro instrumentos com trastes: guitarra (seis cordas), ukulele, ukulele barítono e cavaquinho. Um instrumento por canção.
- Os padrões de rasgueado só são verificados em compassos n/4; os outros são desenhados sem verificação.
- A exportação para PDF precisa da aplicação para computador.
- O realce no modo de código-fonte depende de uma funcionalidade não documentada do Obsidian (os modos do CodeMirror 5). Se uma versão futura do Obsidian a retirar, as canções aparecem como texto simples no modo de código-fonte, e nada mais muda.

## Sugestões e problemas

Perguntas e ideias são bem-vindas no [tópico do fórum](https://forum.obsidian.md/t/songfolio-guitar-songs-with-chords-strumming-patterns-and-tabs-from-one-code-block/122623). Para um erro, ou uma folha de acordes que não fica bem, comunique um [problema no GitHub](https://github.com/Nastase/songfolio/issues).

## Créditos

As tablaturas são desenhadas pelo [alphaTab](https://alphatab.net) (MPL-2.0) com o tipo de letra musical Bravura (SIL OFL 1.1). As posições de guitarra, ukulele e cavaquinho vêm do [chords-db da Tabsy](https://github.com/tabsy-gr/chords-db) (MIT); as do ukulele barítono são feitas a partir das do ukulele. O próprio Songfolio tem licença MIT; as licenças do código, dos dados e do tipo de letra incluídos estão em [`THIRD_PARTY_NOTICES.md`](https://github.com/Nastase/songfolio/blob/main/THIRD_PARTY_NOTICES.md).
