# Phase 15: sources

**Goal.** Torah and Chassidus are learned from the text itself. A lesson quotes its sources as sources (the reference, the words, a way to open the whole page), members quote sources the same way in their written pieces, the guide sees what a piece rests on, and the printed book keeps it. Every other subject gets the same tool later.

Read: `courses/STRUCTURE.md`, `courses/PROMPTS.md`, `atlas/WORKFLOWS.md` (Phase 15).

## Steps

1. **A source block.** `::: source {#id} ספר יצירה ב, ד` and the words, closed with `:::`. The lesson page shows it as a source: the reference on top, the words in the reading font, a link to the whole page in the open library. Members ask and write notes on it like on any paragraph.
2. **The open library fills it.** A source block with no words is filled from the open library (Sefaria) when the owner checks, writes or publishes, so the words are stored with the lesson and read offline. A reference the library does not know is a problem with its line; the owner fixes the reference or pastes the words.
3. **The AI writes sources too.** The lesson prompt asks for source blocks when the lesson reads a text, with the reference and either the words from the attached pages or an empty body for the library to fill.
4. **Members quote sources.** In a written piece: "הוספת מקור", type a reference, see the words, add them. The piece shows the same source card, in the card, on the web page of the חיבור and in the printed book.
5. **The guide sees what a piece rests on.** Beside the scoring form ("מבוסס על מקורות"), the list of the piece's sources.

## Not in this phase

Choosing a translation, comments on the library's other texts, a search of the whole library, pictures of manuscripts.

## Done when

The workflows in Phase 15 of `WORKFLOWS.md` work on the laptop; one real reference is checked on staging (this container cannot reach the library).
