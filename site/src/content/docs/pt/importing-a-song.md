---
title: Importar uma canção
description: 'Copie uma canção do Ultimate Guitar ou do Cifra Club, ou em ChordPro, e execute **Import song from clipboard**. O Songfolio cria uma nota com as propriedades e um bloco `songsheet`.'
group: library
order: 2
translatedFrom: 2026-12-17
---

## A partir da área de transferência

Copie a canção inteira do site, do título à última linha, e execute **Import song from clipboard**. O mesmo comando lê ChordPro: veja [ChordPro](../chordpro/).

A janela mostra o texto colado, o título, o artista e o instrumento que encontrou (corrija-os se estiverem errados) e o que leu: tom, capotraste, afinação, secções, tablaturas. Quando não é possível ler a área de transferência, como pode acontecer no Android, cole o texto na caixa.

## O que é lido

- O título, o artista, o tom, o capotraste, a afinação, o andamento e a dificuldade são lidos quando a página os mostra.
- O instrumento é o que o texto colado indica: uma página "Ukulele Chords" do Ultimate Guitar, uma afinação que só um instrumento tem (`G C E A`), ou o nome do instrumento por cima da canção. Caso contrário, é o instrumento por omissão. A afinação é lida para esse instrumento, por isso `Low G` passa a `G3 C4 E4 A4`.
- As secções ficam como estão escritas; um rótulo sozinho numa linha, como `Chorus:`, passa a secção.
- A tablatura ASCII colada vai para caixas `%ascii`, uma por sistema, com a linha de acordes ou o rótulo logo acima, para que os acordes fiquem sobre as suas colunas.

## Rever uma vez

De resto, a canção é copiada tal como está. Leia-a uma vez do princípio ao fim: uma linha de letra lida como acordes leva `%t` no fim, uma linha de acordes lida como letra leva `%c`. Veja [acordes e letra](../chords-and-lyrics/#quando-a-leitura-falha).

## Converter tablatura ASCII

**Convert ASCII tab to %tab** transforma a tablatura ASCII onde está o cursor (uma caixa `%ascii` ou linhas de tablatura) num bloco `%tab` logo abaixo, e mantém o original. A tablatura ASCII não tem ritmo, por isso cada nota começa como colcheia: preencha as durações e depois apague a caixa `%ascii`. As casas, os acordes, as barras de compasso, `h` `p` `/` `\` `b` `~` `x` e os nomes de acordes por cima da tablatura são mantidos. Veja [tablatura ASCII](../ascii-tab/) e [tablatura](../tablature/).
