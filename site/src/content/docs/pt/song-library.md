---
title: Biblioteca de canções
description: 'Guarde as canções numa pasta e veja-as numa base do Obsidian, pelo que está a aprender, por artista ou por instrumento. Três comandos preparam tudo.'
group: library
order: 1
translatedFrom: 2026-12-17
---

## Os comandos

As canções novas e importadas vão para a **Song folder** das [definições](../settings/) (`Songs` por omissão), com o nome "Artista - Título".

- **New song** pede o título, o artista e o instrumento (primeiro o instrumento por omissão) e cria uma nota com todas as [propriedades da canção](../song-properties/) preenchidas, com a afinação padrão do instrumento, e um bloco `songsheet` vazio.
- **Create starter songs base** cria `Songs.base` na pasta das canções, com as vistas "Learning now", "To start", "By artist", "By instrument" e "Learned". Um `Songs.base` que já exista é aberto sem alterações.
- **Import song from clipboard** lê uma canção copiada do Ultimate Guitar ou do Cifra Club, ou em ChordPro. Veja [importar uma canção](../importing-a-song/) e [ChordPro](../chordpro/).
- **Import ChordPro files** lê um ou mais ficheiros ChordPro e cria uma nota por canção.

## Como a base encontra as canções

Todas as canções novas e importadas recebem a **Song property** das definições (`type: song` por omissão), e é assim que a base as encontra: para listar as canções que já tem, dê-lhes a mesma propriedade. `status` aceita `to_start`, `learning`, `polishing` ou `learned`.

````markdown
---
type: song
status: learning
---
````

### Canções do Songfolio 1.1

O Songfolio 1.1 dava às canções `type: guitar_song`, e continua a fazê-lo onde alguma definição tenha sido alterada. Uma base criada por **Create starter songs base** lista as canções com qualquer dos dois valores. Um `Songs.base` criado pela 1.1 lista apenas `guitar_song`. Para ver também as canções novas, mude-lhe o nome e volte a executar o comando para criar uma nova, ou, num editor de texto, mude a linha

```text
- note.type == "guitar_song"
```

para

```text
- note.type == "song" || note.type == "guitar_song"
```

## Propriedades próprias

Para acrescentar propriedades próprias, aponte a **Song template** para uma nota: as propriedades dessa nota são acrescentadas a todas as canções novas e importadas, e os seus valores substituem os predefinidos. `{{title}}`, `{{date}}` e `{{time}}` nos valores de texto são preenchidos, também com um formato: `{{date:YYYY-MM-DD HH:mm}}`. Só as propriedades são usadas, não o texto da nota.

````markdown
---
added: "{{date}}"
book: Campfire songs
---
````

## Tipos de propriedade

As bases ordenam e filtram pelo tipo das propriedades. O Songfolio dá os tipos às propriedades da canção na primeira vez que cria uma canção ou a base, se ainda não tiverem tipo; veja [propriedades da canção](../song-properties/#tipos-de-propriedade).
