---
title: Instrumentos
description: 'Cada canção é para um instrumento, guitarra, ukulele, ukulele barítono ou cavaquinho, indicado pela propriedade `instrument`. O instrumento define os diagramas de acordes, as posições e a pauta de tablatura.'
group: reference
order: 2
translatedFrom: 2026-12-17
---

## Os quatro instrumentos

Quando a propriedade `instrument` está vazia, usa-se o **Default instrument** das [definições](../settings/), que é a guitarra até o mudar, por isso as canções escritas antes do Songfolio 1.2 continuam a ser para guitarra. O instrumento define a biblioteca de acordes e os diagramas, o número de cordas de `%shape`, a `tuning` padrão e a pauta de `%tab`. A letra, o rasgueado, a transposição, o deslocamento automático e a exportação para PDF funcionam da mesma forma para todos os instrumentos.

| Instrumento | `instrument` | Cordas, como em `%shape` | Afinação padrão | Nomes de afinação | Casas |
| --- | --- | --- | --- | --- | --- |
| Guitarra | `guitar`, `violão` | 6, do E grave ao E agudo | E A D G B E | standard, drop D, half step down, Eb standard, whole step down, D standard, open D, open G | 24 |
| Ukulele (soprano, concerto, tenor) | `ukulele`, `uke` | 4, do G ao A | G C E A, G agudo | standard, high G, low G (`G3 C4 E4 A4`), D tuning (A D F# B) | 19 |
| Ukulele barítono | `baritone ukulele`, `baritone uke` | 4, do D grave ao E agudo | D G B E | standard | 19 |
| Cavaquinho | `cavaquinho`, `cavaco` | 4, do D grave ao D agudo | D G B D | standard, samba, Portuguese (C G A D) | 17 |

O acorde de C, como `%shape`: `x 3 2 0 1 0` na guitarra, `0 0 0 3` no ukulele, `2 0 1 0` no ukulele barítono e `2 0 1 2` no cavaquinho.

```songsheet focus=diagrams instrument=ukulele
%shape D 2 2 2 5

[Chorus]
C                  G
Oh, Susanna, oh don't you cry for me
                                    D            G
For I come from Alabama with my banjo on my knee
```

## Afinações

- **Low G (G grave):** um ukulele em `G3 C4 E4 A4` (ou `low G`) mantém as mesmas posições de acordes; só a pauta de `%tab` faz soar o G uma oitava abaixo.
- **Afinações que mudam todas as cordas:** numa afinação como a D tuning do ukulele, ou Eb standard na guitarra, os acordes mantêm os nomes das suas posições e o cabeçalho acrescenta o tom em que soa, como faz um capotraste.
- **Outras afinações** escrevem-se como notas. Uma afinação que é a padrão de outro instrumento usa as posições desse instrumento: um cavaquinho em `D G B E` mostra diagramas de ukulele barítono. Caso contrário, as posições padrão são ajustadas, como para drop D.

```songsheet focus=diagrams instrument=cavaquinho tuning="C G A D"
[Verse]
C       G       Am      F
```

## Acordes com baixo

O ukulele, o ukulele barítono e o cavaquinho deixam o baixo para os outros instrumentos, por isso `D/F#` mostra as posições de D e mantém o nome. A guitarra tem as suas próprias posições para acordes com baixo.

## Bibliotecas de acordes

A biblioteca do cavaquinho tem menos tipos de acorde do que as outras (sem nonas, acordes aumentados ou 6/9, por exemplo); um acorde destes fica com um diagrama em branco até lhe dar um `%shape`. As posições do ukulele barítono são as do ukulele, com o nome de cada acorde subido uma quinta: a posição de C do ukulele é o G do barítono.

```songsheet focus=diagrams instrument="baritone ukulele"
[Verse]
G       D       Em      C
```
