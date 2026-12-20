# Design

Reference images and exact HTML for the screens are in `design/`. Match them. Where a screen has no reference, build it from the same parts.

## The idea

A printed page in a busy workshop. White paper, black ink, one yellow and one blue that always mean the same thing:

- **Yellow is the guide and "now".** The live paragraph, guide's notes, the main thing to do.
- **Blue is the members.** Questions, partners, crew progress.
- **Black is done and final.** Shipped cards, main buttons.
- **Red only means live and recording.**

Colour is never the only signal. A word always goes with it.

## Tokens

```css
:root{
  --ink:#16150F; --paper:#FFFFFF; --ground:#F6F5EF; --rule:#DDDACB; --muted:#5C594D;
  --guide:#FFCE1F; --guide-weak:#FFF3C2;
  --member:#2437D6; --member-weak:#E6E9FF;
  --live:#C7251B;
  --font-page:'Frank Ruhl Libre',serif;      /* lesson text and titles, Hebrew and Latin */
  --font-ui:'Rubik',system-ui,sans-serif;    /* everything else, Hebrew and Latin */
  --r-card:12px; --r-btn:10px; --line:1.5px;
}
```

Night version: `--paper:#1B1A14; --ink:#F4F1E4; --ground:#24221A; --rule:#3B382C; --muted:#B5B09C; --member:#8F9BFF; --member-weak:#23284F; --guide-weak:#3A3210`. Text on yellow stays `#16150F` in both. Check every pair for 4.5:1.

Host the two fonts with the app. Do not load them from another site.

## Type

Page text 19 to 21 px, line height about 1.48, 45 to 70 characters a line. Titles in the page font at weight 900. Interface 15 px. Nothing under 13 px. Sentence case.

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

Only to show where something went: the page gliding to the guide's paragraph, a card moving a column. Off when the device asks for less motion.

## Every screen has four states

Empty, loading, working, failed. Write the words for all four. Text that was loaded once stays readable offline.
