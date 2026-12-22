# The Path (המסלול): design document

Written 2026-12-22 for the owner and for the sessions that build it. It says what the experience is, how every screen behaves, and where it sits on the code that already runs. The pictures are in `design/path/` (`.png` to look at, `.html` for exact sizes and colours). The build is in `prompts/19` to `prompts/24`; start from `prompts/PATH-START.md`.

**Status:** designed, not built. The owner's yes opens phase 19.

## 1. The mission

A next-generation learning experience for our school, for academic subjects of every kind, on the functionality the app already has.

**The idea in one sentence.** You draw your own route through many subjects and can bend it any day; short tries open workshops, every workshop ends in something you made and explained aloud, and the route behind you is your portfolio.

**It is led by TUMO** (owner, 2026-12-22): a visible personal path, tries that open workshops, making instead of grades, and freedom to leave without a penalty. TUMO is weak at two things, and there we add our own: thinking aloud with people, and proving it without help. From the other schools in the report (`atlas/research/schools-report-2026-12-22.md`) we bring in:

| From | What comes into the Path | Where |
|---|---|---|
| The Case (Dreamscape, Aalborg) | Every seat in a workshop holds a different piece; only together is it solved | Workshop, my piece |
| 42 | The one who is picked explains for the whole team | Workshop evening |
| Recurse Center | You see who is here, and you can sit beside them in silence | Who is here |
| Minerva | An evening is a running order, and everyone does something every few minutes | Workshop evening |
| Schoolhouse, Khan World School | Explaining aloud is the proof, and it helps the next person | Explain |
| High Tech High | The end is an open night with guests | Open night |
| Math Academy | One right next step, always | Home |

**There is no AI in anything a student meets** (owner, 2026-12-22). No tutor, no marking, no generated text, no suggestions written by a model. The order of the path comes from plain rules (section 5). The owner's own tool for writing courses stays at the desk as it is.

## 2. Principles, to settle any doubt

1. **One thing now.** The home shows one try and one button. Everything else is quieter.
2. **Hands before text.** A try opens on something to move, sort, guess or hear. The text follows.
3. **Nothing is ever lost.** Bending the path, leaving a workshop, pausing: what is behind you stays yours, in full colour.
4. **A person at every stop.** A partner hears your sentence, a team holds the other pieces, a guide is walking around.
5. **Proof is your voice.** A try closes with a sentence, a workshop with ninety seconds and no notes.
6. **No clock punishes.** No streaks, no minutes, no ranking, no red "late". Dates exist only where people meet.
7. **Ten minutes counts.** A try fits a bus ride and works on a weak connection.
8. **True on one course.** Everything must make sense with one course and twelve people, and get better with more.

## 3. The words

The interface speaks Hebrew. These are the names; use them everywhere, in code as in the text.

| Hebrew | In code | What it is |
|---|---|---|
| המסלול | path | My route: stops behind me, one now, some ahead |
| תחנה | stop | Anything on the path: a try or a workshop |
| ניסיון | try | One idea in 8 to 15 minutes, alone or beside someone |
| סדנה | workshop | Two or more live evenings, a team, and one thing made |
| מעבדה פתוחה | lab | A longer workshop with people from the field, opened by a finished workshop |
| תחום | field | A subject, with its colour |
| כיסא | seat | My place in a workshop's team |
| חלק | part | The piece of the story only my seat holds |
| להסביר בלי דפים | explain | Ninety seconds aloud, no notes |
| לשנות כיוון | bend | Change what comes next |
| מה שיצרתי | made | Everything behind me that I made |
| מי כאן | here | Who is in now, and where |
| ערב פתוח | open night | Guests walk along the finished paths |
| מנחה | guide | The teacher |

Hebrew copy speaks to everyone: infinitives and plurals, never a gender. "להתחיל", "לשבת איתם", not "התחל".

## 4. How it runs

### The loop

1. **Try.** One idea, in your hands. It ends when you say it in one sentence to your partner.
2. **Sit.** A few tries open a workshop. You take a seat and get a piece nobody else has.
3. **Make.** Live evenings and the days between them. Others look at your draft and pin what they think.
4. **Explain.** Ninety seconds, no notes. A guide or your partner listens. The capsule fills with colour.
5. **Choose.** The path offers what comes next. You keep it or bend it.

### A student's whole day (a Tuesday, Noam)

| When | What happens | Screen |
|---|---|---|
| 07:50, on a bus | The path opens where it was left. One blue circle glows: "הממוצע שמשקר", 12 minutes. Noam drags one salary and watches the average run away while the median stays | Home, Try |
| 08:03 | One sentence to Gal: "הממוצע הולך אחרי מי שרחוק". The circle fills. The workshop above it opens | Try |
| 12:30, a break | A question about guessing machines will not go away. Noam presses תכנות and sees the path redraw: two yellow tries come in, the statistics workshop moves by a week. It looks right. Saved | Bend |
| 18:40 | A seat in "נתונים שמשקרים", between Eden and Shaked. Noam's piece: the table of real numbers. Nobody else can see it | Workshop, My piece |
| 20:00 | The workshop evening. Everyone tells their piece without showing it. Shaked's draft goes on the table for eight minutes, and three people pin a note | Evening |
| 20:45 | Stuck on an axis. A hand goes up; Ronnie, who is walking around, sits down for three minutes | Who is here |
| 21:10 | "להסביר לגל, בלי דפים." The first go falls apart after 20 seconds. Again, no cost. The second holds | Explain |
| 21:20 | The bridge from last month got a question from Eden, who heard Noam's explanation at that stop. One line back, and the phone goes away | Home |

Someone else's day is one try at midnight with the sound off. Both are full days.

### The week

There is no "week's homework". There are **evenings** (each workshop's own days, usually two a week) and **a pair time** (already in the app: the weekly half hour partners set). The path shows both. Around them, everyone moves at their own pace.

### The finish

A course ends when its workshops are made and explained. Then: the works gather into the member's own book (the חיבור, as today), the path prints as one long folding strip, and the cohort holds an **open night**.

## 5. What a path is made of (the model)

**Most of the path is worked out, not stored.** That keeps one truth and little to break.

### Mapped onto what exists

| In the Path | On the code today | Change |
|---|---|---|
| Try | A **portion** of a lesson (`portion` block to the next one), ending at its `discuss` block | None to the lesson files. New: `triesOf(lesson)` splits it |
| The thing in your hands | `src/lib/app/lesson/play/` (an unapproved experiment until now) | Becomes part of the lesson file (phase 20) |
| The sentence that closes a try | `PairLine` (`writePairLine`), the line under a discussion question | A try is done when I wrote or changed the line, or wrote my own when I have no partner |
| Workshop | A lesson's `ship`, its live sessions, its cards | New: `Workshop`, which groups them |
| Workshop's work | `Card`, its written `piece` or pull request, `Review`, `Explanation`, `Score` | Kept. New: several people's notes on a draft |
| Team | `Crew` | A workshop has its own crew (below) |
| Evening | `LiveSession` | New: a running order on it |
| Who is here | `Presence.where`, a path of the page, and `table` | No new rule needed to know who is at a try: `where` already holds the page's address |
| Sitting together | Hall tables (`open-…`, `crew-…`, `pair-…`, `quiet`, `office-…`) | New table name `try-…` |
| Guide walking around | Office hours (`openOfficeHours`) | Same command, new words. New: a hand raised from any screen |
| Made | Shipped cards, the record, the חיבור, the library | New screen over the same data |

### New data

```ts
/** On Course, in course.yaml. */
field: Field;                      // 'stat' | 'phys' | 'econ' | 'code' | 'hist' | 'write' | 'mind' | 'arts'
workshops?: {                      // none: each lesson with a ship is its own workshop
  id: string; title: string;
  makes: string;                   // the thing in your hand at the end, one line
  lessons: string[];               // lesson ids, in order. The last one's ship is the work
  opensAfter?: number;             // how many of its tries open the seat. Default: the first lesson's
  evenings?: number;               // default 2
  seats?: number;                  // default 6
  kind?: 'workshop' | 'lab';
}[];

/** cohorts/{c}/paths/{uid}. Only what the member chose. That member and guides read it. */
interface PathChoice {
  userId: string;
  order: string[];                 // workshop keys `${courseId}/${workshopId}`, in the order wanted
  left?: Record<string, string>;   // workshop key -> when they got up from it
  changedAt: string;
}

/** On Reading. */
tries?: Record<string, { at: string; said?: string }>;   // `${courseId}/${lessonId}/${portionId}`

/** cohorts/{c}/workshops/{id}: one running of a workshop. */
interface Workshop {
  id: string; key: string;         // `${courseId}/${workshopId}`
  guideId: string;
  crewId: string;                  // the crew made for it
  seats: number;
  memberIds: string[];
  parts?: Record<string, string>;  // part id -> uid
  told?: Record<string, string>;   // part id -> when it was told
  evenings: string[];              // live session ids
  state: 'open' | 'running' | 'done';
  startsOn?: string;
}

/** On LiveSession. */
plan?: { title: string; minutes: number; kind: 'open' | 'pairs' | 'table' | 'explain' | 'close' }[];
planAt?: number;                   // which one is on now
onTable?: { cardKey: string; until: string };  // whose draft everyone is looking at

/** On Card. */
notes?: { by: string; kind: 'works' | 'question' | 'idea'; text: string; at: string }[];

/** cohorts/{c}/voices/{id}: an explanation left at a stop, by choice. */
interface Voice {
  id: string; userId: string; stop: string;   // the try's or workshop's key
  audioPath: string; seconds: number; at: string;
  keep: 'cohort' | 'course';       // course: later cohorts may hear it too
}

/** cohorts/{c}/hands/{uid} */
interface Hand { userId: string; at: string; where: string; text?: string }

/** cohorts/{c}/nights/{id} */
interface OpenNight { id: string; title: string; startsAt: string; endsAt: string; works: string[]; state: 'planned' | 'open' | 'done' }
```

**A crew for each workshop.** Cards, repositories and tables all hang on `crewId`, so a workshop makes a real `Crew` with `workshopId` set. A member's own `crewId` (the home crew) stays. The server's board view picks a guide's crew by id and a member's by `me.crewId`; it must also accept the crew of any workshop they sit in. A cohort with no workshops runs exactly as before.

### How the path is worked out

`pathOf(input): Stop[]` in `src/lib/domain/path.ts`, pure, with the time passed in.

1. **Behind me.** Tries I finished, by time. Workshops whose card is shipped, at the time it shipped.
2. **Now.** The first that is true, the same order Today uses (`stepsFor` in `today.ts`): a workshop evening live now, one within the hour, my work sent back, an explanation waiting for me, my partner's draft waiting for me, the first unfinished try of the first workshop in my order, and then the thing I am making in it.
3. **Ahead.** The rest of that workshop's tries, its capsule, then the next workshops in my order. Show three workshops at most, and a lab as a dashed end.
4. **Default order.** The course's own order. With several courses: finish the workshop I am in, then alternate fields.
5. **A workshop opens** when `opensAfter` of its tries are done. A guide can open it early for someone.
6. **Bending** changes `order` and nothing else. The function also returns what moved, so the screen can say it in one line.
7. **Leaving** frees the seat, gives the card back, and rounds off the line. The capsule stays half filled and can be entered again next time it runs.
8. **Away.** While paused, nothing ahead has a date, and the "now" stop is a quiet one: "המסלול מחכה".

A stop: `{ kind: 'try' | 'workshop' | 'lab', key, field, title, minutes?, state: 'past' | 'now' | 'next', open: boolean, at?, evening?, cardKey?, with: string[] }`.

## 6. The screens

Three places instead of five: **המסלול**, **מי כאן**, **מה שיצרתי**. Guides also have the desk. On a phone they are a black pill at the bottom; on a computer, buttons in the top bar.

Every screen has its four states (`atlas/DESIGN.md`): loading (the shape in pale colour, no spinner), empty, error (one sentence and a button), and no connection (what is saved still works).

### 6.1 Home: the path (`design/path/home.png`) `/path`

- **For:** knowing the one thing to do, and seeing yourself move.
- **Layout.** The future rises above, the present is a dotted line with a black tag "עכשיו", the past goes down behind the sheet. The page opens with "now" about 55% down. Scroll up for the future, down for everything behind you.
- **The sheet** at the bottom has the field's colour: what kind of step, its title, one white button, and "משהו אחר", which opens Bend.
- **At the now line:** the faces of whoever is at the same stop. A tap opens Who is here.
- **On a stop:** a tap opens it. A past try reopens to read. A closed workshop opens its door and says what is missing.
- **Header:** the day, "ערב טוב, נועם", and הפסקה (one tap, as today).
- **Notices** (an answer, a draft sent back, someone used my explanation) appear as one small card above the sheet, newest first, a tap each.
- **Empty (first day):** one circle and one line up to a dashed capsule. The sheet says "הניסיון הראשון, 8 דקות". Nothing else on the page.
- **Away:** the colours ahead go pale, the sheet turns white: "המסלול מחכה. שום דבר לא באיחור", with "חזרתי" and the quiet list Today has now.
- **Data:** `pathOf`, `nextStep`, presence, notices. **Writes:** `pause`, `back`, `seeNotices`.

### 6.2 Bend: change direction (`bend.png`) `/path/bend`

- Field buttons below, the path above. Pressing a field brings its next workshop in, or takes it out. The path redraws at once (260 ms, the stops slide along the line).
- One sentence always says what moved: "תכנות נכנס. הסדנה זזה בשבוע." And: "מה שכבר עשית נשאר שלך."
- Stops can be dragged on a computer, and moved with a menu ("להקדים", "לדחות", "להוריד") on a phone and by keyboard.
- Nothing is saved until "לשמור את המסלול".
- **With one course** there is one field, so the buttons are its workshops instead. With one workshop left, the button on Home reads "לבחור ניסיון אחר" and offers its open tries.
- **Writes:** `setPath { cohortId, order }`.

### 6.3 A try (`try.png`) `/path/[course]/[lesson]/[portion]`

- One idea on one coloured page: the title, two or three sentences, the thing in your hands, a result in huge numbers, then the rest of the portion's paragraphs below.
- The page is complete text without script: the interactive part is drawn still, with its result written out, and wakes when the script arrives.
- **Closing it:** the yellow or field-coloured button "להגיד את זה לגל במשפט" opens a small sheet with the portion's discussion question and one line. Saving finishes the try. The partner's line, if there is one, appears only then.
- **Five tools serve every subject**, so an author picks one instead of asking for a program:

| Tool | What the hands do | Statistics | Physics | Economics | History | Programming |
|---|---|---|---|---|---|---|
| `numbers` | Move people or values on a line | Average and median | Balance of forces | Who earns what | Ages in a census | Sizes of inputs |
| `curve` | Turn one dial, watch a curve | A wider spread | A thrown ball | A tax on a market | A population over time | Time against size |
| `order` | Put cards in order | Strength of evidence | Steps of a derivation | Links in a chain | What happened first | Lines of a program |
| `guess` | Commit to an answer, then see how the group split | How many are below? | Which falls first? | Who pays? | Which letter is false? | What will it print? |
| `compare` | Mark differences in two things side by side | Two graphs, same data | Two bridges | Two receipts | Two letters | Two versions |

- Questions, my notes and the guide's notes stay on their paragraphs as today, behind one line: "3 שאלות של אחרים על הקרש".
- Finished: the circle fills, a short line of colour grows to the next stop, and the button becomes "לתחנה הבאה".
- **Sound of others:** voices left at this stop appear only after my own sentence.
- **Writes:** `finishTry { cohortId, courseId, lessonId, portionId, said }`, `saveReadingPlace`, and the page commands as they are.

### 6.4 The workshop's door (`workshop.png`) `/workshop/[key]`

- Full field colour. What you will have in your hand at the end, what the last group made, the seats with faces, the parts, the evenings.
- **States:** closed (which tries are missing, each a link), open (a free seat: "לשבת איתם"), full ("להצטרף לפעם הבאה", which the guide sees), mine (my part, the next evening, my work), running with me inside (the button is "להיכנס" during an evening), done (the works, and whose explanations can be heard).
- "אפשר לצאת באמצע. המסלול פשוט ימשיך מכאן." leaves in one press, with one question: "להשאיר הודעה לצוות?"
- **Writes:** `takeSeat`, `leaveSeat`.

### 6.5 My piece (`piece.png`) `/workshop/[key]/part`

- A piece of the case only this seat can open: a table, a letter, a recording, a graph, a method. I mark one thing in it and write what it says.
- The other pieces show as dashed cards with their holder's face and "סגור". A piece opens to everyone once its holder has told it at the table, and the guide presses "סופר".
- With fewer people than parts, the guide gives someone two. If someone is away, their part passes on before the evening.
- **The server sends a part only to its holder and to guides** until it is told. It is never in the page's source for anyone else.
- **Writes:** `markPart` (my line), `tellPart` (guide).

### 6.6 A workshop evening (`live.png`) `/workshop/[key]/live`

- The live session as it works now (LiveKit, following the guide's place, hands, sound only, recording), with a new face:
  - **The running order**, with minutes, and the current step lit. The guide moves it on; pairs and the clock are the existing "לזוגות".
  - **On the table:** one member's draft, large, for a set time. Everyone sees the same spot in it.
  - **Notes:** works, question, idea. They stay on the card after the evening.
  - **The parts:** told or not yet.
  - **The picked one explains.** The guide presses "מי מסביר?"; a name lights up; that explanation stands for the team. Anyone may pass once without a reason.
- On a phone: the table fills the screen; the order, the notes and the people are three tabs under it; the hand is always there.
- It says in words who can hear the recording. Never "private" from people who can.
- **Writes:** `setPlan`, `movePlan`, `putOnTable`, `addNote`, `pickSpeaker`, and the live commands as they are.

### 6.7 Explain, no notes (`explain.png`) `/path/explain/[card]`

- Dark, quiet, one question from a real person, a ring of 90 seconds. "מחדש" costs nothing.
- It uses the recorder and the upload of phase 8 as they are.
- After stopping: hear it, send it, and choose whether to leave the voice at the stop: this cohort, later cohorts too, or no. The default is no. It can be taken down at any time from Made.
- "Not yet" comes back as the guide's one line and the same button.
- For someone who cannot or will not record: explain live at a table. The screen offers it in the same size.
- **Writes:** `recordAnswer`, `leaveVoice`, `removeVoice`.

### 6.8 What I made (`made.png`) `/made`

- The same path, looking back: works large on the line, small ticks between them. Three numbers: works, tries, fields.
- A work opens its page: the piece, who read it, the explanation, its four marks and the written line, notes from guests.
- **לשתף** gathers what is spread today over Me: the public record (`/r/…`), my book (the חיבור), the library and the public shelf, and who is in my corner.
- **להדפיס:** the folding strip (A5 pages in a row, the line running through all of them) and the A5 book as today.
- Quiet links at the bottom: my level and what it opens, every point and where it came from, notices, my data, my name and hours.
- **Empty:** "כאן יעמדו הדברים שיצרת. הראשון נוצר בסדנה הראשונה", with the works of an earlier group.

### 6.9 Who is here (`people.png`) `/here`

- First the guide who is walking around, with "להרים יד". Then stops with people at them, busiest first, then the quiet table, then talk (partner, team, cohort).
- "לשבת" opens the table of that stop: the same try, side by side, microphones off until someone turns one on. "להציץ" joins an evening as a listener if the guide allowed it.
- A line under my name says what I want: "מישהו לחשוב איתי?" It clears when I leave.
- **Nobody here:** never an empty room. It says when people are usually in ("רוב הערבים מ-20:00"), offers to leave a line for the partner, and shows the next evening. The hours come from presence kept as counts only, never who.
- Someone paused is only "בהפסקה", as today.
- **Writes:** presence, `raiseHand` from anywhere, `openOfficeHours`, chat as it is.

### 6.10 The path on a computer (`desktop.png`)

- The same path lying down, from right (past) to left (future), with a band for each field. My partner's path is a thin dotted line across the same weeks, and where the two touch is a suggestion to meet.
- Under it, three cards: now, where our paths meet, and who used something of mine.

### 6.11 The guide's desk (`desk.png`) `/desk`

- Every path in the cohort, one under another. At a glance: who raised a hand, whose explanation waits, who has been quiet a week, who is away.
- "מחכים לך" in the order they came, each with its one button.
- "תחנה שכדאי לתקן": the try most people stopped at, with their own words, and a button into the course workbench (phase 17's loop).
- Everything the desk does now stays, behind five buttons: הזמנה, קורסים וניסיונות, ערבי סדנה, סיכום המחזור, הדפסה. System, reports, applications and pairs are inside them.

### 6.12 Open night (`open.png`) `/night/[id]`, and before joining

- A guest opens a link and walks along the works. At each: what it is, the maker's 80 seconds, one line to leave. Makers who are in now are marked, and a question reaches them at once.
- Guests are supporters (לצידך) or people with the night's link. They see the works chosen for the night and first names, nothing else.
- **The front page** (`/`) is the same page with the public shelf's works: a stranger walks along real paths, then "להצטרף". Applying, joining and signing in keep their steps in the new look.

## 7. The look

New, and its own. White ground, thick coloured lines, black for what you press, big round type. It must be recognisable from across a room.

### Colours

| Token | Day | Pale | Text on it | For |
|---|---|---|---|---|
| `stat` | `#2b50ff` | `#d3dbff` | white | Statistics, mathematics |
| `phys` | `#ff5436` | `#ffd6cc` | ink | Physics, engineering |
| `econ` | `#0a7d50` | `#c9ecda` | white | Economics, business |
| `hist` | `#8447f5` | `#e3d6ff` | white | History, society |
| `code` | `#ffb300` | `#ffebb0` | ink | Programming. Also the one loud action on dark or blue |
| `write` | `#f0609f` | `#ffd9e9` | ink | Writing, language, texts |
| `ink` | `#15131f` | `#f0eff5` | white | Text, the pill, the guide |

White on red, yellow or pink does not pass for reading: use ink. Two more fields (`mind`, `arts`) get colours when a course needs them. A field is never shown by colour alone: its name is always near.

**Night:** ground `#15131f`, cards `#221f30`, text `#f5f3fb`; the field colours stay, the pale ones become the field at 26% over the ground. Every pair goes into `src/lib/config/tokens.test.ts`.

### Type

Rubik, which the app already serves (add weights 500 and 900). Titles 900, 29 to 46 px, line height 1.05. Buttons 700, 18 px. Text 400, 16 to 17.5 px. Results 900, 46 px and up. Nothing under 14 px. Long reading inside a try stays in Rubik 17.5 px at 1.5.

### Shapes

- Buttons are full pills, 54 px high (48 in a row of cards). Cards have 22 to 26 px corners, sheets 30.
- **The line.** Phone lanes at 22%, 46% and 76% of the width. Line 17 px, pale ahead and full behind. Try: circle of radius 17, a tick when past, a ring 4 px when ahead. Now: radius 21 inside a pale halo of 32. Workshop: capsule 42 wide, 90 high. Lab: 56 wide, dashed. 42 px between tries, 88 before a capsule. Between lanes the line is one smooth S, in the colour of the field it goes to.
- On a computer: bands 86 px high, line 20, the partner's line 5 and dotted.
- Works hang on the line as cards with a 2 px ink edge and a small drawing or picture of the work.
- No shadows, no gradients except the fade under the pill, no icons where a word fits.

### Motion

The line grows when a stop is finished (400 ms). Stops slide when the path bends (260 ms). The ring runs while recording. That is all, and all of it is off under reduced motion.

### Access

- The drawing is decoration. Beside it is an ordered list of real links ("עבר: מה זה חריג", "עכשיו: ...", "אחר כך: ..."), and the labels on the drawing are those same links.
- Touch targets 44 px or more, including small circles (a larger invisible area).
- Every drag has a button that does the same. The slider works with arrow keys.
- Right to left throughout; charts and numbers keep their own direction.

## 8. Every function, and where it lives

**State:** *there*, *there, worse* (it works, but less than was planned or than before), or *not there*. Marked from the running demo and the code; the ways through each were walked in earlier phases, not again now.

| Function today | In the Path | | State, 2026-12-22 |
|---|---|---|---|
| Front page | A stranger walks real works along a path, then one button | Changed | there: not pressed on a phone |
| Applying | The same three minutes, new look | Kept | there: the words on privacy did not change |
| Inviting | Desk → הזמנה | Kept | there: Desk → הזמנה ואנשים |
| Joining | The same steps; the last one is choosing the first try | Changed | there, worse: the first try is offered on the path, with "משהו אחר" beside it; it is not a step of joining |
| Today | Becomes the path's "now" and its sheet | Merged into Home | there |
| Courses (Learn) | Fields and workshops on the path; the full list is inside Bend | Merged into Bend | there: the full list is reached from Bend |
| The lesson | Split into tries, one portion each. "לקרוא ברצף" shows the whole lesson, for printing and for reading again | Changed | there |
| Notes and questions | On their paragraphs, inside the try. Kept questions stay for the next cohort | Kept | there |
| Live lessons | Workshop evenings with a running order | Changed | there: sound and pictures of a workshop evening were never tried |
| Recordings | On the workshop and on each try it touched; tap a paragraph to hear it | Kept | there, worse: on the lesson and at the workshop's door. A try does not offer the recording of its own part yet |
| Pairs | The partner's line beside mine, the sentence that closes a try, the weekly time | Kept, seen more | there |
| Crews | The workshop's team. The home crew remains for talk and care | Changed | there |
| The hall's tables | Who is here; a table at every stop | Merged into Who is here | there: the quiet table and the others are under "עוד שולחנות" |
| Chat | Partner, team, cohort, guide, under Who is here and inside the workshop | Kept | there |
| Supporters (לצידך) | Under מה שיצרתי → לשתף, and at the open night | Kept | there: open nights are one more thing to turn on for them |
| Project board | Inside the workshop: each member's one thing and its state. The five stages stay as the states of that thing. The full board stays for programming workshops and for guides | Changed | there: the board has the new colours; its columns are as before |
| Peer review | Notes on a draft from several people, then one reader's yes as today | Changed | there |
| Explaining without help | Its own screen, and the only way a workshop fills | Kept, central | there: tried with a made-up microphone only |
| Scoring | The guide's four marks and a written line, seen on the work's page | Kept, quieter | there |
| Points | Earned as today, shown only on their own page | Kept, quieter | there |
| Levels | What each opens on the path: labs, hearing explanations, holding a table | Changed | there, worse: the level and what it needs are shown; labs are not in this phase |
| The record | מה שיצרתי, and the same `/r/…` | Merged into Made | there |
| Published work (חיבור) | מה שיצרתי → לשתף → the book | Kept | there |
| The library | "What earlier groups made", at each workshop's door and at `/library` | Changed | there, worse: earlier works are at the workshop's door as titles, and at `/library` |
| Pausing | One tap in the header; the path waits | Kept | there |
| Notices | One card on Home, and on the phone's screen as today | Kept | there |
| The teacher's desk | All paths, and who waits | Changed | there |
| Making courses | The same workbench; adds the field, the workshops, the parts and the thing in your hands | Kept, extended | there |
| Summaries | Desk → סיכום המחזור, and "a stop to fix" | Kept | there |
| Printing | The strip, the course book, handouts, the A5 book | Kept, plus the strip | there |
| Sprints and the crew goal | Nothing in the Path needs a two-week sprint: the workshop has an end already | **Dropped** from the student's view, kept for programming crews that want it | kept: as planned: only for crews that want it |
| The week's four steps | The path shows them better | **Dropped** | gone: as planned |

## 9. What it asks of the teacher

- **Once per course:** choose the field, group lessons into workshops, write the pieces (four to six per workshop), and pick what the hands do in each try. Lessons already written work as they are: one workshop per lesson, no pieces, text only.
- **Each week:** two evenings, a running order of five steps (a ready one is offered), hearing explanations (90 seconds each), and an hour or two of walking around.
- **A guide away for a week:** tries and pairs go on; evenings move with one press, and everyone's path shows the new date.

## 10. With one course, and with many

Cohort one has about twelve people and one course. Then a path is that course's workshops in the member's chosen order, and Bend chooses among its tries and workshops. It is honest but modest. The Path shows its strength from the second course on, when fields meet. So **the first cohort should have at least two workshops open at the same time**, and a second small course in another field is worth more to this design than any extra feature.

## 11. Safety and truth

- Under 18 stays closed (`UNDER_18_OPEN`). When it opens: no table of two with an adult, no guests' direct questions, voices never leave the cohort.
- A voice is left by choice, says exactly who can hear it, and can be taken down at once.
- "Who is here" shows only people in now. Never "last seen", never hours spent, not even to the guide.
- The guide's "quiet for a week" stays as it is: no step done, and not away.
- A guest sees only what was chosen for the night.

## 12. What it costs, and the order

Six sessions, each with one goal and something to show at its end. Everything is built on a branch; `main` keeps running for the people testing now, until the owner says to switch.

| Phase | Goal | Size | After it, you can |
|---|---|---|---|
| 19 The line | The path worked out from real data, Home on phone and computer, Bend, the new look | Large | Open your own path with today's courses |
| 20 The try | One idea per screen, in your hands, closed by a sentence | Large | Do a whole day's learning |
| 21 The workshop | Seats, parts, the door, drafts with notes, the evening | Largest | Run a real workshop evening |
| 22 The proof | Explain, voices, What I made, sharing, the strip | Middle | See a finished path |
| 23 The people | Who is here, hands, tables at stops, the guide's desk, the workbench | Large | Guide a cohort in it |
| 24 The open night | Guests, front page, joining, the rest of the screens, the switch | Middle | Move everyone over |

After phase 21 there is enough to teach one real evening with friends. That is the gate: stop there and try it.

## 13. The risks, and what to watch with twelve people

| Risk | What we do | What to watch |
|---|---|---|
| One course, few choices | Two workshops open at once; Bend offers tries | Does anyone bend? Do they say why? |
| Shy people and the microphone | A sentence can be written; explaining live at a table is an equal choice | Who never records, and what they do instead |
| Someone misses an evening and their piece is missing | Parts pass on; the guide can tell a part from the desk | Did the evening still work? |
| Nobody is here | Usual hours, the partner's line, the next evening | Do people sit down with someone in the first week? |
| The drawing breaks on a real phone | Simple shapes, drawn on the server, a list beside it | Try it on an old Android and an iPhone in phase 19 |
| It looks like a game for children | No points on Home, no prizes, adult subjects and plain words | Ask one person of 60 and one of 20 |

## 14. Decisions the owner can change

Each has a default, so no session waits.

| # | Question | Default |
|---|---|---|
| 1 | Do all of a course's tries open on day one, or week by week? | Day one. Only evenings have dates |
| 2 | In the first cohort, does the guide seat people, or do they choose? | They choose; the guide can move anyone |
| 3 | May a voice stay for later cohorts? | Yes, only if its speaker chooses it |
| 4 | Where do points show? | On their own page only |
| 5 | Does the yellow stay the brand's colour? | Yes: the name's mark stays yellow, and yellow is the loud action |
| 6 | Is "סדנה" the right word for every subject? | Yes, until people stumble on it |
