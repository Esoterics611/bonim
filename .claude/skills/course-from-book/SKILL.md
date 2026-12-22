---
name: course-from-book
description: Turn one of the owner's books (GitBook or MkDocs, in a GitHub repository) into a course, whole and unchanged. Use when asked to add a book, an ebook, a handbook or a docs-site course to Bonim, or to bring in "the next course".
---

The book's own text is the lesson (owner, 2026-12-22). Nothing is rewritten, shortened or turned into a game. People read it, talk about it, solve its questions and write around it. English books stay English inside the Hebrew app.

Six books came in this way on 2026-12-22. An hour of thinking goes into step 3; the tools do the rest.

1. **Get the book.** `bash scripts/get-references.sh` clones the known repositories into `reference/`. For another one, add its name there. Any other folder works too: give it as the last argument of each command below.
2. **Start.** `npm run book:new -- <course-id> <repo>/<folder with the pages>`
   It drafts `courses/<id>/course.yaml` and `book.yaml` from the table of contents, and says what the book holds. If it says "Look first", open an example of that mark and teach `scripts/book/lay-out.ts` about it before going on.
3. **Think.** Fill every TODO. This is the part a tool cannot do, so read the index and the opening of each chapter first.
   - `for`, `ends_with`, `teaches`: plain words, no assumption about who the reader is.
   - Workshops: the book's parts, or three to five groups of chapters that each end in one thing made. The last is `kind: lab`.
   - `face`: the question the course answers, in Hebrew, and its drawing (`courses/STRUCTURE.md`, "The face of a course"). It is what makes anyone come in, so give it the most care. Look at the poster beside the others: `npm run look -- - phone home=/`.
   - `ship`: the book's own exercise or review question where there is one (give its number). Otherwise write one: a thing a person can finish and a partner can check, about something real they chose. It carries over from chapter to chapter, and the last one gathers the chapters and publishes them.
   - `explain`: two questions about their own work, not about definitions.
   - `field`: a new subject may need a new one (`types.ts`, `course.ts`, `draw.ts`, `Shape.svelte`, `he.ts`, `layout.css`; the colour test checks the contrast).
4. **Lay it out.** `npm run book:lay -- <id>`, and when it reports diagrams, `npm install --no-save mermaid` once and `npm run book:draw -- <id>`.
5. **Check.** `npm run book:check -- <id>` must say **0 missing** (or only "Think About It") and **0 problems**, with no formula or link left broken. Fix the converter, never a lesson file by hand: the next book has the same marks. After changing the converter, run it again on the other books; `git diff` must be empty for them.
6. **Look.** Add the course to `BOOKS` in `src/lib/server/demo.ts`, `npm run dev`, then `npm run look -- gal phone ...` and `npm run look -- noam 1440x900 ...` on the hard pages: the widest table, a formula, a diagram, code, a review question, a section with no headings. Open `shots/sheet.png` and look as a designer would.
7. **What has aged.** `npm run book:check -- <id> --dates` lists sentences tied to a moment. Search for the few the course leans on. Do not change the book: give the owner the list, with links.
8. **Hand over.** Tell the owner what is in, which words are not the book's (ship, explain), and what may have aged. After it is on `main`: Desk, קורסים, "פרסום מהקוד" publishes it.

**After a course is published, never lay it out again.** Questions and notes hang on the ids, and a changed book could move them. Correct a published lesson at the desk.

| File | What it does |
|---|---|
| `scripts/book/new.ts` | Drafts the outline and the page map |
| `scripts/book/lay-out.ts` | The converter: GitBook and MkDocs marks, tables, tabs, boxes, questions, formulas |
| `scripts/book/draw.ts` | Mermaid diagrams to pictures, turned upright when they are too wide |
| `scripts/book/check.ts` | Words lost, pages unused, formulas, dates, and the course checker |
| `scripts/book/source.ts` | Shared: tables of contents, pages, sections, links |
| `scripts/look.mjs` | Pictures of the running app as anyone in the demo |
