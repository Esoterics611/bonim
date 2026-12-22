# Phase 20: the try

**Goal.** One idea on one screen, something in my hands, and it ends when I say it to my partner in one sentence.

**Rails.** Say the goal in one line before each step. Look at the picture before drawing. No AI in anything a student meets. No new Playwright tests. `main` is not touched.

Read: `atlas/PATH.md` sections 2, 4, 5, 6.3. Look at `design/path/try.png`. In the code: `src/lib/app/lesson/LessonView.svelte`, `src/lib/app/lesson/play/`, `PairLine.svelte`, `src/lib/domain/lesson.ts`, `pairs.ts`, `page.ts`, `courses/STRUCTURE.md`.

## Workflows

| # | Who | What | Where |
|---|---|---|---|
| T-M1 | Member | Open the try at "now": a title, two or three sentences, and a thing to move | `/path/[course]/[lesson]/[portion]` |
| T-M2 | Member | Use it with a finger, a mouse or the arrow keys, and see the result in large numbers | the try |
| T-M3 | Member | Read it in full with no script and no connection, with the result written out | the try |
| T-M4 | Member | Say it in one sentence. The circle fills, the line grows, my partner's sentence appears | the try |
| T-M5 | Member | With no partner now, write my own sentence and finish the same way | the try |
| T-M6 | Member | Ask on a paragraph, read answers, write a note | the try |
| T-M7 | Member | Commit to a guess, then see how the group split, as counts and never names | the `guess` tool |
| T-M8 | Member | Read the whole lesson in one go, and print it | "לקרוא ברצף" |
| T-G1 | Guide | See every sentence said at a stop, with names | the try, as a guide |
| T-O1 | Owner | Put a tool in a lesson file, see it in the preview at the desk, publish | Desk → קורסים |

## Steps

1. **The tool in the file.** A new block:

   ```
   ::: play {#plank tool=numbers}
   values: [7, 8, 9, 11, 12, 12, 13, 14, 16]
   move: 52
   from: 18
   to: 60
   show: [mean, median, below]
   still: הממוצע 15.4 והחציון 12. שמונה מתוך עשרה מתחת לממוצע.
   :::
   ```

   The checker knows each tool's fields, and `still` is required: it is what people see without script. At most one tool in a portion. Update `STRUCTURE.md` and the course prompts in the same step.
2. **The screen.** Match `try.png`. The page is one portion. `LessonView` stays for reading in one go; share its parts, do not copy them.
3. **`numbers`,** from the working `Plank.svelte`. **Stop and show the owner** the average that lies, on the phone.
4. **Closing it.** `Reading.tries` and the command `finishTry`, which also writes the pair's line when there is a pair. A portion's old `done` counts as finished tries, so nobody loses a place. The sentence shows to the partner and guides only.
5. **The other four tools:** `guess`, `order`, `curve`, `compare`. Each is one small component with a still picture, arrow keys, and one real try that uses it, in a different subject each time.
6. **`guess`** keeps each answer once per person and returns counts only, after the person has answered.
7. `saveReadingPlace` keeps the stop. The next try opens in one press, with its text already loaded.
8. The wheel of letters keeps its lesson through the same block, or stays as it is with a note in `DECISIONS.md`. It is one course's tool, not a sixth general one.

9. **The live site.** The hands-on tools show only with `npm run dev`, through the `import.meta.env.DEV` check in `play/index.ts`. Whatever replaces that file keeps the same check until the owner approves this screen, and says so in its report.

## Not in this phase

Recorded sentences, voices of others, sitting together at a try, workshops.

## Done when

A person can do four tries in four subjects on a phone, each under 15 minutes, and T-M1 to T-O1 work. With the network off, a try that was opened before still reads and works, and its sentence is sent later or the screen says plainly that it was not.
