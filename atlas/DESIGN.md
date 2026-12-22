# Design

**The look is the Path's: `atlas/PATH.md` section 7, with pictures in `design/path/`.** The live values are in `src/routes/layout.css`, and `src/lib/config/tokens.test.ts` checks that text reads on every colour, day and night. In short:

- One typeface, Rubik. Titles at 900, buttons at 700, reading at 17 to 19 px.
- Ink on white and pale grey. Black pills are the main thing to press.
- A colour for each field: numbers blue, physics orange, economics green, history violet, code amber, writing pink. Each has a pale (what is ahead) and the text that reads on it.
- Amber is also the guide and "now". Red-brown is only for live, recording and errors.
- Round shapes: circles for tries, capsules for workshops, pills for buttons, cards of 24 px. No shadows on what rests, no hairline boxes.
- Colour is never the only sign: a word goes with it.

The names `--guide`, `--member`, `--paper` and the rest are the same colours under the names the older screens use.

## Type

Page text 19 to 20 px, line height 1.6, 45 to 70 characters a line. Titles in the page font at weight 900, balanced. Interface 16 px (fields 16 px so phones do not zoom). Small labels 13 to 14 px, nothing under 12.5. Sentence case.

## Layout

- Phone: one column, five places in a bar at the bottom. During a live session, the bar becomes its controls.
- Computer: a yellow rail with the five places, the page, and during a live session a side panel with the guide, who is here, and chat.
- The page on a computer: guide's notes on the starting side, main text in the middle, questions on the far side. The two opening notes run across the top.
- The page on a phone: the main text only. Small yellow and blue tabs under a paragraph open its notes in place. Never a pop-up that hides the paragraph.
- Hebrew mirrors the layout, not code, numbers, times or the play button.

## Words

- Say what happened and what to do: "Push refused. Pull first, then push again."
- Buttons say what they do: "Join live", "Ask about this paragraph", "Sit down with Eden".
- No praise for trivial things. No exclamation marks. No "Oops".
- Hebrew is written by a Hebrew speaker, not translated word for word. The owner reads every Hebrew string before cohort 1.
- Names of things, in both languages, are in `src/lib/i18n`. Use: page, live session, card, crew, partner, hall, table, record, paused.

## Word list

Bonim is a network. Use these in copy and in the names we choose in code. The right-hand words do not appear in the product. Programming terms keep their meaning: a Python class, a CSS class, a TLS certificate.

| Say | Do not say |
|---|---|
| network, Bonim | academy, school, college, institute, program of study |
| member | student, pupil |
| guide | teacher, instructor, professor |
| live session | class, lecture |
| supporter, parent (or legal guardian), in your corner | emergency contact, sponsor, follower |
| join, take part | enroll, register, admissions |
| score, points | grade, mark, GPA |
| finished, shipped, record | graduate, degree, diploma, certificate, credits |

"Course", "lesson" and "cohort" are fine. Use "they" for a member. In Hebrew, prefer wording that speaks to everyone.

## Motion

To show where something went and that a press was felt: the page gliding to the guide's paragraph, a card moving a column, a cross-fade between places, a sheet rising. Short (120 to 360 ms). Off when the device asks for less motion.

## Every screen has four states

Empty, loading, working, failed. Write the words for all four. Text that was loaded once stays readable offline.

## Every press answers (owner, 2026-12-22)

Send with `act` or `send`, or wrap any other request in `working(...)` from `src/lib/app/press.ts`. The button pressed then shows that it is working and takes no second press. Do not build a separate sign for a screen.
