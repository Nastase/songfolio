---
title: A sua primeira canção
description: 'Uma canção é um bloco de código `songsheet` numa nota. Comece com o comando **New song**, ou cole uma folha de acordes que já tenha.'
group: getting-started
order: 2
translatedFrom: 2026-12-17
---

## Começar com um comando

Abra a paleta de comandos e execute **New song**. O comando pede o título, o artista e o instrumento, e cria uma nota na pasta das canções com todas as [propriedades da canção](../song-properties/) preenchidas e um bloco `songsheet` vazio, pronto a escrever.

## Ou colar uma folha de acordes

Uma canção simples são linhas de acordes sobre linhas de letra, por isso uma folha de acordes que já tenha funciona tal como está. Ponha-a num bloco de código chamado `songsheet`:

````markdown
```songsheet
[Verse]
C                  G
Primeira linha da letra
F                            G
Segunda linha
```
````

Passe para o modo de leitura, ou tire o cursor do bloco na pré-visualização ao vivo, e o Songfolio desenha-a:

```songsheet focus=song title="A minha primeira canção"
[Verse]
C                  G
Primeira linha da letra
F                            G
Segunda linha
```

O cabeçalho mostra o título (o nome da nota quando não há propriedade `title`) e um diagrama para cada acorde. Uma canção copiada do Ultimate Guitar ou do Cifra Club, ou escrita em ChordPro, também pode ser [importada](../importing-a-song/) com as suas propriedades.

## O que um bloco pode conter

Tudo o que vai além de acordes e letra é uma linha que começa por `%`. Esta canção usa a maior parte delas:

```songsheet stack
%pattern Ballad 8: d.d. dudu
%pattern Push 16: D.du .udu x.du .udu
%shape F 1 3 3 2 1 1

[Intro] (fingerpicked)
%strum Ballad
C  G  F  G

[Verse]
%strum Ballad
C                  G
Primeira linha da letra
F                            G
Segunda linha
%strum Push
Uma linha com [Am]acordes [F]na letra

[Solo]
%tab
:8 8.3{h} 10.3{v} 10.3 8.3 6.3
%endtab

[Outro]
%ascii
e|-----------------|
B|--9/11-11--------|
%endascii
```

Cada parte tem a sua página: [acordes e letra](../chords-and-lyrics/), [secções](../sections/), [padrões de rasgueado](../strumming-patterns/), [diagramas de acordes e posições](../chord-diagrams-and-shapes/), [tablatura](../tablature/) e [tablatura ASCII](../ascii-tab/).

## Ajuda enquanto escreve

No modo de código-fonte, e na pré-visualização ao vivo enquanto o cursor está no bloco:

- **Preenchimento automático:** escreva `%` no início de uma linha para as diretivas (`%tab` e `%ascii` acrescentam a linha de fim), depois de `%strum ` para os padrões da canção e `+draw`, depois de `%shape ` para os acordes da canção com a posição da biblioteca, e ` %` no fim de uma linha para `%c` e `%t`.
- **Realce:** diretivas, cabeçalhos de secção, acordes e tablatura nas cores de código do tema.

> [!NOTE]
> O nome do bloco, `songsheet`, pode ser alterado nas [definições](../settings/), por exemplo se outro plugin já o usar.
