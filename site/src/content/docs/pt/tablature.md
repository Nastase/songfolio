---
title: Tablatura
description: 'Escreva tablatura com ritmo entre `%tab` e `%endtab`, em alphaTex. O alphaTab desenha-a numa pauta de tablatura para o instrumento e a afinação da canção.'
group: writing
order: 5
translatedFrom: 2026-12-17
---

```songsheet stack
[Solo]
%tab
:8 8.3{h} 10.3{v} 10.3 8.3 6.3 8.3 10.3 r
%endtab
```

## As notas em alphaTex

`%tab` … `%endtab` contém as notas de uma tablatura em [alphaTex](https://alphatab.net/docs/alphatex/introduction), que o [alphaTab](https://alphatab.net) desenha numa pauta de tablatura com ritmo. O Songfolio acrescenta a faixa, a pauta e a afinação a partir das [propriedades `instrument` e `tuning`](../song-properties/), por isso o bloco só tem notas:

```text
:8 0.5 2.4 2.3 | :4 3.6{ch "G"} 0.4
```

- `:8` e `:4` definem a duração das notas seguintes: uma colcheia, uma semínima.
- Cada nota é `casa.corda`, como `2.4`: casa 2 na corda 4. `r` é uma pausa.
- `|` fecha um compasso.
- Os efeitos vão entre chavetas depois da nota: `{h}` ligado (hammer-on ou pull-off), `{v}` vibrato, e outros na documentação do próprio alphaTex.

## Cordas

A corda 1 é a linha de cima da pauta, a corda mais aguda: o E agudo na guitarra, o A no ukulele. A quarta corda do ukulele, o G, é aguda, a menos que a afinação seja low G; consulte [instrumentos](../instruments/).

## Nomes de acordes sobre a tablatura

`{ch "Am"}` numa nota escreve o nome do acorde por cima dela. Uma canção sem linhas de acordes mostra estes acordes como [diagramas](../chord-diagrams-and-shapes/) no cabeçalho.

```songsheet stack focus=song title="Tablatura com acordes"
[Intro]
%tab
:8 0.5{ch "Am"} 2.4 2.3 1.2 0.5 2.4 2.3 1.2 | 3.6{ch "G"} 0.4 0.3 0.2 3.6 0.4 0.3 0.2
%endtab
```

## Indicações dentro de uma tablatura

Podem usar-se indicações de compasso como `\ts` (fórmula de compasso), `\tempo`, `\section` e repetições. As que valem para a partitura, a faixa ou a pauta inteiras (`\title`, `\track`, `\tuning`, `\capo`, `\transpose`…) não: é o Songfolio que as define, por isso essa linha fica de fora, com um [erro](../errors/).

## Desenhada quando aparece

Uma tablatura é desenhada quando entra no ecrã, por isso as canções longas abrem depressa. As tablaturas nunca são [transpostas](../transposing/).

Para transformar uma tablatura ASCII num bloco `%tab`, consulte [tablatura ASCII](../ascii-tab/#converter-em-tab).
