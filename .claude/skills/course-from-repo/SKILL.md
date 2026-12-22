---
name: course-from-repo
description: Turn one of the owner's existing repos or books into lessons for a course. Use when asked to write, adapt or extend a course or a lesson.
---

Every lesson has the shape in `courses/STRUCTURE.md`, the same shape the desk's AI prompts ask for (`src/lib/config/prompts.ts`). Work one lesson at a time. The owner approves each before the next.

**A whole book is not rewritten.** When the source is one of the owner's books, its own text is the lesson, in its own language (owner, 2026-12-22). Use `scripts/course-from-book.ts` and "A course from a book" in `courses/STRUCTURE.md`; the model is `courses/decentralized-investment-banking`. Then check that no words were lost, look at three pages on a phone and a computer, and list facts that have gone stale for the owner instead of changing them. The steps below are for a lesson written for the platform.

1. Read the course's `course.yaml`, `courses/STRUCTURE.md`, and the model lesson `courses/chochmat-hatzeruf/lessons/01-the-231-gates.he.md` for voice, length and shape.
2. Open every source the lesson names in `reference/`. If one is missing, say so and stop. Never fill a gap from memory.
3. Decide the one thing the member will ship. Write that block first. Cut whatever does not help them ship it.
4. Write the lesson **in Hebrew** (`NN-name.he.md`, `locale: he`). No English copy unless the owner asks.
   - An opening of 1 to 3 paragraphs, then 3 to 6 portions: `## title {#p-...}`, 1 to 5 short paragraphs, and one `::: discuss {#d-...}` at the end of each portion: a question two partners can talk over.
   - 400 to 900 words of main text. Each paragraph stands on its own, because members ask about single paragraphs.
   - Guide notes say what a person at the front of the room would add: where people get stuck, what to show.
   - Two or three explain questions about the member's own work, not about definitions.
   - One `home` question that someone at home with no technical knowledge could ask.
   - Speak to everyone: plural imperative, no assumption of gender, age, job, background, religion or country.
   - Name no AI tool in the text. Check `courses/AI_TOOLS.md`.
   - Every command and code block must run. Run them. Paste what they really printed.
5. Check facts that can go stale (versions, prices, menus) against current official pages. List the links in `sources`.
6. Remove anything from an employer or client. Remove names of real people unless they are public authors.
7. Set `status: draft` and run `npm run course:check -- <course>`: no problems, and no portion without a question to discuss. Give the owner the lesson and three things you are least sure of.

The owner can also paste the lesson at the desk (Courses → the course → the lesson), which checks it the same way and publishes it.

Voice: a person who knows the subject, talking to one person. Plain words. No hype, no jokes about the member, no "in this lesson we will".
