# Phase 10: print and record

Start after lesson 4 has been taught to cohort 1.

**Goal.** The course becomes a book the cohort holds. The member's work becomes a page they can show.

Read: `reference/sefer-forge/docs/print-standard.md`, `reference/sefer-forge/templates/course-doc.css`, `course-he.css`, `reference/sefer-forge/scripts/proof-pdf.py`, and `design/before/Print.png`.

## Build

1. `npm run print -- build-with-ai --cohort 1` makes an A4 book: cover, contents, each lesson with the text in the middle, the guide's notes on one side and kept questions on the other, writing lines, the ship box, page numbers. A booklet version for folding.
2. Only questions the guide kept. A member's name only if they agreed. Under 18, only with both consents, and the first name alone.
3. Hebrew and English, with Hebrew books opening from the right.
4. Handouts: one lesson on two sides of one sheet.
5. Copies for members carry the member's name at the foot. Say honestly that this discourages sharing and does not prevent it.
6. Proof every PDF: fonts, margins, headings left alone at the foot of a page, notes next to their paragraph. Look at every page of the first book.
7. The record page at `/r/<chosen address>`: off until the member turns it on. Under 18, only with the `public_record` consent. Shipped work with links, what it does, who read it, scores if they want them, the course and dates. Never points.
8. The wording of the record: "finished the course", "shipped", "reviewed by". Never a school word.
9. A file of the record to download.

## Done when

- The owner has held a printed lesson 1 and written on it.
- A question with a long answer does not break the page.
- Turning the record off makes the address answer "not found" within a minute.
