# Phase 19: the line

**Goal.** My own path, worked out from the real data, on the phone and on the computer, in the new look, and I can bend it.

**Rails.** Say the goal in one line before each step. Look at the picture before drawing. No AI in anything a student meets. No new Playwright tests. `main` is not touched.

Read: `atlas/PATH.md` sections 2, 3, 5, 6.1, 6.2, 6.10, 7, 10. Look at `design/path/home.png`, `bend.png`, `desktop.png`. In the code: `src/lib/domain/today.ts` (`stepsFor`, `nextStep`), `src/routes/today/+page.server.ts` (it already reads nearly everything the path needs), `src/lib/domain/course.ts`, `src/lib/app/Shell.svelte`.

## Workflows

| # | Who | What | Where |
|---|---|---|---|
| P-M1 | Member | Open the app and land on my path: what is behind me, one thing now, what it opens | `/path` |
| P-M2 | Member | Press the one button and arrive at the right place: a live evening, work sent back, an explanation, my partner's draft, or the next try | `/path` |
| P-M3 | Member | Scroll up to the future and down to the past; open a past stop to read it again | `/path` |
| P-M4 | Member | Press "משהו אחר", bring a field or a workshop in, see the path redraw and read what moved, save | `/path/bend` |
| P-M5 | Member | Do the same with the keyboard, and with a menu on the phone: earlier, later, take off | `/path/bend` |
| P-M6 | Member | Pause and come back. The path waits, pale, with no dates | `/path` |
| P-M7 | Member | See my partner's line beside mine, and where we touch | `/path`, computer |
| P-M8 | Member | On my first day, see one circle and one button | `/path` |
| P-G1 | Guide | Open a member's path from the desk, as they see it, read only | Desk → a person |
| P-O1 | Owner | Give a course its field and group its lessons into workshops in `course.yaml`; the checker says what is wrong | `npm run course:check`, Desk → קורסים |

## Steps

1. **The look.** Add the field, pale, ink and night tokens of section 7 to `layout.css` beside the old ones, each pair to `tokens.test.ts`. Rubik 500 and 900. Do not restyle old screens.
2. **The outline.** `field` and `workshops` in `course.yaml`, parsed and checked in `course.ts`. Missing `workshops`: each lesson with a ship is its own workshop. Give the courses in the repo a field. Make the statistics course and one other real enough that the demo cohort has two fields.
3. **The rule.** `src/lib/domain/path.ts`: `triesOf(lesson)`, `workshopsOf(course)`, `pathOf(input)`, `bend(order, change)` returning the new order and what moved. Pure. Write its unit tests first: first day, mid-workshop, live now, sent back, away, one course, two courses, left a workshop, everything finished.
4. **What I chose.** `cohorts/{c}/paths/{uid}`, the command `setPath`, a rule that only that member and guides read it, and its two tests.
5. **The drawing.** `src/lib/app/path/draw.ts` turns stops into shapes, for the phone (up) and the computer (right to left), with the measures of section 7. `PathLine.svelte` draws them as SVG on the server, with the real links beside it as an ordered list. No script is needed to see it.
6. **Home on the phone.** Match `home.png`. **Stop and show the owner.**
7. **Bend**, then **Home on the computer** with the partner's line, then pausing, the first day, and the empty and no-connection states.
8. **The way in.** The three places as the black pill and the top bar. `/today` sends people to `/path`. מי כאן opens the hall and מה שיצרתי opens Me until phases 22 and 23. Learn and Build stay reachable from a stop.
9. The demo cohort: members at different points, so every state can be seen (Noam mid-workshop, Eden with work sent back, Dani away, someone on the first day).

A stop opens today's screens for now: a try opens the lesson at its portion, a workshop opens its card.

## Not in this phase

The new try screen, seats and pieces, voices, tables at stops, the desk's all-paths view.

## Done when

P-M1 to P-M8, P-G1 and P-O1 work in the running app. Home reads in full with script off. It has been opened on one real phone, or the report says it was not.
