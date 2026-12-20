---
name: course-from-repo
description: Turn one of the owner's existing repos or books into lessons for a course. Use when asked to write, adapt or extend a course or a lesson.
---

Work one lesson at a time. The owner approves each before the next.

1. Read the course's `course.yaml`, `courses/FORMAT.md` and the finished lesson `courses/build-with-ai/lessons/01-put-your-name-on-the-internet.md` for voice and length.
2. Open every source the lesson names in `reference/`. If one is missing, say so and stop. Never fill a gap from memory.
3. Decide the one thing the student will ship. Write that block first. Cut whatever does not help him ship it.
4. Write the lesson:
   - 400 to 900 words of main text. Short paragraphs, each standing on its own, because students ask about single paragraphs.
   - Teacher notes say what a person at the front of the room would add: where people get stuck, what to show.
   - Two or three explain questions about the student's own work, not about definitions.
   - Every command and code block must run. Run them. Paste what they really printed.
5. Check facts that can go stale (versions, prices, menus) against current official pages. List the links at the end of the front matter.
6. Remove anything from an employer or client. Remove names of real people unless they are public authors.
7. Set `status: draft`. Give the owner the lesson and three things you are least sure of.

Voice: a senior engineer talking to one person. Plain words. No hype, no jokes about the student, no "in this lesson we will".
