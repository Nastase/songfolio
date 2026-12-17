---
title: Diagramas de acordes e posições
description: 'O cabeçalho da canção mostra um diagrama para cada acorde da canção. Clique num para escolher outra posição, ou escreva a sua com `%shape`.'
group: writing
order: 4
translatedFrom: 2026-12-17
---

```songsheet focus=diagrams
[Verse]
C       G       Am      F
```

## Diagramas no cabeçalho

O cabeçalho mostra um diagrama para cada acorde das linhas de acordes e dos acordes na letra, nas posições padrão para o [instrumento](../instruments/) da canção, a partir de uma biblioteca incluída no plugin. Um acorde que a biblioteca não conhece fica com um diagrama em branco. Uma canção sem linhas de acordes mostra, em vez disso, os acordes indicados nas suas tablaturas.

## Escolher outra posição

Clique num diagrama para ver as outras posições desse acorde e escolha uma: o Songfolio escreve uma linha `%shape` no início do bloco, usada no ecrã e no PDF.

> [!NOTE]
> Neste site as posições abrem-se, mas escolher uma não pode alterar uma nota. No Obsidian, a linha `%shape` é escrita automaticamente.

## Escrever uma posição

`%shape <chord> <frets>` também pode ser escrito à mão, uma casa por corda:

- Na guitarra, as casas vão da corda E grave à corda E aguda, separadas por espaços (`x 3 2 0 1 0`, `8 10 10 9 8 8`) ou com um carácter por corda (`x32010`).
- `x` abafa uma corda, `0` deixa-a solta, e as casas vão até 24.
- Os outros instrumentos têm a sua própria ordem de cordas e a sua casa mais alta: consulte [instrumentos](../instruments/).
- O nome do acorde tem de ser exatamente igual ao acorde da canção: uma posição para `F` não é usada para `Fmaj7`.

```songsheet focus=diagrams
%shape F 1 3 3 2 1 1
%shape G 3x0003

[Verse]
C       G       Am      F
```

## Ao transpor

Uma `%shape` acompanha o seu acorde quando [transpõe](../transposing/): uma posição com pestana sobe ou desce no braço, e uma posição com cordas soltas volta à posição da biblioteca.
