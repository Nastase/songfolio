---
title: Secções
description: 'Divida uma canção em estrofes, refrões e o resto com `[Nome]` numa linha própria. Uma secção pode ter uma observação e um padrão de rasgueado.'
group: writing
order: 2
translatedFrom: 2026-12-17
---

## Começar uma secção

`[Nome]` sozinho numa linha começa uma secção: `[Verse 1]`, `[Chorus]`, `[Bridge]`. O nome é desenhado como título da secção. O texto a seguir é uma observação mostrada ao lado do título: `[Intro] (fingerpicked)`.

```songsheet
[Intro] (fingerpicked)
G  C  G  D

[Verse 1]
G             G7      C        G
Amazing grace! How sweet the sound

[Chorus] (twice)
C                G
Was blind, but now I see
```

As linhas antes do primeiro cabeçalho de secção pertencem a uma secção sem título.

## O que não é uma secção

Um cabeçalho de secção é o nome entre parênteses retos sozinho, ou seguido apenas de uma observação. Qualquer outra coisa na linha faz dela uma linha de acordes ou de letra:

- `[Intro] C G D` continua a ser uma linha de acordes.
- `[Am] words` é uma linha de letra com um [acorde na letra](../chords-and-lyrics/#acordes-na-letra).

## Secções e rasgueado

`%strum <name>` na linha a seguir a um cabeçalho de secção dá à secção o seu padrão de rasgueado, indicado ao lado do título. Consulte [padrões de rasgueado](../strumming-patterns/#dar-um-padrão-a-uma-secção).

Quando uma canção é exportada para [ChordPro](../chordpro/), as estrofes, os refrões e as pontes tornam-se os ambientes próprios do ChordPro, em inglês ou em português (`[Refrão]`, `[Ponte]`); as outras secções tornam-se comentários.
