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
| `documents/report/` | The research report, and `notes.md` with every source |
| `documents/public/` | The public page, in English |
| `documents/deck/` | The pitch deck, first draft, without its speaker notes |
| `documents/design/` | The design, its critique, and build notes |
| `serve.mjs` | Shows all of it on your computer |

## What it is not yet

- A demo of drawn screens: no accounts, no saving, no live sound.
- **The words being studied are not Talmud yet.** The screens were drawn for a course on חכמת הצירוף. The next step is a real page, starting with ברכות ב ע"א.
- The documents still say Bonim. They were written before this became its own program.
