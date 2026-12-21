# Design

Reference images and exact HTML for the screens are in `design/`. Match them. Where a screen has no reference, build it from the same parts.

## The idea

A printed page in a busy workshop. White paper laid on a warm table, black ink, one yellow and one blue that always mean the same thing:

- **Yellow is the guide and "now".** The live paragraph, guide's notes, the main thing to do.
- **Blue is the members.** Questions, partners, crew progress.
- **Black is done and final.** Shipped cards, main buttons.
- **Red only means live and recording.**

Colour is never the only signal. A word always goes with it.

## Tokens

The live values are in `src/routes/layout.css` (design pass, 2026-12-21). In short:

```css
:root{
  --ink:#16150F; --ink-soft:#3A382F; --paper:#FFFFFF; --ground:#F4F2EA; --sunk:#EBE8DC;
  --rule:#E3DFD0; --rule-strong:#CBC6B1; --muted:#5F5C50;
  --guide:#FFCE1F; --guide-weak:#FFF3C4; --guide-deep:#7A5C00;
  --member:#2437D6; --member-weak:#E7EAFF;
  --live:#C7251B; --live-weak:#FDE8E6;
  --font-page:'Frank Ruhl Libre',serif;      /* lesson text and titles, Hebrew and Latin */
  --font-ui:'Rubik',system-ui,sans-serif;    /* everything else, Hebrew and Latin */
  /* type 13 14 16 18 21 26 32 42 · space 4 8 12 16 20 24 32 48 · --gutter 16 (phone) / 32 (computer) */
  --r-sm:8px; --r-btn:12px; --r-card:18px; --r-hero:24px; --r-pill:999px; --line:1px;
  --sh-1 (resting card) · --sh-2 (lifted, hover) · --sh-3 (sheets, toasts, menus)
  --fast:120ms; --mid:220ms; --slow:360ms; --ease-out:cubic-bezier(.16,1,.3,1);
}
```

Night version: in `layout.css`; text on yellow stays `#16150F` in both. Check every pair for 4.5:1.

## The look (design pass, 2026-12-21)

- **Ground and surfaces.** The page background is the warm ground. What you read and press sits on white surfaces with a soft shadow and round corners (cards 18 px, heroes 24 px). No black outlines: hairlines (`--rule`) and shadows separate things.
- **Now is a yellow card.** The one thing to do (Today, the front page, Me's record) is a yellow card with round corners and one black button.
- **Lists are grouped cards.** Rows inside a white card, a hairline between rows; the whole row is the link, with a chevron when it goes somewhere.
- **The lesson is a white page.** On a phone it is a sheet with round top corners; on a computer a centred page (44rem), or the middle of the three columns. Note and question tabs are tinted pills, quiet until opened.
- **Places.** Phone: a frosted bar, the place you are in a yellow pill. Computer: the yellow rail, the place you are in a white pill.
- **Sheets** rise from the bottom with a handle and a round close button; on a computer they float at the far side.
- **Toasts** are dark, with a mark; three at most, and many points at once become one toast.
- **Motion.** Moving between places cross-fades (view transitions); buttons press in; sheets and toasts rise. All off when the device asks for less motion.
- **Class names.** Never name a class after a Tailwind utility (`outline`, `hidden`, `contents`, `block`, `table`, `grid`): Tailwind styles it too. The outlined button's class is `edge`.

Host the two fonts with the app. Do not load them from another site.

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
