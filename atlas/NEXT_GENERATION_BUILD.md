# Building the next generation

The hand-off for part D of `prompts/18-next-generation.md`. The why is in `NEXT_GENERATION.md`. The target is `design/next/`: match it. This page says what to change, in what order, and what must stay true.

**For whoever builds this:** you do not need to redesign anything. Where the mockup and this page differ, the mockup wins on looks and this page wins on data. When something is missing from both, choose the simplest thing that keeps the rules in `CLAUDE.md`, and write the choice in `DECISIONS.md`.

---

## How to work

1. **One slice at a time**, in the order of the table below. Each slice ends with a working app, a commit and a push. A slice can ship without the ones after it.
2. **Read only what the slice names.** Open its mockup in a browser at 390 px and at 1280 px, day and night (`?day`, `?night`).
3. **Domain first** (pure functions and a few Vitest cases), then the server, then the screen.
4. **Walk the workflows** of that place in `WORKFLOWS.md` in the running app and update their state.
5. **Compare** your screen with the mockup's picture in `design/next/png/`, side by side. Fix what is worse.
6. `npm run check && npm test`. If a Firestore or Storage rule changed, or who may see something changed, run the `rules-auditor` agent.

| # | Slice | Size | Mockups |
|---|---|---|---|
| 0 | Look at today's app: pictures of every screen, for comparison | S | |
| 1 | Tokens, letters, the frame, the shared parts | M | `states`, `moments`, any |
| 2 | Today | S | `today`, `states` |
| 3 | The lesson: exact words, margins, live | L | `lesson`, `live`, `learn` |
| 4 | The pair: sealed lines, the clock, the knock | L | `pair`, `lesson`, `moments` |
| 5 | The Hall and the wall | M | `hall` |
| 6 | Build, the chapter, the ninety seconds | M | `build`, `chapter`, `explain` |
| 7 | The book: joining, Me, the published חיבור | M | `join`, `me`, `work` |
| 8 | הדף שלנו, on the screen and on paper | M | `daf` |
| 9 | The desk and the guide in the live room | L | `desk`, `guide-live` |
| 10 | The course studio, and the checker in Hebrew | M | `studio` |
| 11 | The front page and the shelf | S | `front`, `shelf` |
| 12 | The pencil: reading help, מה עלה השבוע, קושיה | M | `pair`, `desk`, `studio` |
| 13 | לצידך and הסיום | L | `corner`, `siyum` |

If cohort 1 starts before all of it is done, slices 1 to 4 and 7 are the ones that matter most. 12 and 13 can come while the cohort runs, and 13 must be ready before its last week.

---

## Slice 1: tokens, letters, frame, parts

### Tokens (`src/routes/layout.css`)

Copy the values of the two `:root` blocks in `design/next/next.css`. Names stay, except:

| Today | Becomes |
|---|---|
| `--rule-strong` | `--edge` for the edge of fields and buttons; `--rule` everywhere else |
| `--source`, `--source-edge` | gone: a source has no colour of its own, only ink lines above and below |
| `--ok` | gone: "done" is ink (`.mk.done`) |
| `--sh-1`, `--sh-2` | gone. `--sh-3` stays, for sheets and menus only |
| `--r-sm`, `--r-card`, `--r-hero` | `--r-paper` (2 px). `--r-btn` is 8 px |
| (new) | `--stroke` (highlighter behind text), `--pencil`, `--pencil-line`, `--stamp`, the eight cloths, `--w-page`, `--sweep`, `--bind` |

Keep old names as aliases of the new values until the last screen has moved (`--rule-strong: var(--edge)` and so on), so nothing breaks halfway. Delete the aliases in slice 11.

There is a test that checks every colour pair at 4.5:1, day and night. Update its list; do not loosen it.

### Letters

`npm i @fontsource-variable/frank-ruhl-libre @fontsource/ibm-plex-sans-hebrew @fontsource/ibm-plex-mono`, and remove `@fontsource/rubik` and `@fontsource/frank-ruhl-libre`. Import only Hebrew and Latin: the variable Frank Ruhl (one file for all weights), Plex 400 and 600, Mono 400. The variable package's family name is `'Frank Ruhl Libre Variable'`.

- Page text: `font-weight: var(--w-page)`. Titles 700, never 900 (900 is the mark "בונים" and chapter letters only).
- **Real gershayim:** in `src/lib/server/render.ts`, on text only (never inside code), a straight `"` between two Hebrew letters becomes `״`, and a straight `'` after a Hebrew letter becomes `׳`. Do it when drawing, not in the stored lesson. One function, with tests: `רל"א`, `דק'`, `"אל"`, an apostrophe in an English word.

### The frame (`src/lib/app/Shell.svelte`, `src/lib/ui/PlaceIcon.svelte`)

Markup and icons: `frame()` and `PLACES` in `design/next/next.js`. The rail takes the ground's colour and has words. The place you are in has a piece of tape at its edge. At the foot of the rail: where the partner is now (the Hall already knows it). The bottom bar disappears while recording an explanation and in the closing evening.

### Parts to write (`src/lib/ui/`)

| Part | From | Props |
|---|---|---|
| `Tape.svelte` | `tape()` in `next.js` | `n`, `sub`, `at`, `labels`, `cursor` (a window over one unit), `left` (a countdown: the case at the **left**, digits left to right, `direction="ltr"` on them), `parts` (the run of a session), `height`, `say` (one sentence for screen readers, required) |
| `Slip.svelte` | `.slip` | `sealed`, `by`, `initial`, children |
| `Pencil.svelte` | `.pencil` | `label` (always says a computer wrote it), children, actions |
| `Gloss.svelte` | `.gloss` | `side` (`guide` or `pen`), `on` (the opening words), `by`, `at` |
| `Spine.svelte`, `Cover.svelte` | `.spine`, `.cover` | `cloth`, `title`, `by`, `thick` |
| `Mark.svelte` | `.mk` | `state`: `done`, `half`, `none`, `pause`, with its word for screen readers |

`knock()` goes in `src/lib/app/knock.ts`. It must be allowed by a tap first (browsers are silent until one), respects "התראות ודפיקה" in Me, and is never the only sign.

### Traps

- **Less motion.** Today's rule gives everything `transition-duration: 0.01ms`. That makes every style change a transition, and anything measured right after it is measured too early (it broke the page of Talmud). Use `transition: none` and `animation: none`. Nothing in `src` waits for `transitionend` (checked 2026-12-22).
- **Tailwind names.** `outline`, `hidden`, `grid`, `block`, `table`, `contents`, `ring`, `container` and others get Tailwind's styles. The Hall mockup uses `.table`: rename it (`.board-top`).
- **Older Safari.** Put a plain value before every `color-mix()`, and `-webkit-` before `mask-image` and `box-decoration-break`.
- **Yellow on white** is 1.5:1: always with ink edges, or with a word.

---

## Data that is new

All of it goes through commands in `src/lib/domain`, with a needs function, an apply function and a parser, like the ones beside it. Texts are trimmed and have a limit.

| What | Where | Command | Who |
|---|---|---|---|
| **Exact words of a question** | `Question.on?: { words: string; nth: number }` (up to 160 characters; `nth` when the words come twice in the block) | `askQuestion` gets `on?` | A member of the cohort. The server refuses words that are not in the block's plain text |
| The same for a guide's note | `PageNote.on?`, and in lesson files `::: guide {on=rule words="…"}` | `savePageNote`, the parser | Guide; the checker |
| **Sealed lines** | `PairLine.mine?: Record<uid, { text; at }>` (up to 280), `said?` (300), `open?` (300). The old `text` reads as `said` | `sealPairLine { …, text }` once each; `writePairLine { …, said, open }` | A member of that pair. `writePairLine` is refused while the lines are closed |
| **The pencil's question** | `PairLine.pencil?: { quote; ask; at; state: 'asked' \| 'answered' \| 'open' \| 'off'; answer? }` | `savePencil` (server only), `answerPencil { …, state, answer? }` | The pair |
| **A chapter's claim and AI** | `Card.claim?` (140), `Card.aiNote?` (160), beside today's `aiUse` | `writePiece` gets them; also for cards with code | The card's owner |
| **A reader's sentence** | `Card.signs?: { uid; name; text; at }[]` (160 each) | `signChapter { key, text }` | Whoever read it, and the guide, once each. The label says it will be printed with their name |
| **Read and ask on the wall** | `Card.readBy?: string[]`, `Card.asks?: { uid; name; text; on?; at }[]` (at most 12) | `readChapter`, `askOnChapter` | Any member of the cohort, on a shipped card that is not theirs |
| **The book from day one** | `Work.cloth?: 'night' \| 'pine' \| 'wine' \| 'earth' \| 'plum' \| 'olive' \| 'slate' \| 'clay'`. The document is made when joining, with no title and no chapters | `chooseCloth { cohortId, cloth }`; `saveWork` keeps it | The member |
| **My name on the page** | `Member.nameOnPage?: boolean`, asked once, the first time a pair closes its joint line | `setNameOnPage` | The member. Refused for under 18, like `setNameInPrint` |
| **The run of a session** | `LiveSession.plan?: { minutes; kind: 'open' \| 'read' \| 'pairs' \| 'back' \| 'show' \| 'close'; blockId? }[]` | `setPlan`. With none, `planOf(lesson, minutes)` makes one | Guide |
| **What came up** | `LiveSession.brief?: { items: { head; say; blockId }[]; at }` | `saveBrief` (server only) | Guides read it |
| **The heart of the page** | `Block.heart?: true`, in lesson files `{#rule .heart}` | the parser | The owner. With none: the first source, or else the paragraph with the most questions |
| **Hard words** | `Block.help?: { word; plain }[]`, in lesson files `::: help {on=rule}` with lines `לנטות: לסטות` | the parser, the checker | The owner |
| **Where a source comes from** | `Block.from?: { version; license }`; the same in a written piece | the library look-up | Shown under every source and in every printed book |
| **The closing evening** | `LiveSession.kind?: 'closing'`, `order?: string[]`, `turn?: { uid; until }` | `planClosing`, `nextTurn` | Guide |
| **Coming to it** | `Support.coming?: true`; needs the `demo` share, which already exists | `sayComing` | The supporter |
| **The pencil's switch** | `Cohort.pencil?: true` | `setPencil` | Owner. Refused for a cohort under 18 |

### Three rules that need tests

1. **A sealed line never leaves the server.** `linesOpen(line, now, sessionStartedAt)` is pure: true when every member of the pair has written, or the session for that lesson has started, or 24 hours have passed since the first line. Until then the partner's browser and the guide's get only "written". `lineView` in `src/lib/server/lessons.ts` and the `lines` in `learn/[course]/[lesson]/events/+server.ts` are the only two ways out: both use it. Test: a partner, a guide and an outsider, before and after.
2. **Names on הדף שלנו and in print** only for members with `nameOnPage`, and never for a cohort under 18. Without it the line stays and says "זוג" or "מישהו מהמחזור".
3. **What a computer wrote is never printed, quoted or counted** until a person answered it. The query for the page and for print does not read `pencil` at all, except an answer a pair wrote.

---

## Slice 2: Today

- `src/routes/today/+page.svelte` (604 lines), `+page.server.ts`, `src/lib/domain/today.ts`. The logic stays: `stepsFor`, `nextStep`.
- **The thing itself:** one small part for each kind of step. `live`, `soon`, `page`: the lesson's title and its first paragraph (the server sends the first text block), who is already in the room, the button. `sentBack`: the guide's words. `explain`: the question. `read`: the chapter's title and claim. `build`, `take`: my chapter. `rest`, `away`: words only. All in `states.html`.
- **The week's tape:** seven days, a window over today, marks from `sessions` (red), the pair's fixed time (two blue dots), the card's due day (ink square). Under 1000 px only the time under each mark; above it also the word.
- "מחכה לכם": a partner's closed line waiting for mine (new, `linesWaiting`). "אחר כך": the next two things with a date. "אנשים": answers and questions, from today's notices.
- **Leaves this screen:** the crew bar, the four-step list, points. The crew goal moves to Build.
- **Words:** never a verb on one name (see "Words" below).

## Slice 3: the lesson

- `src/lib/app/lesson/LessonView.svelte` (1,002 lines): take out the two opening bands, the "לשאול" row under every paragraph and the tinted pills. Split it: `Page.svelte` (the rows and their margins, used again by the chapter and the public work), `LessonView` (what is special to a lesson).
- **Rows:** `.margins .row` in `next.css`: guide, text, members. Under 1100 px a note opens under its paragraph, toward its own side.
- **Marking words.** Listen to `selectionchange` inside a paragraph. On a phone show the bar above the bottom bar (`.askbar`), not a bubble by the words. On a computer, a button near them. With the keyboard: a button at the end of each paragraph, visible when it has focus, asks about the whole paragraph. A tap on a paragraph with no selection does the same.
- **Drawing marks:** the server gives each block's HTML; wrap the words after drawing by walking text nodes, so a mark can cross bold text. Words no longer in the block: the question falls back to the paragraph.
- **Live:** `src/lib/app/live/Live.svelte` (832 lines). The picture becomes `.face`. `liveBlockId` gets the highlighter (`.sweep`) and the word "עכשיו", with `aria-current="true"`. If the reader moved away: "רוני כבר בפסקה אחרת. לחזור לרוני". The chat, hands and questions become one column on a computer and a sheet on a phone. "מוקלט" stays on the screen whenever it is true.
- **Learn:** `src/routes/learn/+page.svelte`. The small picture of a page is three columns of lines whose heights come from the number of notes and questions.
- **Drawings:** inline a lesson's SVG and map its greys to tokens, so it lives at night. Give `![…](img/x.svg)` an optional second picture for phones.

## Slice 4: the pair

- `src/lib/domain/pairs.ts`, `PairLine.svelte` (146 lines), `RoomBar.svelte`, the pair room in the Hall.
- Four states, in this order: my line, open; mine closed and theirs not in; both open; the joint line. `pair.html?step=1` to `4`.
- A line can be a question or "what I don't understand": the label says so. It cannot be changed after closing. Someone without a partner this week: the line is simply theirs, open.
- **In a live session**, "לזוגות" already works (`sendToTables` with minutes). New: the pair's screen shows the question all the time, the tape counts down, `knock()` at the start and at the end.
- The guide's screen counts lines still missing and offers 10 minutes instead of 6 when more than a third are missing.
- Sound only: the room opens with the camera off. Today's buttons stay.

## Slice 5: the Hall and the wall

- `src/routes/hall/+page.svelte` (549 lines). My pair's table first, then the wall, then the other tables, then the talk.
- **The wall:** cards shipped in the last seven days in this cohort. Title, claim, writer. "קראתם 1 מתוך 2" counts `readBy` this week. Opening one shows the chapter as a page (`Page.svelte`), and any member can mark words and ask one question.
- **Who may read:** today a written piece is seen by its crew's board. A bound chapter is now open to the whole cohort. Say so where it is handed in: "אחרי שהפרק נכרך, כל המחזור יכול לקרוא אותו." Check `src/lib/server/board.ts` and run `rules-auditor`.

## Slice 6: Build, the chapter, the ninety seconds

- `src/routes/build/+page.svelte` (1,108 lines). My chapter first, then the crew in four lanes: כותבים, מראים, מסבירים, נכרך. The stages in the data do not change: `next` and `building` are both "כותבים"; `shipped` is "נכרך" for written work and "עלה לאוויר" for code.
- **No key on the screen** for written work. For code the key stays small, beside the branch name, because GitHub needs it. Notices and Today say the title, not the key: check every `{key}` in `he.ts`.
- **The chapter page** is new: `/build/[key]`, from what is now the card's sheet. GitHub's fields are folded, and appear only when the crew has a repository.
- **How to use AI well, said once:** in lesson 1's ship box and beside the chapter's AI note: "כל כלי מותר. בקשו ממנו להסביר, ואת השורה שלכם כתבו קודם לבד." (why: `NEXT_GENERATION.md`, section 1).
- A claim is asked for when handing in, one line. Without it the partner has nothing to check.
- `Explain.svelte` (428 lines): the member's side becomes a full page while recording. The guide's side moves to the desk (slice 9). For written work, choosing a place to ask about uses the same marking of words.

## Slice 7: the book

- **Joining** (`src/routes/join/[code]/`): the last step chooses a cloth. The document in `works` is made there. For members who joined before: made the first time they open Me, with a cloth chosen by their place in the list.
- **Me** (`src/routes/me/+page.svelte`, 569 lines): the book, the record, points as one line, settings as rows that open their own pages.
- **The published חיבור** (`src/routes/w/[link]/+page.svelte`): jacket, claim, contents, `signs` at the head of each chapter, and the last page: writer, readers, `aiUse` and `aiNote` for each chapter, sources with their version and licence. Print keeps all of it.
- The thickness of a book is shown only to its writer.

## Slice 8: הדף שלנו

- A new page, `/learn/[course]/[lesson]/daf`, and the same page for print. It exists from the end of the session.
- **The layout:** `daf()` in `next.js`. Three texts lie over one another, floats keep each off the others' places, and heights are measured, not estimated. Wait for the letters to load, then measure. Under 1000 px: the printed page in small, the source, then each voice on its own side.
- **What goes in:** in the middle, the heart. Inside: the guide's notes and page notes. Outside: answered or kept questions with their answers, then what pairs said and left open.
- If a margin is empty (a lesson nobody asked about), use two columns, and one if both are empty. Never print an empty margin.
- Two pages and more: break between paragraphs of the middle, not inside a margin. If that is hard, print more than one page as three plain columns, as `src/routes/print/[course]/+page.svelte` does today.

## Slice 9: the desk and the guide, live

- `src/routes/desk/+page.svelte` (777 lines) splits: the desk itself (three parts) and one page for each folded thing (`/desk/people`, `/desk/pairs`, `/desk/crews`, `/desk/live`, `/desk/print`, `/desk/reports`, `/desk/applications`). Every action that is there today must still have its button: go through the twelve sections one by one.
- **עכשיו** is one queue: explanations to hear, questions to choose, open questions on pages, reports, applications. Oldest first; reports always first.
- **המחזור:** a table of members by lessons, from cards. `desk.quiet` marks the row.
- **Live:** the big button is the next part of the plan. Tap a paragraph, then "לכאן, כולם".

## Slice 10: the studio and the checker

- `src/routes/desk/courses/[id]/+page.svelte` (342 lines). The preview becomes the page itself, with each problem in the place it is about, and what the last cohort said beside its paragraph (`src/routes/desk/summary/`). The raw text stays, folded under "הטקסט".
- **The checker speaks Hebrew.** `fail(line, '…')` in `src/lib/domain/lesson.ts` and the messages in `src/lib/server/authoring.ts` become `{ line, blockId?, key, vars }`, with the sentences in `he.ts` under `check.*`. Say what to do, not only what is wrong: "לחלק ״החיתוך״ אין שאלה לדיון. כתבו אחת, או בקשו הצעה." `npm run course:check` prints the Hebrew too.
- New warnings: letters under 11 px in a drawing at 350 px wide; a source with no version; a portion with no heart when there is no source.
- **Later, not now:** accepting AI text paragraph by paragraph. For now a whole draft is in pencil until it is published.

## Slice 11: the front page and the shelf

- `src/routes/+page.svelte`, `src/routes/library/+page.svelte`. The page on the front is the demo lesson's daf, marked "דוגמה", until the owner chooses a real one whose people all agreed.
- Dates, hours, the guide's name and places left come from the open cohort. No open cohort: the line is not there.
- "בית מלאכה" is not on these pages (rule 10).
- Delete the old token aliases.

## Slice 12: the pencil

- `src/lib/server/ai.ts` gets a second function beside `ask`, for short structured answers. **Load the `claude-api` skill first.** Low effort, a JSON answer checked against a shape, a limit of 15 seconds. On any failure: nothing is shown and nothing is logged with a member's words.
- Off until `Cohort.pencil` is on. The privacy page says, before that: which words are sent, to whom, that names are not sent, and that they may be kept for up to 30 days. The owner approves the sentence.
- **קושיה** (`POST /api/pencil/ask`): in goes the portion's text, the question, the two lines as A and B, and the joint line. Out comes `{ quote, ask }`. The server checks that `quote` is in the portion's plain text, letter for letter after normalising spaces and gershayim; if not, it is thrown away. One question for each joint line, ever. The prompt goes in `src/lib/config/prompts.ts`: one honest hard question that follows from the text, no praise, no answer, no more than 25 words, never about the people.
- **מה עלה השבוע** (a button at the desk): opened lines and questions, as A, B, C. Out: up to three `{ head, say, blockId }`. The server puts the names back. It never says who did not write.
- **Reading help** (in the studio): up to eight hard words, each with a plain meaning of at most six words. The owner sees them before publishing.
- **Measure the real cost** in the first week from the API's own numbers, and write it in `RUNBOOK.md`.

## Slice 13: לצידך and הסיום

- `src/lib/app/corner/WeekPage.svelte` (203 lines): one chapter with its first lines, the question to ask at home, the invitation. "נבוא" saves `coming`.
- **The closing evening** is a live session of a new kind. The guide sets the order (or "לערבב"). `nextTurn` puts a member's book on every screen, their own paragraph gets the highlighter as they scroll, three minutes on the tape, a knock, and the partner's name first in the queue.
- **Guests** get a room token that can only listen: no microphone, camera or data (`src/lib/server/livekit.ts` has the pattern). Only that session, only with `coming`, never for a cohort under 18. The number of guests is on every member's screen. Members are told a week before, and each can choose to show without a picture, or not to show. **Run `rules-auditor`.**
- After the last one, the books go up on the shelf (`#shelf` in `moments.html`), and the next cohort's date appears if there is one.

---

## Words

- Hebrew only, in `he.ts`. The words in the mockups are the words to use.
- **Never a verb on one name.** "עדן כתבו" sounds wrong and "עדן כתב" guesses. Build the sentence around a noun: "שורה מעדן", "שאלה מרוני", "אצל עדן, לקריאה", "ההסבר של יעל". Verbs written the same for everyone are fine: רואה, מחכה, עונה, רוצה. Two names or more take a plural verb.
- What a machine wrote always says so in the same line: "קושיה שכתב מחשב".
- A sentence about who can see something must be true in the code. When you change one, change the other.

## Staging's database

Not design, but the owner cannot try any of this without it. `/api/health` names the part that fails. The prompt of phase 18 lists it under the open issues: fix what code can, and write the owner's steps in Render in `RUNBOOK.md`, one button at a time. Do not deploy unless the owner says so.

## Done

- Every screen beside its mockup, phone and computer, day and night, and nothing worse than before.
- Every workflow in `WORKFLOWS.md` walked and marked, the new ones added: a line for two, the wall, the daf, the closing evening.
- `npm run check && npm test` pass, and the emulator tests for the three rules above.
- `DESIGN.md` rewritten to say what is now true, and `design/next/` kept as the target.
