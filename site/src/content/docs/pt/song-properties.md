---
title: Propriedades da canção
description: 'O cabeçalho da canção é feito a partir das propriedades da nota. Nenhuma é obrigatória; o título é, por omissão, o nome da nota.'
group: reference
order: 1
translatedFrom: 2026-12-21
---

```songsheet focus=song title="Scarborough Fair" artist=Traditional key=Am capo=2 tempo=100 time=3/4 duration=2:50 difficulty=intermediate
%pattern Waltz 8: D.du du

[Verse 1]
%strum Waltz
Am            G       Am
Are you going to Scarborough Fair?
```

## Todas as propriedades

| Propriedade | Exemplo | No cabeçalho | Notas |
| --- | --- | --- | --- |
| `title` | Scarborough Fair | Sim | O nome da nota, quando vazia |
| `artist` | Traditional | Sim | |
| `instrument` | ukulele | Sim | Consulte [instrumentos](../instruments/); o **Default instrument** das [definições](../settings/), quando vazia |
| `key` | Am | Sim | O tom das posições dos acordes; o cabeçalho acrescenta o tom em que soa, a partir de `capo` e `tuning` |
| `capo` | 2 | Sim | 0 ou vazia para sem capotraste |
| `tuning` | `E A D G B E` | Sim | Uma nota por corda, pela ordem das cordas do instrumento, também `EADGBE`, ou um nome: consulte [instrumentos](../instruments/). A afinação padrão do instrumento, quando vazia. As tablaturas também a usam |
| `tempo` | 100 | Sim | Em bpm, a contar os tempos do compasso; para o [metrónomo](../playing-a-song/#metrónomo) e a contagem inicial |
| `duration` | `3:45` | Sim | Para o [deslocamento automático](../playing-a-song/) |
| `time` | 3/4 | | Compasso dos [padrões rítmicos](../strumming-patterns/), das tablaturas e do metrónomo; 4/4 quando vazia |
| `difficulty` | intermediate | Sim | |
| `status` | learning | | `to_start`, `learning`, `polishing` ou `learned`, para a [biblioteca de canções](../song-library/) |
| `started`, `learned` | 2026-11-10 | | Datas, para a biblioteca de canções |
| `source` | uma ligação | | |
| `tags` | genre/folk | | |

## Numa nota

As propriedades ficam no topo da nota, como em qualquer nota do Obsidian. O **New song** preenche-as todas:

````markdown
---
title: Scarborough Fair
artist: Traditional
instrument: guitar
key: Am
capo: 2
tuning: E A D G B E
tempo: 100
duration: 2:50
time: 3/4
difficulty: intermediate
status: learning
started: 2026-11-10
learned:
source:
tags:
  - genre/folk
---

```songsheet
…
```
````

As propriedades nunca são impressas, mas o cabeçalho mostra as que usa. Consulte [imprimir uma canção](../printing-a-song/).

## Tipos de propriedade

As bases ordenam e filtram pelo tipo de cada propriedade. O Songfolio dá às propriedades da canção os seus tipos da primeira vez que cria uma canção ou a base, se ainda não tiverem tipo: `capo` e `tempo` são números, `started` e `learned` datas, `tags` etiquetas, e as restantes texto (`duration` também: escreva-a como `3:45`).

Se uma propriedade já tinha outro tipo, mude-o na vista de propriedades: clique no ícone da propriedade e escolha o tipo.
