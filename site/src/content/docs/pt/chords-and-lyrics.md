---
title: Acordes e letra
description: 'Escreva os acordes numa linha própria sobre a letra, como em qualquer folha de acordes, ou dentro da letra com `[Am]`. O Songfolio mantém cada acorde sobre a sua sílaba.'
group: writing
order: 1
translatedFrom: 2026-12-17
---

## Linhas de acordes e linhas de letra

Uma linha é uma **linha de acordes** quando mais de metade das suas palavras são acordes ou marcas de ritmo (`|`, `/`, `%`, `N.C.`); qualquer outra linha é letra. Uma linha de acordes é desenhada sobre a linha de letra que está por baixo, cada acorde sobre a coluna em que foi escrito. Um carácter de tabulação conta como 4 colunas.

```songsheet
[Verse 1]
G             G7      C        G
Amazing grace! How sweet the sound
G                         D
That saved a wretch like me
```

Uma linha de acordes sem letra por baixo, como uma introdução, é desenhada sozinha:

```songsheet
[Intro]
| G  | C  G | D7 | G  |
```

## Quando a leitura falha

Termine uma linha com `%c` para a tornar uma linha de acordes, ou com `%t` para a tornar letra. A marca não é desenhada.

A letra abaixo é feita sobretudo de letras que também são nomes de acordes, por isso seria lida como acordes; na última linha, as vírgulas impedem que as palavras sejam lidas como acordes, por isso seria letra:

```songsheet
[Verse]
G             C        G
A B C D E F G, H I J K %t
Em, C, D %c
```

## Acordes na letra

`[Am]` dentro de uma linha de letra é um **acorde na letra**, desenhado por cima desse ponto da linha. O texto depois do acorde, dentro dos parênteses retos, fica com ele: `[F# softly]`.

```songsheet
[Chorus]
Swing [G]low, sweet [C]chari[G]ot
Comin' for to carry me [D]home
```

Uma linha como `[Am] words` continua a ser uma linha de letra com um acorde na letra; `[Verse]` sozinho numa linha começa uma [secção](../sections/).

## Símbolos de acordes

Os símbolos de acordes começam por uma fundamental em maiúscula, de `A` a `G`, com `#` ou `b`. As grafias pop e jazz e a cifra brasileira são lidas:

`Am7`, `D/F#`, `Cmaj7`, `C-7`, `CΔ`, `C°7`, `Cø`, `G7(b9)`, `C6/9`, `C7M`, `C7(4/9)`, `Bm7(5-)`

Palavras como `a`, `am` ou `Go` continuam a ser letra.

## Outras palavras numa linha de acordes

Outras palavras numa linha de acordes, como `x4` ou `(riff)`, ficam onde estão:

```songsheet
[Intro]
G  C  G  D  x2
```

Uma posição escrita depois de um acorde, como em `C[x32010]`, não é usada: indique a posição com [`%shape`](../chord-diagrams-and-shapes/).
