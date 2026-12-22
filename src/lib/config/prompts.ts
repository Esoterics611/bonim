// The prompts for making a course with any AI tool (courses/PROMPTS.md). The desk fills them
// in for a course and a lesson, and the owner pastes them into the AI with the source material.
// They ask for exactly the shape in courses/STRUCTURE.md, so every course comes out the same.

import type { Course } from '#lib/domain/types.ts';

const ABOUT = `Bonim is an online network where people learn by building. Members work in pairs and in crews of about four. A lesson is a short text that members read portion by portion, together in a live session with a guide or alone, and after each portion the two partners talk it over. Every lesson ends with one real thing each member makes and shows (the "ship"), and a few questions where they explain their own work.`;

const VOICE = `Voice:
- Write in Hebrew. Plain words, short sentences: a person who knows the subject, talking to one person.
- Speak to everyone: plural imperative (בחרו, כתבו, הראו). Assume nothing about the reader's gender, age, job, background, religion or country.
- Say חברים וחברות (members), מנחה (guide), מפגש חי (live session), מחזור (cohort), צוות (crew). Never say student, teacher, class, lecture, school, grade or certificate, in any language (תלמיד, מורה, כיתה, הרצאה, בית ספר, ציון, תעודה).
- No "in this lesson we will". No hype. No jokes at the reader's expense. Name no AI product in the text.
- Use only what the source says, or what you are sure of. If the source does not cover something the lesson needs, write [CHECK: what is missing] in the text instead of inventing it.`;

/** Ask the AI for a course outline, from source material the owner attaches. */
export function planCoursePrompt(): string {
	return `${ABOUT}

I am attaching the source material for a new course (a book, notes, a repository, or pages). Read all of it first. Then plan the course.

Answer with the course outline only: YAML in exactly this shape, and nothing before or after it.

id: a-short-english-id-with-hyphens
title: the course title in Hebrew
field: one of stat (statistics, mathematics), phys (physics, engineering), econ (economics, business), law (law, regulation), code (programming), hist (history, society), write (writing, language, texts)
weeks: 4
for: who it is for and what they need, in Hebrew, one or two sentences
ends_with: what exists at the end that did not exist before, in Hebrew, one sentence
teaches: the method in one or two sentences, in Hebrew
lessons:
  - { n: 1, week: 1, title: lesson title in Hebrew, ship: the one thing each member makes and shows, in Hebrew }
  - { n: 2, week: 1, title: ..., ship: ... }
workshops:
  - { id: a-short-english-id, title: workshop title in Hebrew, makes: the thing in your hand at the end, in Hebrew, lessons: [1, 2] }

Rules:
- 3 to 8 weeks, usually two lessons a week. Follow the order of the source, from the easy to the hard.
- Each lesson covers what a person can read in about 25 minutes and then build in an evening.
- Each ship is something concrete a partner can open and check: a page, a program, a written piece (an insight, a source sheet, an explanation of a passage, a translation), a drawing, a recording. Not "understand X". Each one becomes a chapter of the member's own חיבור, so each must stand on its own.
- Lesson 1's ship starts the חיבור: a working title and the one question it will answer, in a few lines, so every later ship is a chapter toward it.
- The last lesson is the publishing lesson: its ship is the member's חיבור, their shipped pieces gathered with a title and an opening, published on the web and as a printed book.
- Group the lessons into workshops of one to three lessons that lead to one thing made together. Every lesson is in exactly one, and the ship of a workshop's last lesson is its work.
- Put any value that contains a comma or a colon in single quotes.

${VOICE}`;
}

/** Ask the AI for one lesson of a course, in the lesson format. */
export function writeLessonPrompt(course: Course, n: number): string {
	const lesson = course.lessons.find((l) => l.n === n);
	if (!lesson) return '';
	const outline = course.lessons.map((l) => `${l.n}. (week ${l.week}) ${l.title}. Ship: ${l.ship}`).join('\n');
	return `${ABOUT}

The course: ${course.title.he}
Who it is for: ${course.for ?? ''}
It ends with: ${course.endsWith ?? ''}
${course.teaches ? `How it teaches: ${course.teaches}\n` : ''}
All its lessons:
${outline}

Write lesson ${n}: "${lesson.title}" (week ${lesson.week}).
Its ship: ${lesson.ship}

I am attaching the source pages for this lesson. Use them, and only them, for facts.

Answer with the lesson file only: Markdown in exactly this shape, and nothing before or after it.

---
id: a-short-english-id-with-hyphens
course: ${course.id}
n: ${n}
week: ${lesson.week}
title: ${lesson.title}
locale: he
minutes: 25
status: draft
home: one question anyone at home, with no knowledge of the subject, could ask the member about their own work
sources: []
---

An opening of one to three short paragraphs: why this lesson, and what we will make. {#why}

## The first portion's title {#p-first}

Two or three sentences that say what is in front of the reader and what to do with it. {#lead-first}

::: play {#play-first tool=guess}
ask: a question the reader commits to before reading on
choices: [one answer, another answer, 'a third, with a comma']
right: 2
still: 'what the answer is and why, in one or two sentences'
:::

A short paragraph that stands on its own. {#some-id}

Another short paragraph. {#another-id}

::: source {#src-first} תניא, ליקוטי אמרים א
The exact words of the passage the members read here, as in the source pages.
:::

::: guide {on=some-id}
What a guide at the front would add beside that paragraph: where people get stuck, what to draw or show.
:::

::: discuss {#d-first}
A question for the two partners to talk over before the next portion: a real dispute, two readings or two choices that can both be defended, so the partners have something to argue. Not a quiz.
:::

## The second portion's title {#p-second}

...

::: part {#piece-one} the piece's short name
Only in the last lesson of a workshop, and only if you were asked for pieces. A document from the case (a table, a letter, a list of facts) that only one person at the table will see.
:::

::: part {#piece-two} another name
A second document, which changes how the first one looks.
:::

::: ship {#ship}
The one thing each member makes and shows, and how a partner checks it. The same as the ship above, in more detail.
:::

::: explain
- A question about the member's own work.
- Another one.
:::

Rules for the file:
- 3 to 6 portions. Each starts with a line "## title {#p-...}" and ends with one "::: discuss {#d-...}" block.
- Each portion has 1 to 5 short paragraphs. Every paragraph ends with its own id in braces: {#some-id}. Ids are small English letters, digits and hyphens, unique in the file.
- Portion titles are short, two to four words: they stand on the member's path.
- At most one tool in a portion ("::: play {#id tool=...}"), and at least one in the lesson. Choose the tool that lets the hands find the idea before the text explains it. The fields are YAML; quote any value with a comma or a colon. "still" is required and says in words what the tool shows. The five tools:
  - numbers: values: [list that stays], move: start of the one that moves, from:, to:, label:, show: [mean, median, below]
  - curve: formula: in x and the dial d (numbers, + - * / ^, sin cos tan sqrt exp log abs min max, rad(d) for degrees), dial: its name, from:, to:, start:, step:, x: width, y: height, xLabel:, yLabel:, show: top or top-at or reach or end, result: words beside the number
  - order: cards: a list of 3 to 7, in the right order
  - guess: ask:, choices: [2 to 5], right: number of the right one (leave out if there is none)
  - compare: a: name, b: name, rows: a list of [what one says, what the other says], differ: [numbers of the rows that matter]
- Check every number the tool will show against the text.
- 400 to 900 words in the paragraphs. Titles, notes, questions and code do not count.
- Guide notes ("::: guide {on=id}") hang on a paragraph or code block above them. Two or three in the lesson is enough.
- When the lesson reads a text (a verse, a mishnah, a chapter of Tanya or Sefer Yetzirah), quote it in a "::: source {#id} reference" block, with the reference in Hebrew as a library would name it (תניא, ליקוטי אמרים א; ספר יצירה ב, ד). Copy the words exactly from the source pages; if they are not in the pages, leave the block empty and the open library will fill it. Then explain it in your own paragraphs. Source words do not count toward the 400 to 900.
- Pieces ("::: part {#id} name"): none, or two to six. No single piece is enough to answer the case, and all of them together are. Write them as tables, lists and short paragraphs, because the holder marks one cell or line. Never repeat a piece's facts in the paragraphs of the lesson.
- Optional: "::: show {#id}" for what the guide does on the shared screen, step by step.
- Code goes in fenced blocks with a language and an id: \`\`\`python {#first-program}. Code must run. If you show its output, put it in a \`\`\`text {#...-output} block, exactly as it prints.
- Exactly one "::: ship {#ship}" and one "::: explain" with 2 or 3 questions, at the end.
- Only "## " headings. No other headings, no HTML, no pictures.

${VOICE}`;
}

/** Ask the AI to fix what the checker found, and to make the owner's one-line change if there is one, keeping every id. */
export function fixLessonPrompt(source: string, problems: string[], change = ''): string {
	const asks = [
		...(change.trim() ? [`Make this change: ${change.trim()}`] : []),
		...(problems.length ? [`Fix these problems (line numbers are in the file below):\n${problems.map((p) => `- ${p}`).join('\n')}`] : [])
	];
	return `Change this lesson file only as asked below. Keep every id that is already there, keep the lesson format, and change nothing else. Answer with the whole file and nothing else.

${asks.join('\n\n')}

${VOICE}

The file:

${source}`;
}
