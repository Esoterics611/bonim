# Making a course with AI

Any AI tool works (Claude, ChatGPT, Gemini). The prompts ask for exactly the shape in `courses/STRUCTURE.md`, so every course comes out the same way and the checker can catch drift. The prompts' text lives in `src/lib/config/prompts.ts`. The desk fills them in for you.

## At the desk (no code, no keys)

Desk, then **Courses** (owner only).

1. **Plan.** Press "Copy the planning prompt". Paste it into the AI, attach the source (a book chapter, notes, a PDF, a repository's files), and send. It answers with an outline.
2. **Make the course.** "New course": paste the outline, press Check. Problems are listed with their line. Fix them, or paste the problem back to the AI. Save.
3. **Write a lesson.** On the course, each lesson in the outline has "Copy the prompt for this lesson": it carries the course, the whole outline, and that lesson's title and ship. Paste it into the AI with the source pages for that lesson.
4. **Check it.** Paste the answer under the lesson and press Check. You see:
   - Problems that stop publishing (an id missing, a block never closed, too few words), with lines. "Copy a fix prompt" gives the AI the file and the problems, and asks it to fix only those.
   - The shape: how many portions, and which have no question to discuss.
   - The lesson as a member will see it.
5. **Publish.** It is on the page at once for every cohort that has the course. Lessons open week by week from the cohort's start date. To open one early, open it and press "Open now" on the page.
6. **Change it later.** "Copy the published text", change it (by hand or with the AI), paste, Check, Publish. Keep the ids: questions, notes and recordings hang on them. The checker lists any block you removed. Questions on it are kept, but have no paragraph to sit on.

**Every course ends with the publishing lesson** (owner, 2026-12-21). The planning prompt asks for it: each lesson's ship is a chapter of the member's own חיבור, and the last lesson's ship is the חיבור itself, gathered and published from Me → החיבור שלי. See `STRUCTURE.md` and `atlas/VISION_CHECK.md`.

After Publish, a cohort must have the course. For a new cohort, choose it in "Make a cohort". Adding a course to a cohort that already exists is not built yet.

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
