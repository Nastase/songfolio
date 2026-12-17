---
title: Padrões de rasgueado
description: 'Defina um padrão uma vez, normalmente no início do bloco, e dê-o às secções com `%strum`. Cada padrão é desenhado no cabeçalho da canção, verificado em relação ao compasso.'
group: writing
order: 3
translatedFrom: 2026-12-17
---

```songsheet focus=strumming
%pattern Ballad 8: d.d. dudu

[Verse]
%strum Ballad
C                  G
Primeira linha da letra
```

## Definir um padrão

`%pattern <name> <grid>: <slots>` define um padrão. A grelha é `8` ou `16`, a figura de cada divisão: colcheia ou semicolcheia. Os espaços entre as divisões são ignorados, por isso pode escrevê-las em grupos de 4.

| Divisão | Significado |
| --- | --- |
| `d` | Toque para baixo |
| `u` | Toque para cima |
| `x` | Toque abafado, no sentido da sua divisão: para baixo no tempo (e no `&` da grelha de 16), para cima entre tempos |
| `.` ou `-` | Sem toque; a mão continua a mover-se |
| `D` `U` `X` | O mesmo toque, com acento |
| `\|` | Fim de compasso (opcional, verificado) |

Um padrão pode ser definido em qualquer ponto do bloco, normalmente no início. Os nomes dos padrões não distinguem maiúsculas de minúsculas e podem ter espaços, mas não `+`.

```songsheet focus=strumming
%pattern Push 16: D.du .udu x.du .udu
%pattern Two bars 8: d.du .udu | d.d. d.d.
```

## Verificado em relação ao compasso

Um padrão preenche compassos inteiros: 2 divisões por tempo na grelha de 8 e 4 na grelha de 16, por isso um compasso de 4/4 tem 8 ou 16 divisões. Qualquer compasso n/4 da [propriedade `time`](../song-properties/) é verificado, e 4/4 quando está vazia.

```songsheet focus=strumming time=3/4
%pattern Waltz 8: D.du du
```

Com outros compassos, como 6/8, o padrão é desenhado sem verificação, com um aviso no bloco.

> [!WARNING]
> Um padrão com o número errado de divisões aparece na lista no topo do bloco, com a sua linha. O resto da canção continua a ser desenhado.

```songsheet focus=strumming
%pattern Short 8: d.du .ud
```

## Dar um padrão a uma secção

- `%strum <name>` na linha a seguir a um cabeçalho de secção dá à secção o seu padrão, indicado ao lado do título.
- Mais adiante numa secção, muda o padrão a partir dessa linha.
- Acrescente `+draw` para desenhar também o padrão na secção: `%strum Ballad +draw`.

```songsheet
%pattern Ballad 8: d.d. dudu
%pattern Push 8: d.du .udu

[Verse]
%strum Ballad
C                  G
Primeira linha da letra
%strum Push +draw
F                            G
Segunda linha
```
