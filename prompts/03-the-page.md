# Phase 3: the page

**Goal.** The heart of the product. A member reads a lesson on a phone, sees the guide's notes and other members' questions on each paragraph, and asks their own.

Read: `atlas/PRODUCT.md`, `atlas/DESIGN.md`, `courses/FORMAT.md`, and the sample lesson. Look closely at `design/before/Main.png`, `PagePhone.png` and `PageHe.png`.

## Build

1. A parser from the lesson format to `Lesson` and `Block`. It refuses a file with a missing or repeated block id, a missing picture, or no `ship` block, and says the line. Treat all content as untrusted: allow a short list of tags and no scripts.
2. `npm run course:check` and `npm run course:publish -- build-with-ai`. Publishing gives the lesson a new version. Block ids stay the same, so notes and questions survive an edit. If a block was removed, list the questions left without a home. Nothing is lost.
3. The page on a computer: guide, text, members. Each note sits level with its paragraph. When notes are longer than the paragraph they move down without overlapping. Solve this in one measured pass, not with a loop that jumps.
4. The page on a phone: yellow and blue tabs under a paragraph open notes in place.
5. Ask about a paragraph, answer, mark answered. New questions appear without reloading. The guide can keep one for the next cohort, and the member chooses whether their name is printed.
6. A question kept from an earlier cohort appears with that cohort's name.
7. Guide's notes can be added or changed on the page itself. These belong to the cohort until the guide moves them into the lesson.
8. Pictures in questions: shrink on the phone, remove location data, show at once while uploading.
9. Learn: courses, weeks, what is done, what is open. A lesson opens on its day, or when the guide opens it.
10. Reading place is remembered. Lessons already opened can be read with no connection, and questions written offline are sent later.
11. Server-render the lesson text.

## Done when

- At slow 3G the text can be read in under three seconds, before fonts and pictures.
- Twenty notes on one paragraph look calm at both sizes.
- The same lesson works in Hebrew, with code and file names left to right inside Hebrew sentences.
- A member outside the cohort cannot fetch the lesson, by page or by data.
- Someone using only a keyboard, or a screen reader, can reach a paragraph's notes and come back.

**Not now:** a visual lesson editor, quizzes, search.
