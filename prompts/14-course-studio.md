# Phase 14: the course studio

**Goal.** The owner makes a course with AI without leaving the desk: give the source, get an outline, write each lesson, read it as a member will, change it with one line, publish. The copy-and-paste path stays for any other AI tool.

Read: `courses/STRUCTURE.md`, `courses/PROMPTS.md`, `src/lib/config/prompts.ts`, `atlas/WORKFLOWS.md` (Phase 14).

## Steps

1. **The key.** The owner's Claude key is `ANTHROPIC_API_KEY` on the server (Render). Desk → מערכת says whether it is set. Nothing about it reaches the browser.
2. **Plan with AI.** Desk → Courses → New course: paste the source as text or attach a PDF or text file, press "Plan with AI". The planning prompt runs on the server; the outline lands in the outline box, already checked. Save as before.
3. **Write a lesson with AI.** On the course, a lesson's workbench: paste or attach that lesson's pages, press "Write with AI". The lesson prompt runs; the answer lands in the lesson box and is checked at once: problems, shape and the member's view.
4. **Change it with one line.** Under the lesson box: "what to change" and "Change with AI". The AI gets the file, the checker's problems and the line, and must keep every id. The answer is checked again. Publish as before.
5. **The closing lesson** is in every plan already (the planning prompt asks for the publishing lesson). Keep it so.

## Not in this phase

Storing the source with the course, a chat with the AI, writing all lessons in one press, pictures. One press, one answer, the owner reads it.

## Done when

The owner can walk the workflows in Phase 14 of `WORKFLOWS.md` on staging with a key set.
