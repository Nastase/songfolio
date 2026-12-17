---
title: Transpor
description: 'Suba ou desça uma canção meio-tom, troque sustenidos por bemóis, ou mude o capotraste mantendo o som. Os acordes mantêm as suas colunas sobre a letra.'
group: library
order: 4
translatedFrom: 2026-12-17
---

## Os comandos

Estes comandos atuam sobre a canção onde está o cursor, ou sobre todas as canções da nota no modo de leitura:

- **Transpose up a semitone** e **Transpose down a semitone** movem todos os acordes, e com eles a propriedade `key`. Os acordes são escritos como no novo tom: sustenidos nos tons com sustenidos (G, D, A…), bemóis nos tons com bemóis (F, Bb, Eb…). Os acordes mantêm as suas colunas sobre a letra.
- **Switch sharps and flats** escreve os acordes e o tom ao contrário (F# ↔ Gb).
- **Raise capo, keep the sound** e **Lower capo, keep the sound** mudam o capotraste uma casa e os acordes no sentido contrário, para que a canção soe igual com posições mais fáceis ou diferentes.

Os botões **−** e **+** no canto superior direito do cabeçalho transpõem essa canção meio-tom abaixo ou acima, tal como os comandos, no modo de leitura e na pré-visualização ao vivo. Num telemóvel ou tablet, os outros comandos podem ir para a barra de ferramentas móvel.

## Antes e depois

Uma canção em G:

```songsheet key=G
[Chorus]
      G          C    G
Swing low, sweet chariot
                       D
Comin' for to carry me home
```

Transposta dois meios-tons acima, para A:

```songsheet key=A
[Chorus]
      A          D    A
Swing low, sweet chariot
                       E
Comin' for to carry me home
```

## O que muda e o que fica

- A tablatura (`%tab`, `%ascii`) nunca é transposta.
- Um [`%shape`](../chord-diagrams-and-shapes/) acompanha o seu acorde: uma posição com pestana sobe ou desce no braço, uma posição com cordas soltas volta à posição da biblioteca.
- Na pré-visualização ao vivo, um único desfazer repõe o bloco e o tom.

> [!NOTE]
> Neste site, os botões **−** e **+** não podem alterar uma nota, por isso mostram um aviso. No Obsidian reescrevem o bloco.
