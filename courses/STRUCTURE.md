# The structure of a course

Every course and every lesson has the same shape, whoever writes it and whichever AI helps. The checker (`npm run course:check`, and the desk's Courses page) refuses what breaks the page, and points out what breaks the shape. The prompts that produce this shape are in `courses/PROMPTS.md`, and at the desk, filled in for each course.

Lessons are written in Hebrew. An English copy is optional and must have the same ids. **A course taught from an English book stays in English** (`language: en` in the outline), and the app around it stays in Hebrew (owner, 2026-12-22).

There are two kinds of lesson, in one format:

- **A chapter of a book.** The book's own text is the lesson, whole and unchanged: its sections, tables, case studies, exercises and review questions. People talk, solve and write around it. No tools and no games. See "A course from a book" at the end. The model is `courses/decentralized-investment-banking`.
- **A lesson written for the platform**, short, with something in the hands. The rest of this page describes it. The model for the tools is `courses/samples/` (written with AI, in no cohort, not listed at the desk).

## A course

A course is one outline (`course.yaml`) and one file per lesson.

```yaml
id: chochmat-hatzeruf          # small letters, digits, hyphens. Never changes.
title: חכמת הצירוף             # or { he: ..., en: ... }
field: write                   # the subject and its colour: stat, phys, econ, law, code, hist, write
weeks: 3                       # 1 to 52. Lessons open week by week from the cohort's start.
for: מי שרוצה להבין ...         # who it is for, and what they need (a laptop?)
ends_with: כל צוות מפרסם ...    # what exists at the end that did not exist before
teaches: קוראים, עושים ביד ...  # optional: the method, in one or two sentences
lessons:                       # one line per lesson, in order
  - { n: 1, week: 1, title: 'רל"א שערים', ship: מאגר ציבורי ש... }
  - { n: 2, week: 1, title: בניין המלים, ship: תוכנה ש... }
workshops:                     # optional: lessons that lead to one thing made together
  - { id: gates, title: השערים, makes: דף שמצייר את הלוחות, lessons: [1, 2] }
```

- **Workshops** (phase 19, `atlas/PATH.md`). `lessons` are lesson numbers; every lesson is in exactly one workshop, and the last one's `ship` is the workshop's work. Optional: `opensAfter` (how many tries open it; the first lesson's when not set), `evenings` (2), `seats` (6), `kind: lab` for a longer one with people from the field. With no `workshops`, each lesson is its own.
- **A try** is a portion of a lesson, up to its question to discuss. Its title stands on the member's path, so keep it short: two to four words.

- **Two lessons a week** is the usual pace. 3 to 8 weeks, the last week ending with the publishing lesson.
- Each lesson's `ship` is the one thing a member makes and shows: a page, a program, a written piece (an insight, a source sheet, an explanation of a passage, a translation), a recording. Something a partner can open and check. In a workshop of several lessons, the earlier lessons' `ship` is a small work: a few lines a partner reads and asks about, with no marks (2026-12-22). Keep it to what fits in a quarter of an hour, and make it lead to the workshop's.
- Lesson 1's ship starts the חיבור: a working title and the one question it will answer (owner, 2026-12-22, from `atlas/COMPETITIVE.md`). The last lesson publishes it.
- Every `ship` becomes a chapter of the member's own **חיבור**, their knowledge product (owner, 2026-12-21; `atlas/VISION_CHECK.md`). Write each one so it can stand as a chapter: titled, complete, in the member's own words or code.
- **The last lesson is the publishing lesson.** Its `ship` is the member's חיבור: they gather their shipped pieces in Me → החיבור שלי, give it a title and an opening, and publish it on the web and as a printed book. The lesson teaches how to write an opening and how to order chapters, from the course's own material.
- A value with a comma goes in quotes: `title: 'אחת, שתיים'`.
- `status` and `sources` per lesson are for the writer: `ready` (only needs our format), `adapt` (a source exists), `write` (no source yet).

## The face of a course

What someone sees before joining: on the front page, at `/c/<course>`, and in the row of courses inside. It is part of the outline, and the desk has a form for it ("הפנים של הקורס"). A course with no face, or with lessons still unwritten, is not on the shelf.

```yaml
face:
  order: 1                      # its place on the shelf
  question: כמה שווה ארגון שאין לו בעלים?     # up to 60 letters. The first thing anyone reads
  about: ...                    # two or three sentences, up to 420 letters
  hold: ספר המלצות לארגון אחד     # what is in hand at the end
  hold_line: ...                # and a line about it
  needs: ...                    # what one needs to know already
  hours: 4-6                    # hours a week, only when you know. Without it the page gives the reading time
  open: emergence/1-1-why-this-field-must-exist   # lesson id / section id: the one section anyone may read
  tone: full                    # full, pale or ink
  parts: { foundations: מיהו הלקוח }             # a line for each workshop
  drawing:                      # on a sheet of 342 by 190, in thick lines
    - line 46 M62 46V150        # a line: its width, then its way (an SVG path)
    - soft dots 7 M86 46H122    # dotted, in the second colour
    - amber dot 265 124 24      # a full circle: where, and how large
    - ring 134 96 58 20         # an empty one, and how thick
```

Written in Hebrew, also for a course in English. **The question is a real one**, that the course does answer, and not a slogan. **The drawing is the question drawn**: two or three thick lines and one amber dot, which is the thing to look at. Colours: `main` (when none is written), `soft`, `amber`, `ink`, `ground`. The open section should be good on its own, with no pictures, and not an overview.

## A lesson

One Markdown file: `lessons/01-the-231-gates.he.md`. Front matter, then the body.

````
---
id: the-231-gates       # never changes after publishing
course: chochmat-hatzeruf
n: 1
week: 1
title: רל"א שערים       # the same as in the outline
locale: he
minutes: 25             # reading time, without the work
status: draft           # draft, checked, taught
home: בחרו שתי אותיות. תראו לי ... # one question anyone at home can ask about the member's own work
sources: []             # the pages it came from
---

The opening: one to three short paragraphs. Why this lesson, and what we will make. {#why}

## The first portion's title {#p-first}

A paragraph to read. It stands on its own, because members ask about single paragraphs. {#rule}

::: guide {on=rule}
What the guide adds here: where people get stuck, what to draw.
:::

```python {#first-program}
print("every code block runs, and has an id")
```

::: show {#fold-paper}
What the guide does on the shared screen, step by step.
:::

::: discuss {#d-first}
A question for the two partners to talk over before the next portion.
:::

## The second portion's title {#p-second}

...

::: ship {#ship}
The one thing the member makes and shows, with how to check it.
:::

::: explain
- A question about the member's own work.
- Another one.
:::
````

### The shape

| Part | How many | What it is for |
|---|---|---|
| Opening | 1 to 3 paragraphs | Why, and what we will make |
| Portion (`## title {#id}`) | 3 to 6 | One step. Read together in the live session, or alone, one at a time |
| Paragraphs in a portion | 1 to 5 | Short, each on its own. Questions hang on them |
| `::: discuss` | one at the end of each portion | Partners talk it over before going on |
| `::: play {#id tool=...}` | at most one in a portion | The thing in your hands (below). Two or three sentences before it, the rest of the portion after it |
| `::: guide {on=id}` | where needed | What the guide adds beside one block. Only guides see it |
| `::: show {#id}` | optional | What the guide does on the shared screen |
| `::: source {#id} ספר יצירה ב, ד` | where the lesson reads a text | The words quoted, with what they quote. Empty, it is filled from the open library (Sefaria) at the desk and stored with the lesson. Members ask and note on it. Not counted in the words |
| Code, pictures | optional | Code runs and its output is pasted as printed. Pictures have words that describe them |
| `::: ship {#id}` | exactly one | The one thing to make and show |
| `::: explain` | exactly one, 2 or 3 questions | Asked about the member's own work, not definitions |

### The thing in your hands (phase 20)

A portion is a **try** on the member's path: 8 to 15 minutes, and it opens on something to do. The author picks one of five tools and fills in its fields; nothing is programmed. `still` is required in each: what the tool shows, in words, for a weak connection and for whoever cannot see it. `note` is optional: one quiet line under the result.

| Tool | What the hands do | Fields |
|---|---|---|
| `numbers` | Move one value on a line | `values` (those that stay), `move` (where the one that moves starts), `from`, `to`, `label` (what the slider moves), `show: [mean, median, below]` |
| `curve` | Turn one dial, watch a curve | `formula` in `x` and the dial `d`, `dial`, `from`, `to`, `start`, `step`, `x` and `y` (the size of the drawing), `xLabel`, `yLabel`, `show: top`, `top-at`, `reach` or `end`, `result` (words beside the large number) |
| `order` | Put cards in order | `cards`: 3 to 7, written in the right order. The page mixes them |
| `guess` | Commit, then see how the group split | `ask`, `choices` (2 to 5), `right` (the number of the right one; leave out when there is none). Until a person answers, neither the right one nor `still` is sent to them, so the text after it should not be needed to understand the question |
| `compare` | Mark where two things differ | `a`, `b` (their names), `rows: - [one says, the other says]`, `differ` (the rows that matter) |

```
::: play {#plank tool=numbers}
values: [7, 8, 9, 11, 12, 12, 13, 14, 16]
move: 52
from: 18
to: 60
label: השכר של האדם הכתום, באלפים
show: [mean, median, below]
still: הממוצע 15.4 והחציון 12. שמונה מתוך עשרה מתחת לממוצע.
:::
```

A formula knows numbers, `x`, `d`, `pi`, `+ - * / ^`, brackets, and `sin cos tan sqrt exp log log2 abs min max rad` (`rad(d)` turns degrees into what `sin` needs). Values with a comma or a colon go in quotes. There is a real example of each in `courses/samples`: `statistics` 2 (numbers), `physics` 1 (curve), `programming` 1 (order), `economics` 1 (guess), `history` 1 (compare).

### The pieces of a workshop (phase 21)

A workshop is a case that no one can solve alone. Each seat holds one **piece**: a table, a letter, a graph in words, a method. Write them in the workshop's last lesson, two or more, or none at all; four to six is a good table.

```
::: part {#numbers} המספרים עצמם
הכתבה אומרת: "המחירים קפצו". אף אחד אחר בשולחן לא ראה את הטבלה הזאת.

| חודש | עלייה באחוזים |
|---|---|
| ינואר | 0.4 |
:::
```

- After the id comes its short name, up to 40 letters. **Everyone sees the name; only the holder sees the words**, until the guide says it was told.
- One piece must not be enough, and together they must be. Each should make at least one other piece look different.
- The holder marks one thing in it: a cell of a table, a line of a list, or a paragraph. So write it in cells and short lines.
- A piece is never shown with the lesson, never printed, and not counted in the words.

### Rules the checker enforces

- Every paragraph, portion title, code block, picture, `show`, `discuss` and `ship` has an id: small letters, digits and hyphens, unique in the lesson. **Never change an id after publishing.** Questions, notes and recordings hang on it.
- At least 400 words of main text (paragraphs only; titles, notes, questions and code are extra). A lesson written for the platform keeps to 900; a chapter of a book has no upper limit.
- One `ship`, one `explain`.
- `## ` opens a portion. Inside it, headings are `### ` and `#### `, one line each, with an id.
- No HTML beyond `kbd`, `sub`, `sup`, `br`, `mark`. Links go to http, https or mailto.
- Pictures are in `lessons/img/`. A lesson pasted at the desk has no pictures yet.

The checker also lists portions with no question to discuss. That does not stop publishing.

### Voice

- Plain words, short sentences. A person who knows the subject, talking to one person.
- No "in this lesson we will". No hype, no jokes at the member's expense.
- Speak to everyone: plural imperative in Hebrew (בחרו, כתבו, הראו), no assumption of gender, age, job, background, religion or country (`atlas/PRODUCT.md`).
- Say member, guide, live session, cohort, crew. Never student, teacher, class, lecture, grade, certificate (`atlas/DESIGN.md`).
- Name no AI tool in the text (`courses/AI_TOOLS.md`).

## A course from a book

The way to do it, step by step: `.claude/skills/course-from-book/SKILL.md`. In short:

```
npm run book:new   -- <course> <repo>/<folder with the pages>    drafts course.yaml and book.yaml
npm run book:lay   -- <course>                                   writes the lessons
npm run book:draw  -- <course>                                   draws its diagrams, if it has any
npm run book:check -- <course> [--dates]                         nothing lost, nothing broken, what may have aged
```

Each takes the folder that holds the books as a last argument; without it, `reference/`. The converter reads GitBook and MkDocs, lays the text out and changes no word. After a course is published the lesson files are the source, because questions hang on their ids.

| In the book | In the course |
|---|---|
| Part, or a group of chapters | Workshop |
| Chapter | Lesson, marked `book: true` |
| Section, case study, exercise, review questions | Portion: a stop on the path, read on a page of its own |
| Heading inside a section | `### ` or `#### ` with an id |
| Box | `::: note {#id} Title`, `::: key` (the point to keep), `::: warn` (a mistake to avoid) |
| "Think About It", a review question | `::: discuss`: the pair writes one answer |
| Solution, hidden guidance | `::: reveal {#id} Full solution`: closed until it is opened |
| Formula | `\( x \)` in a sentence; a code block with the language `math` for one of its own. TeX |
| Diagram | A picture in `lessons/img/`, with its words as its description |
| Practice exercise | A portion with its full text; the lesson's `ship` points to it |
| List of sources at the end of a chapter | Under the last section, not a stop |
| Glossary, appendices | A lesson with `shelf: true` in the outline: on the course's list, never on the path, with nothing to make |

Tables stay tables: a column of figures lines up at its end, and a line in bold is a total. The id goes on a line of its own under a table or a list. `ship` and `explain` in `book.yaml` are the only words that may be written for the course; a number there means the chapter's own review question. `home` is optional.
