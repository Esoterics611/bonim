# The next generation: mockups

The target for the build in phase 18. The why is in `../documents/design/NEXT_GENERATION.md`. Open `index.html`: tap a picture and the screen opens live, as a phone or a computer, by day or by night. For one screen alone, `?day` or `?night` after the file's name fixes the light.

| File | Screen | For |
|---|---|---|
| `today` | היום | What do I do now? The thing itself is laid in front of you, and the week is a tape. |
| `learn` | לומדים | Where are we in the course? Weeks as a tape; each finished lesson is a small picture of the page the cohort made. |
| `lesson` | The lesson, alone | Read before we meet. Questions hang on exact words. The line for your partner is sealed. |
| `live` | The lesson, live | The text is the stage. The highlighter runs over what is being read; the guide is a small picture. |
| `pair` | The pair | Your line, their line, then one line for both. Then one hard question, in pencil. |
| `daf` | הדף שלנו | After the session the lesson closes as a page of Talmud: the source, the guide inside, the members outside. |
| `hall` | האולם | Who is here? My table first, then the wall with this week's finished chapters. |
| `build` | בנייה | This week's chapter and its four steps. The crew second. |
| `chapter` | The chapter | The same page with margins, for a member's own writing. The partner reads and asks here. |
| `explain` | מסבירים | Ninety seconds on your own lines, without help. |
| `me` | אני | My book, open from the first week. |
| `work` | The published חיבור | What anyone with the link reads. |
| `siyum` | הסיום | The closing evening: three minutes each, on your own book. |
| `desk` | שולחן ההנחיה | One thing at a time, the next session, and the whole cohort in one look. |
| `guide-live` | The guide, live | One big button for what comes next. |
| `studio` | The course studio | The real page, with AI in pencil and what the last cohort said beside its paragraph. |
| `front` | The front page | It shows a real page before it explains anything. |
| `join` | Joining | The last step: your name on an empty book. |
| `shelf` | המדף | The books, standing. |
| `corner` | לצידך | For someone who cares: one chapter, one question, one invitation. |
| `states` | The states | Empty, loading, failed, offline, paused. |
| `moments` | The moments | Press and feel: the highlighter, the sealed lines, the tape and its knock, the binding. |

**The story in all of them:** Tuesday, 19 January 2027, week 2 of חכמת הצירוף, lesson 3 tonight. You are נעם, your partner is עדן, the guide is רוני. The lesson's words are the real ones from `courses/chochmat-hatzeruf/lessons/`. Members' lines, chapters, titles, dates and scores are samples. `join` is before the first day; `work`, `shelf` and `siyum` are after the last week.

## Files

- `next.css`: the design system, version 2. Tokens keep the names of `src/routes/layout.css`.
- `next.js`: what the pictures share (the frame, the tape, the page of Talmud, the knock). The app gets Svelte parts with the same markup.
- `render.mjs`: makes `png/`, 390 px and 1280 px, day and night. Needs Playwright, which is in the cloud image and not a dependency of the app.
- `fonts/`: Frank Ruhl Libre, IBM Plex Sans Hebrew, IBM Plex Mono, all under the SIL Open Font License 1.1, from the `@fontsource` packages. The app takes them from npm, not from here.

## Contrast, computed (WCAG 2)

Lowest value among the surfaces each colour is used on. Text needs 4.5, an edge needs 3.

| Colour | Day | Night |
|---|---|---|
| Ink | 14.2 | 9.4 |
| Muted | 5.2 | 4.8 |
| Pen | 6.7 | 5.5 |
| Pencil | 5.5 | 5.1 |
| Guide's yellow, as text | 6.5 | 8.2 |
| Red, as text | 5.0 | 6.0 |
| Edges of fields and buttons | 3.3 | 4.1 |
| Dashed pencil line | 3.2 | 4.3 |
| Stamped words on book cloth | 6.7 | 4.7 |

Yellow on white is only 1.5, so it never stands alone: the tape has ink edges and ticks, "now" has the word עכשיו, and highlighted words are ink.
