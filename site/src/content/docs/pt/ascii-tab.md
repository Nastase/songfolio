---
title: Tablatura ASCII
description: 'Tablatura em texto simples, mantida tal como foi escrita numa caixa de largura fixa. Use-a para tablatura copiada de outro lado, ou converta-a num bloco `%tab` com ritmo.'
group: writing
order: 6
translatedFrom: 2026-12-17
---

```songsheet stack
[Outro]
%ascii
e|-----------------|
B|--9/11-11--------|
G|-----------10----|
%endascii
```

## A caixa `%ascii`

`%ascii` … `%endascii` contém tablatura ASCII simples, mostrada numa caixa de letra de largura fixa que nunca quebra as linhas e se desloca para o lado em ecrãs estreitos. Nada lá dentro é lido como acordes, letra ou secções.

## Sem a diretiva

Linhas de tablatura seguidas, como `e|--3--|`, ficam na mesma caixa sem a diretiva:

```songsheet stack
[Riff]
e|-------0---|
B|-----1---1-|
G|---2-------|
```

## Converter em %tab

**Convert ASCII tab to %tab** transforma a tablatura ASCII onde está o cursor (uma caixa `%ascii` ou linhas de tablatura) num bloco `%tab` por baixo dela, mantendo o original. A tablatura ASCII não tem ritmo, por isso cada nota começa como colcheia: acerte as durações e depois apague a caixa `%ascii`.

Mantêm-se as casas, os acordes, as barras de compasso, `h` `p` `/` `\` `b` `~` `x` e os nomes de acordes por cima da tablatura.

Quando uma canção é [importada](../importing-a-song/), a sua tablatura ASCII vai para caixas `%ascii`, uma por sistema, com a linha de acordes ou de indicações logo por cima.
