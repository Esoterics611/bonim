# HaDaf (הדף)

A program for learning Talmud with a partner. **Its own product.** It lives in this repository for now and shares no code with Bonim, so it can move to its own repository at any time by copying this folder.

HaDaf is a working name.

## Run it

You need Node. There is nothing to install.

```bash
cd talmud
npm start
```

Open the address it prints, http://localhost:4321/. Press **Walk through the demo** and follow the yellow button.

## What is here

| | |
|---|---|
| `index.html` | The front door |
| `screens/` | 22 drawn screens, phone and computer, day and night. `walk.js` makes them a demo you can walk through |
| `guide/` | A walk through the app with pictures. Start here |
| `documents/report/` | The research report, and `notes.md` with every source |
| `documents/public/` | The public page, in English |
| `documents/deck/` | The pitch deck, first draft, without its speaker notes |
| `documents/design/` | The design, its critique, and build notes |
| `serve.mjs` | Shows all of it on your computer |

## The text

Berakhot 2a. The Mishnah and Gemara follow [Hebrew Wikisource](https://he.wikisource.org/wiki/תלמוד_בבלי) (CC BY-SA), and Rashi follows the Vilna edition (public domain), both read through [Sefaria](https://www.sefaria.org/Berakhot.2a). Punctuation is ours. The vocalised text on Sefaria is not used, because its licence does not allow commercial use.

## What it is not yet

- A demo of drawn screens: no accounts, no saving, no live sound.
- One page only: the first Mishnah of ברכות ב ע״א, the Gemara's question about the stars, and Rashi. People, chapters and dates are samples.
- The documents still say Bonim. They were written before this became its own program.
