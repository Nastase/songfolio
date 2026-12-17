# Third-party notices

The Songfolio plugin includes code, data and a font from the projects below. Their licences
follow. The same notices are at the end of `main.js`, the file the plugin installs; a release
build fails without them (see `esbuild.config.mjs`). The website's fonts and search code are
listed separately, under **The website** at the end.

## chords-db by Tabsy

- Source: https://github.com/tabsy-gr/chords-db, a fork of
  https://github.com/tombatossals/chords-db
- Version: 0.10.3, commit `43f8b4a7ba7b61b90bb48f8721ae918a4f421d64`
- Used in: the guitar, ukulele and cavaquinho fingerings, converted to a compact form in
  `src/render/header/chords/guitar.ts`, `ukulele.ts` and `cavaquinho.ts` by
  `scripts/build-chord-library.mjs` (bundled in `main.js`). The baritone ukulele fingerings in
  `src/render/header/chords/baritone-ukulele.ts` are the ukulele data with each chord name moved
  up a fifth. No other instrument is included.

```
MIT License

Copyright (c) 2016 David Rubert and the tombatossals/chords-db contributors
Copyright (c) 2026 Tabsy contributors

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## alphaTab

- Source: https://github.com/CoderLine/alphaTab (npm `@coderline/alphatab`)
- Version: 1.8.4, unmodified (bundled in `main.js`; only its tab rendering is used, the player
  and workers are turned off)
- Licence: Mozilla Public License 2.0, Copyright © 2026 Daniel Kuschny and Contributors. The
  MPL covers alphaTab's own files: their source is available at the URL above, and the full
  licence text at https://mozilla.org/MPL/2.0/.
- alphaTab integrates these libraries, under their own licences (from its `LICENSE.header`):
  TinySoundFont (MIT, © 2017, 2018 Bernhard Schelling), SFZero (MIT, © 2012 Steve Folta), Haxe
  Standard Library (MIT, © 2005–2025 Haxe Foundation), SharpZipLib (MIT, © 2000–2018
  SharpZipLib Contributors), NVorbis (MIT, © 2020 Andrew Ward) and libvorbis (BSD-3-Clause,
  © 2002–2020 Xiph.org Foundation).

## Bravura

- Source: https://github.com/steinbergmedia/bravura, as shipped with alphaTab 1.8.4
  (`font/Bravura.woff2`)
- Used in: the music symbols of tabs (the WOFF2 file is inlined in `main.js`)
- Licence: SIL Open Font License 1.1. The font is bundled with Songfolio and not sold on its own.

```
Copyright © 2015, Steinberg Media Technologies GmbH (http://www.steinberg.net/),
with Reserved Font Name "Bravura".

This Font Software is licensed under the SIL Open Font License, Version 1.1.
This license is copied below, and is also available with a FAQ at:
http://scripts.sil.org/OFL


-----------------------------------------------------------
SIL OPEN FONT LICENSE Version 1.1 - 26 February 2007
-----------------------------------------------------------

PREAMBLE
The goals of the Open Font License (OFL) are to stimulate worldwide
development of collaborative font projects, to support the font creation
efforts of academic and linguistic communities, and to provide a free and
open framework in which fonts may be shared and improved in partnership
with others.

The OFL allows the licensed fonts to be used, studied, modified and
redistributed freely as long as they are not sold by themselves. The
fonts, including any derivative works, can be bundled, embedded, 
redistributed and/or sold with any software provided that any reserved
names are not used by derivative works. The fonts and derivatives,
however, cannot be released under any other type of license. The
requirement for fonts to remain under this license does not apply
to any document created using the fonts or their derivatives.

DEFINITIONS
"Font Software" refers to the set of files released by the Copyright
Holder(s) under this license and clearly marked as such. This may
include source files, build scripts and documentation.

"Reserved Font Name" refers to any names specified as such after the
copyright statement(s).

"Original Version" refers to the collection of Font Software components as
distributed by the Copyright Holder(s).

"Modified Version" refers to any derivative made by adding to, deleting,
or substituting -- in part or in whole -- any of the components of the
Original Version, by changing formats or by porting the Font Software to a
new environment.

"Author" refers to any designer, engineer, programmer, technical
writer or other person who contributed to the Font Software.

PERMISSION & CONDITIONS
Permission is hereby granted, free of charge, to any person obtaining
a copy of the Font Software, to use, study, copy, merge, embed, modify,
redistribute, and sell modified and unmodified copies of the Font
Software, subject to the following conditions:

1) Neither the Font Software nor any of its individual components,
in Original or Modified Versions, may be sold by itself.

2) Original or Modified Versions of the Font Software may be bundled,
redistributed and/or sold with any software, provided that each copy
contains the above copyright notice and this license. These can be
included either as stand-alone text files, human-readable headers or
in the appropriate machine-readable metadata fields within text or
binary files as long as those fields can be easily viewed by the user.

3) No Modified Version of the Font Software may use the Reserved Font
Name(s) unless explicit written permission is granted by the corresponding
Copyright Holder. This restriction only applies to the primary font name as
presented to the users.

4) The name(s) of the Copyright Holder(s) or the Author(s) of the Font
Software shall not be used to promote, endorse or advertise any
Modified Version, except to acknowledge the contribution(s) of the
Copyright Holder(s) and the Author(s) or with their explicit written
permission.

5) The Font Software, modified or unmodified, in part or in whole,
must be distributed entirely under this license, and must not be
distributed under any other license. The requirement for fonts to
remain under this license does not apply to any document created
using the Font Software.

TERMINATION
This license becomes null and void if any of the above conditions are
not met.

DISCLAIMER
THE FONT SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO ANY WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT
OF COPYRIGHT, PATENT, TRADEMARK, OR OTHER RIGHT. IN NO EVENT SHALL THE
COPYRIGHT HOLDER BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
INCLUDING ANY GENERAL, SPECIAL, INDIRECT, INCIDENTAL, OR CONSEQUENTIAL
DAMAGES, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING
FROM, OUT OF THE USE OR INABILITY TO USE THE FONT SOFTWARE OR FROM
OTHER DEALINGS IN THE FONT SOFTWARE.
```

# The website

The website (`site/`, published at https://nastase.github.io/songfolio/) uses the fonts and code
below. None of it is part of the plugin or of `main.js`.

## Fraunces, DM Sans and DM Mono

- Sources: https://github.com/undercasetype/Fraunces, https://github.com/googlefonts/dm-fonts and
  https://github.com/googlefonts/dm-mono, through the Fontsource packages
  `@fontsource-variable/fraunces` 5.3.2, `@fontsource-variable/dm-sans` 5.3.1 and
  `@fontsource/dm-mono` 5.3.1
- Used in: the site's headings, text and code; the latin subsets are committed in
  `site/src/fonts` (copied by `npm run fonts --prefix site`) and served with the site
- Licence: SIL Open Font License 1.1, whose full text is under **Bravura** above. The fonts are
  served with the site and not sold on their own.

```
Copyright 2020 The Fraunces Project Authors (github.com/undercasetype/Fraunces)
Copyright 2014 The DM Sans Project Authors (https://github.com/googlefonts/dm-fonts)
Copyright 2020 The DM Mono Project Authors (https://www.github.com/googlefonts/dm-mono)
```

## Pagefind

- Source: https://github.com/Pagefind/pagefind, version 1.6.0 (`pagefind` npm package)
- Used in: the docs search; `pagefind --site dist` writes its search code and the index into
  `site/dist/pagefind/`, which is published with the site
- Licence: MIT

```
Copyright (c) Pagefind

Permission is hereby granted, free of charge, to any person obtaining a copy of this software
and associated documentation files (the "Software"), to deal in the Software without
restriction, including without limitation the rights to use, copy, modify, merge, publish,
distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the
Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or
substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING
BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND
NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM,
DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.
```
