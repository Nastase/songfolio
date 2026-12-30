---
title: Definições
description: 'As definições do Songfolio, em **Definições → Songfolio**, e o que faz cada uma.'
group: reference
order: 3
translatedFrom: 2026-12-21
---

## Todas as definições

| Definição | Predefinição | O que faz |
| --- | --- | --- |
| Code block name | `songsheet` | A linguagem de bloco de código que o Songfolio desenha; recarregue o plugin depois de a mudar |
| Default instrument | Guitar | O instrumento das canções cuja propriedade `instrument` está vazia, e a primeira opção do **New song** e do importador |
| Lyrics font | Monospace | Monospace mantém o espaçamento tal como foi escrito; o tipo de letra do texto do tema também mantém os acordes sobre as suas palavras |
| Space after lyric lines | Ligada | Meia linha depois de cada linha de letra, para a separar dos acordes seguintes |
| Autoscroll speed | 30 | Linhas por minuto, para canções sem `duration` |
| Count-in | 1 bar | Compassos contados antes de o deslocamento automático começar, em canções com `tempo`: nenhum, 1 ou 2 |
| Click during count-in | Ligada | Desligada, a contagem inicial é silenciosa: só os números e a luz do tempo |
| Metronome volume | 60 | Volume dos cliques; a 0 só se veem a luz do tempo e os números |
| Song folder | `Songs` | Onde ficam as canções novas e importadas e a base inicial |
| Song property | `type: song` | Dada a todas as canções novas e importadas; a base lista as notas que a têm |
| Song template | nenhuma | Uma nota cujas propriedades são acrescentadas às canções novas e importadas |
| ChordPro export folder | nenhuma | Onde o **Export song as ChordPro file** guarda os ficheiros; ao lado da nota quando está vazia |

## Nome do bloco de código

Mude o **Code block name** se outro plugin já desenhar blocos `songsheet`. As canções escritas com o nome antigo não são desenhadas enquanto não usarem o novo.

## O tipo de letra

Com **Monospace**, todos os caracteres têm a mesma largura, por isso os acordes ficam sobre a coluna em que foram escritos, como no texto de origem. Com o tipo de letra do texto do tema, a letra lê-se como o resto das suas notas, e o Songfolio continua a manter cada acorde sobre a sua palavra.

## Pasta, propriedade e modelo de canção

As três últimas definições dão forma à [biblioteca de canções](../song-library/): onde ficam as canções novas, como a base as encontra e que propriedades extra recebem.
