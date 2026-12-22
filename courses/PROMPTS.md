# Making a course with AI

Any AI tool works (Claude, ChatGPT, Gemini). The prompts ask for exactly the shape in `courses/STRUCTURE.md`, so every course comes out the same way and the checker can catch drift. The prompts' text lives in `src/lib/config/prompts.ts`. The desk fills them in for you.

## At the desk

Desk, then **Courses** (owner only). With the Claude key set on the server (`atlas/RUNBOOK.md`), the desk runs the prompts itself. Without it, each step has "or in another AI tool", which copies the same prompt to paste anywhere.

1. **Plan.** Under "New course", paste the source or attach a PDF or text file (a chapter, notes), and press "תכנון עם AI". The outline appears in the outline box, already checked. Problems are listed with their line; fix them by hand. Press Create.
2. **Write a lesson.** On the course, open a lesson's workbench, paste or attach the source pages for that lesson, and press "כתיבה עם AI". The prompt carries the course, the whole outline, and that lesson's title and ship.
3. **Check it.** The answer is checked at once. You see:
   - Problems that stop publishing (an id missing, a block never closed, too few words), with lines.
   - The shape: how many portions, and which have no question to discuss.
   - The lesson as a member will see it.
**Sources.** When a lesson reads a text, it quotes it in a `::: source {#id} reference` block (`STRUCTURE.md`). Leave the words out and press Check: the server fills them from the open library (Sefaria) and stores them with the lesson. A reference it does not know is listed as a problem; fix the reference or paste the words.

4. **Change it with one line.** Under the lesson, write what to change ("shorter second portion, add a question to it") and press "שינוי עם AI". The AI gets the file, the checker's problems and your line, and keeps every id. With no line, it fixes only the problems. It is checked again.
5. **Publish.** It is on the page at once for every cohort that has the course. Lessons open week by week from the cohort's start date. To open one early, open it and press "Open now" on the page.
6. **Change it later.** The workbench opens with the published text. Change it by hand or with one line, Check, Publish. Keep the ids: questions, notes and recordings hang on them. The checker lists any block you removed. Questions on it are kept, but have no paragraph to sit on.

**Every course starts the חיבור in lesson 1** (a working title and its question) **and ends with the publishing lesson** (owner, 2026-12-21, 2026-12-22). The planning prompt asks for it: each lesson's ship is a chapter of the member's own חיבור, and the last lesson's ship is the חיבור itself, gathered and published from Me → החיבור שלי. See `STRUCTURE.md` and `atlas/VISION_CHECK.md`.

After Publish, a cohort must have the course. For a new cohort, choose it in "Make a cohort"; for one that exists, press "הוספה למחזור" at the bottom of the course.

## In the repo (with Claude Code)

For courses you keep in git, with pictures:

1. `courses/<id>/course.yaml`, and `courses/<id>/lessons/01-<name>.he.md` per lesson, pictures in `lessons/img/`.
2. Ask Claude Code to use the `course-from-repo` skill on a lesson. It follows the same structure.
3. `npm run course:check -- <id>`, then `npm run course:publish -- <id>` with the staging key (`atlas/DEPLOY.md`).

A course made at the desk can be copied into the repo the same way: the desk's "Copy the published text" gives the exact file.

## What to give the AI

- The source, as text where you can. A PDF works with most tools. A whole book is too much for one lesson: give the chapter.
- For each lesson, the pages it covers. The planning step tells you which.
- If it writes `[CHECK: ...]`, the source did not cover something. Fill it in yourself before publishing.

## Reading it before members do

The AI gets the facts wrong sometimes. Before Publish:

- Read every paragraph once on your phone, in the preview.
- Run every code block, and compare the output with what the lesson says.
- Read the discuss questions aloud: would two people have something to say to each other?
- Change `status` to `checked` when you have done this, and to `taught` after the live session.
