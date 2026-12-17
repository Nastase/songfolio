---
title: Erros
description: 'Quando há algo num bloco que não se consegue ler, o Songfolio indica-o no topo da canção, com a linha, e desenha o resto na mesma.'
group: writing
order: 7
translatedFrom: 2026-12-17
---

## No topo, com a linha

Os problemas aparecem no topo do bloco, com o número da linha. O resto da canção é desenhado na mesma, por isso um erro de escrita nunca esconde a canção que está prestes a tocar.

```songsheet focus=song title="Uma canção com erros"
%pattern Waltz 8: d.du d.du d
%chrods G C

[Verse]
%strum Ballad
C                 G
First lyric line here
```

## O que é assinalado

- Uma diretiva desconhecida, como `%chrods`, ou uma opção de `%strum` desconhecida.
- Um `%strum` com o nome de um padrão que não está definido.
- Um [padrão](../strumming-patterns/) com o número errado de divisões, uma grelha que não é 8 nem 16, ou um símbolo que não é um toque.
- Um `%tab` sem `%endtab`, ou um `%endtab` sem `%tab`.
- Um [`%shape`](../chord-diagrams-and-shapes/) com o número errado de cordas (5 numa guitarra), um carácter que não é uma casa, ou uma casa demasiado alta para o instrumento.
- Uma indicação de [tablatura](../tablature/) para a partitura inteira, como `\title`, e uma nota numa corda que o instrumento não tem.
- Um [`instrument`](../instruments/) que o Songfolio não conhece: a canção é mostrada para o instrumento predefinido.

## Quando uma canção não sai bem

A maior parte das surpresas é uma linha lida da forma errada: uma linha de letra lida como acordes, ou o contrário. Termine a linha com `%t` ou `%c` para dizer o que é; consulte [acordes e letra](../chords-and-lyrics/#quando-a-leitura-falha).

Se uma folha de acordes continuar a não sair bem, comunique um [problema no GitHub](https://github.com/Nastase/songfolio/issues) com o bloco.
