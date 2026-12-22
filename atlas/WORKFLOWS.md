# Workflows for Gate 1 (the MVP)

Checked on the laptop stage on 2026-12-21. The app is in Hebrew only for now (`DECISIONS.md`).

## Bottom line: how you add a course

1. **Desk → קורסים → העתקת ההנחיה לתכנון קורס.** Paste it into any AI (Claude, ChatGPT) with your source: a book chapter, notes, a PDF. It answers with an outline.
2. **Paste the outline → בדיקה → יצירת הקורס.** Problems show with their line number.
3. **Per lesson: כתיבה → העתקת ההנחיה לשיעור.** Paste it into the AI with that lesson's source pages. The prompt already carries the course, the whole outline, and this lesson's title and what members make.
4. **Paste the answer → בדיקה.** You see what is wrong (with a "fix" prompt to give back to the AI), the shape (portions, a discussion question in each), and the lesson as a member will see it.
5. **פרסום**, then **הוספה למחזור** at the bottom of the course page. Lessons open week by week from the cohort's start date. "Open now" on the lesson page opens one early.

To change a lesson later: שינוי → העתקת הטקסט שפורסם → change it (by hand or with the AI) → paste → בדיקה → פרסום. Ids stay, so questions and notes stay on their paragraphs.

The shape every lesson follows is in `courses/STRUCTURE.md`. The prompts are explained in `courses/PROMPTS.md`.

---

## From your side (owner, and guide of the first cohort)

| # | What | Where | State |
|---|---|---|---|
| O1 | Set up staging once: Firebase sign-in, LiveKit, secrets, rules deployed. Then `npm run owner:grant -- <your email>` | `PROGRESS.md`, "For the owner to do by hand" | By hand |
| O2 | Make a course with AI: outline, then lessons, check, publish | Desk → קורסים | **Built 2026-12-21** |
| O3 | Open a group: course, first evening, seats, guide, door ("The way in, step 2" below). Before 2026-12-22: make a cohort | Desk → קורסים וניסיונות → לפתוח קבוצה | Works. **Fixed 2026-12-21:** the desk stayed on another cohort, so the next invite went to the wrong one |
| O3b | With more than one cohort, every desk form stays on the cohort you are looking at | Desk, the cohort buttons at the top | **Fixed 2026-12-21:** every form sent you back to the first cohort |
| O2b | Publish a course kept in the repo (with pictures), with no key | Desk → קורסים → קורסים בקוד → פרסום מהקוד | **Built 2026-12-21.** Owner only. Publishes what is on `main` |
| O4 | Add a course to a cohort that already exists | Desk → קורסים → the course → הוספה למחזור | **Built 2026-12-21** |
| O5 | Make crews, move people | Desk → People, Crews | Works |
| O6 | Invite people: a link for one person or for many | Desk → Invite | Works. You send the link yourself (WhatsApp, email) |
| O6b | Add someone already in the network (they joined another cohort) | Desk → People → להוסיף מישהו שכבר ברשת | **Built 2026-12-21.** Owner only. Adults who agreed to the network rules |
| O7 | Accept or decline applications from `/apply` | Desk → Applications | Works |
| O8 | Mark paid, by hand | Desk → People | Works |
| O9 | Plan a live session for a lesson, in Jerusalem time | Desk → Live sessions | Works. Members now see it on Today |
| O10 | Teach live: go live from the lesson page, make a paragraph "now", hands, floor, share a window | The lesson page | Built in phase 4. Not yet tried on real phones |
| O11 | Halfway: Go to your tables, visit one, call everyone back | The room | Built in phase 6. Not yet tried by real people |
| O12 | After: run `npm run worker`, wait for Ready, answer questions on the page | Laptop, desk, page | Built in phase 5. Not yet tried with a real 30-minute session |
| O13 | Make partners and announce them | Desk → Partners | Works |
| O14 | Reports and blocks | Desk → Reports | Works |

## From a second guide's side

You invite them with "Joins as: Guide" (owner only). They join like a member, and then:

| What | State |
|---|---|
| The desk for their cohort: people, crews, invites for members, live sessions, recordings | Works |
| Guide notes on the page, answering questions, opening a lesson early, going live | Works |
| Courses (making and publishing) | Owner only, by design |

## From a member's side

| # | What | Where | State |
|---|---|---|---|
| M1 | Join from the link: sign in, name, the network rules, 18 or over, voice in recordings, GitHub now or later | `/join/...` | Works. The language question is gone |
| M2 | Land on Today: the next live session, and the lessons to read, with the cohort's name when you are in more than one | Today | **Built 2026-12-21.** Before, it said "Nothing is planned yet" even with a lesson open: a dead end |
| M3 | See the courses, weeks and lessons, open or when they open | לומדים | Works. Fixed: it crashed for the owner. Titles are in Hebrew now |
| M4 | Read portion by portion. At the end of each portion, a question to discuss in pairs | The lesson page | **Built 2026-12-21** (`## title` and `::: discuss`). All five lessons of Chochmat HaTzeruf have it |
| M5 | Ask a question on any paragraph, read answers, keep a question, write your own note | The lesson page | Works |
| M6 | Come back where you stopped, mark the lesson read | The lesson page, Today | Works |
| M7 | Join the live session: 15 minutes early, test sound, follow the guide's paragraph, raise a hand | Today → the lesson page | Built in phase 4. Not yet tried on real phones |
| M8 | Tables and pair rooms, talk in pair, crew and cohort channels | אולם | Built in phase 6. Not yet tried by real people. **Built 2026-12-21:** a switcher when you are in more than one cohort |
| M9 | Replay: tap a paragraph, hear that moment | The lesson page | Built in phase 5 |

---

## Adding a member, step by step through the MVP

**Before:** the course is published and in the cohort (bottom line above), and lesson 1 is open (its week has started, or you pressed "Open now").

1. **You:** Desk → Invite. Joins as: Member. Optional: their email, so only they can use it. Days the link works: 14. → Make a link → Copy.
2. **You:** send it on WhatsApp or by email, with one line: "Open this on your phone."
3. **They:** open the link. They see "Join <cohort>, step 1 of 4" → Sign in.
4. **They:** sign in with GitHub, or type their email and get a link. They open the link from the email, on any device. If it is another device, the page asks for the email again.
5. **They (step 2):** their name, as the cohort will see it.
6. **They (step 3):** read the network rules and agree. "18 or over?": yes. Under 18 is not open yet: answering no deletes what was made and shows a kind page. "May your voice be recorded in live sessions?": yes or no.
7. **They (step 4):** connect GitHub, or "Later".
8. **They land on Today:** the next live session, if one is planned, and "לקרוא" with lesson 1. One tap opens it.
9. **You:** Desk → People: they are there, and the invite shows who used it. Put them in a crew. Mark paid when they pay.
10. **They:** read lesson 1 portion by portion. Under each paragraph: לשאול (ask a question). At the end of each portion: לדיון בזוג.
11. **You:** when everyone is in, Desk → Partners → make, then announce. Pairs see each other in the Hall.
12. **You:** Desk → plan the live session. **They** see it on Today with the time in their own clock.
13. **On the day:** they tap the session on Today and come in up to 15 minutes early. You go live from the lesson page. Halfway: Go to your tables.
14. **After:** you run the worker. They replay from the lesson page. Pairs talk in their pair channel in the Hall.

---

## Trying it all on the laptop (`npm run dev`)

The black Demo bar at the top signs you in as anyone, with no password:

- **Ronnie** is the owner: the desk and Courses.
- The 12 made-up members (Eden, Noam…) are in "Demo cohort".
- **אדם חדש** signs you in as a brand-new person with no account details yet. Open an invite link right after, and you go through joining exactly as a newcomer does. No email needed.
- Everyone who joined since the app started is listed too ("…, הצטרפו בהזמנה"), so you can switch back to them.

A quick full run: be Ronnie → Desk → קורסים וניסיונות → לפתוח קבוצה → Invite → copy the link → Demo bar: אדם חדש → open the link → join → Today shows lesson 1. Or skip the link: as Ronnie, Desk → People → להוסיף מישהו שכבר ברשת → Eden, then switch to Eden.

Everything resets when the app restarts.

## Still missing for Gate 1

| What | Why it matters | For now |
|---|---|---|
| Pictures in a lesson made at the desk | Lessons from the AI have none, but some subjects need a drawing | Put the lesson and its pictures in the repo (`courses/<id>/lessons/img`), deploy, then פרסום מהקוד |
| Real phones, real people: joining, live sound, tables | Nothing replaces it | Gate 1 itself (`GATE_1.md`) |
| A save without publishing | A lesson can only be checked or published | Publish lessons of a week that has not started: members cannot open them yet |

## Not for Gate 1

The Board (Build), explain and scores, points, pause, In your corner, print: phases 7 to 10. Build stays empty until phase 7. That is expected.

---

# Phase 7: the board (בנייה)

Written before building (owner's rule, 2026-12-21). The state column is filled in as each one works in the running app.

A crew plans two weeks, each member takes one card at a time, works in GitHub, and the board follows by itself. Without the GitHub App (until the owner sets it up), the same moves are made by hand on the card: paste the pull request link, and the partner presses "read and approved".

## From the guide's side (and the owner's)

| # | What | Where | State |
|---|---|---|---|
| B-G1 | Give a crew its repository: link one that exists (`org/name`), or, with the GitHub App, make it from the crew template and invite the crew | Desk → Crews → the crew (לקשר מאגר / ליצור מאגר מהתבנית) | Linking works. Making one needs the GitHub App (`DEPLOY.md` step 5): written, not yet run against GitHub |
| B-G2 | Give the week's work: from a lesson's ship, one card for each member of a crew (or every crew), owned by them, due at the end of that lesson's week | Build → כרטיס חדש → מתוך שיעור, לכל הצוות | **Works 2026-12-21**. A second press for the same crew and lesson is refused |
| B-G3 | See any crew's board: switch crews at the top | Build, or Desk → Crews → ללוח | **Works 2026-12-21** |
| B-G4 | Move any card, with the same rules. Send a card back to Building ("not yet"). Move Explain → Shipped (until phase 8 runs explaining) | Build → the card | **Works 2026-12-21** |
| B-G5 | Close a crew's sprint when it ends, if the crew has not | Build → סיום הספרינט | **Works 2026-12-21** |
| B-G6 | Try the whole GitHub path on the laptop, with nobody on GitHub: `npm run webhook:replay` | Laptop | **Works 2026-12-21**: BON-7 goes Next → Building → Show → Explain, merged; an issue becomes a card; twice or late changes nothing; `--forged` gets 401 |

## From a member's side

| # | What | Where | State |
|---|---|---|---|
| B-M1 | Open Build: my crew, the sprint's goal and end, how many shipped of the target, the five stages. On a phone one stage at a time, swiped or picked from the tabs; on a computer all five | Build | **Works 2026-12-21**. Phone: tabs and swipe, one stage at a time |
| B-M2 | Plan the sprint on one screen: a goal in one sentence, an end date (two weeks by default), a target number of cards to ship. Any member of the crew | Build → Plan the sprint | **Works 2026-12-21** |
| B-M3 | Make a card by hand: what, why, the lesson it belongs to, a due date. It goes to Next | Build → New card | **Works 2026-12-21**. Picking a lesson offers its ship as the title |
| B-M4 | Take a card from Next: it is mine and goes to Building. With a card already in Building, the board says which one to finish or give back first | The card → Take it | **Works 2026-12-21** |
| B-M5 | Work on GitHub: a branch named `BON-14-…` moves the card to Building; a pull request naming BON-14 moves it to Show; the partner's approval moves it to Explain. Merging and closing show on the card | GitHub | Built. Tried on the laptop with saved deliveries (`npm run webhook:replay`); not yet with the real App |
| B-M5b | The same by hand, without the GitHub App: paste the pull request link → Show. The reader presses "read and approved" → Explain | The card | **Works 2026-12-21** |
| B-M6 | My partner is the reader of my card by default; I can choose another member of the cohort | The card → Reader | **Works 2026-12-21**. With no reader chosen, any member but the owner may approve |
| B-M7 | A move that is not allowed says why, in one line (one card each in Building; Show needs an open pull request; Shipped only from Explain) | Anywhere on the board | **Works 2026-12-21** |
| B-M8 | Move a card on a computer by dragging, or by keyboard (focus the card, Alt + arrow) | Build, computer | Built (drag, and Alt + arrow on a focused card). Not tried by hand with a mouse |
| B-M9 | Give a card back to Next, for someone else to take | The card | **Works 2026-12-21** |
| B-M10 | An issue opened in the crew's repository becomes a card in Next | GitHub | Built, tried with the saved delivery |
| B-M11 | See what happened lately: the line of recent events under the board; from a card, open its pull request, and from the pull request, its card | Build, GitHub | **Works 2026-12-21**. The card links to its pull request; the pull request names its card by key |
| B-M12 | End of the sprint: each unfinished card is kept or returned to Next; each member writes one line on what helped and one on what to change. Then plan the next | Build → End the sprint | **Works 2026-12-21** |

---

# Phase 8: explain, scores, points

Written before building (2026-12-21). Work counts when its owner can explain it; taking part is seen and fair. Everything happens on the card (Build), on a phone in under a minute where it is a guide's job.

## From the guide's side (or a member at Reviewer level, for others' cards)

| # | What | Where | State |
|---|---|---|---|
| E-G1 | See what waits for me, oldest first: cards in Explain with no questions yet, answers recorded and waiting to be heard | Desk → ממתין לי | **Works 2026-12-21**. Each links to the card, opened |
| E-G2 | Pick up to three places in the change and write a question for each. The app suggests places from the pull request (lines the member added, longest function first, never lock or generated files); or type the file and lines by hand. Choose live or recorded | The card, in Explain | **Works 2026-12-21** by hand. Suggestions read the pull request's files from GitHub (public repositories, no key): written and unit-tested, not yet tried against a real pull request |
| E-G3 | Hear the recorded answers on the card (live: ask in the session) | The card | **Works 2026-12-21** (recorded). Live: asked in the session, then scored on the card |
| E-G4 | Decide: pass and score, one more question, or "not yet" back to Building | The card | **Works 2026-12-21** |
| E-G5 | Score four lines 1 to 4 with one written line, in under a minute on a phone. Below 2 on Explained is "not yet". Scoring ships the card | The card → עובר, ציון | **Works 2026-12-21**. Pays the owner 10 for explaining and 20 for shipping |
| E-G6 | Keep a member's question for the next cohort: their 8 points for helping | The lesson page (keep) | **Works 2026-12-21**. Unkeeping corrects it with a negative line |
| E-G7 | Raise someone's level when they have what it needs, with the guide's yes | Desk → People | **Works 2026-12-21**. The button shows only when the level is open |
| E-G8 | Export the scores to a spreadsheet file | Desk → ייצוא ציונים | **Works 2026-12-21**: CSV with the Hebrew readable in spreadsheets |

## From a member's side

| # | What | Where | State |
|---|---|---|---|
| E-M1 | As the reader of a card in Show: a short form (what works, one question, one suggestion), then approve | The card | **Works 2026-12-21** |
| E-M2 | As the card's owner: read the reader's form and mark it useful or not. Useful gives the reader 8 points (up to 5 a week) | The card | **Works 2026-12-21**. Five useful reviews a week pay, the rest do not |
| E-M3 | My card is in Explain: see the questions; record each answer, 90 seconds in one go (recorded), or answer in the live session (live). Say how AI was used | The card | **Works 2026-12-21** on the laptop with a fake microphone. Not yet on a real phone (Safari records audio/mp4, which is accepted) |
| E-M4 | See the result: passed and scored (with the written line), one more question, or "not yet" | The card, the board | **Works 2026-12-21** |
| E-M5 | Points arrive as lines with a small notice saying what they were for: shipping 20, explaining 10, helping 8, showing up 5 (attending or catching up, the same) | The board, Me | **Works 2026-12-21**: shown on the board once per line. Attending pays on joining the room; catching up pays the same line |
| E-M6 | Open my total and see every line and where it came from. Others see only my level | Me → נקודות | **Works 2026-12-21** |
| E-M7 | My level: what the next one needs, what I have, and why it is not open yet | Me | **Works 2026-12-21** |

**Not in this phase:** demo day scoring for the final project (needs the final weeks; logged in `PROGRESS.md`).

---

# Every action from the screen (owner, 2026-12-21)

Every command a guide or the owner needs works from the app. What used to need a terminal:

| Script | In the app | State |
|---|---|---|
| `npm run worker` (make recordings) | The server makes them itself, every 30 seconds and at once after "make from what arrived", "cut" or "line up" at Desk → הקלטות. It needs ffmpeg where the server runs; if it has none, the desk says so next to "בהכנה" | **Works 2026-12-21** on the laptop. Staging on Render's free plan has no ffmpeg and no Storage yet: run the worker there, or move to Cloud Run (`DEPLOY.md`) |
| `npm run webhook:replay` (GitHub's sample events) | Desk → צוותים → לשלוח אירועים לדוגמה מ-GitHub. Laptop and demo only: on staging, GitHub sends the real ones | **Works 2026-12-21**: BON-7 moves to Explain, and an issue becomes a new card in Next |
| `npm run course:publish`, `course:check` | Desk → קורסים: check and publish a pasted lesson; קורסים בקוד → פרסום מהקוד for a course in the repo | Works (before Gate 1) |
| `npm run print` (phase 10 asked for it) | Desk → להדפיס: the book, a lesson's דף, and either with a name for each member. The browser prints it or saves the PDF. No script was written: the button does all of it, and a script would need a signed-in browser of its own | **Works 2026-12-21** |
| `npm run owner:grant` | **No button, on purpose.** It makes the first owner, before anyone can sign in as one, and an owner can do everything. A button that makes owners would be the most dangerous button in the app | Script, once per project |

---

# Phase 9: today and pause

Written before building (2026-12-21). Open the app and know the one thing to do; press Pause and stop worrying. The design is `design/before/Today.png` and `design/before/TodayPaused.png`.

## From a member's side

| # | What | Where | State |
|---|---|---|---|
| T-M1 | Open Today: a greeting with the day and the week of the course, then **one sentence and one button** for the next step, in this order: a session live now (Join), a session within the hour (To the lesson), work sent back (Open my card), my explanation is due (Open my card), a partner waits for my reading (Read it), this week's page (Read), my card or take one (To the board), or rest. When a session comes first and something waits after it, the sentence says both: "We go live at 20:00. After it, you explain BON-14." | Today | **Works 2026-12-21.** Walked as all 12 demo members: Noam sent back, Eden explain, Sam read Tal's change, Alex build, Maya take, Yael and Tal a page, Uri rest, Dani away. A session going live made Eden's line "יש מפגש חי עכשיו. אחריו: …" with Join and My card. "Within the hour" is tested in the domain only |
| T-M2 | See the week's four steps with a tick for each done: Learn (this week's lesson), Build (my card for it), Show (my reader approved), Explain (scored). The step I am on is yellow | Today, "השבוע" | **Works 2026-12-21.** Only lessons already open count for Learn |
| T-M3 | See the crew goal: the sprint's goal, how many shipped of the target, a bar | Today | **Works 2026-12-21** for a crew with a sprint (Aleph). No sprint, no card |
| T-M4 | Press **Pause** (one tap). Optional in the same sheet: from an earlier day, up to 14 days back, and "hand my cards to the crew". Today turns to the paused view: "Your deadlines are paused. Nothing is late." | Today → הפסקה | **Works 2026-12-21**: Noam paused and handed BON-6 back to Next. Backdating is tested in the domain (14 days, not 15) |
| T-M5 | While away: a quiet list: the last session's sound only (minutes and size), the lesson's page, what I missed (two lines per session, by the guide), and hand over my cards | Today, paused | **Works 2026-12-21.** The sound line shows once a recording is ready. What you missed lists sessions that ended while away (Dani sees the guide's two lines) |
| T-M6 | Others see only "away" (בהפסקה): on the board, in the Hall, at the desk. Never since when, how long or why | Build, Hall | **Works 2026-12-21**: Eden's board shows Noam's card with "בהפסקה"; the Hall's partner line says "{name} בהפסקה". Rules test: nobody can read the pause periods, notices or devices |
| T-M7 | Press **I am back**: deadlines restart with the days I had left (my cards' due dates move by the time away); my partner is offered half an hour with me (a message in our pair channel with a link to our pair room); this week's plan is smaller (Learn and Build only) | Today → חזרתי | **Works 2026-12-21**: Noam's week became Learn and Build with "השבוע רק לקרוא ולהתחיל לבנות"; deadlines move on the board. The partner's notice needs pairs to be announced (none in the demo) |
| T-M8 | Notices, in the app: a live session opening, work sent back, someone waits for me (a reading, questions to answer, answers to hear), a guide's answer to my question. Shown on Today until opened | Today | **Works 2026-12-21**: Ronnie answered Noam's question; Noam saw "מנחה ענה על השאלה שלך" on Today; "ראיתי" cleared it. Eden saw "המפגש החי התחיל" |
| T-M9 | Notices on the phone's screen (web push): asked only after my first live session, with why. Each kind can be turned off; quiet from 23:00 to 07:00 and on the days I choose; nothing while paused | Today (the ask), Me → התראות | Built. The ask shows only after a first session (Eden, yes; Noam, no), with why. Settings in Me. **Not tried on a real phone**: sending needs a browser push service, which this machine cannot reach |
| T-M10 | On an iPhone, push needs the site on the home screen first: at the ask, a picture shows Share → Add to Home Screen | Today, iPhone Safari | Built (a drawn picture, iPhone Safari outside the home screen). **Not tried on an iPhone** |

## From the guide's side

| # | What | Where | State |
|---|---|---|---|
| T-G1 | See who has gone quiet: members with no step done in seven days (a card moved, a review, an answer, a lesson finished, a question asked, a point) who are not away. One button to write to them | Desk → נדמו (at the top) → לכתוב | **Works 2026-12-21**: Gal and Lior, each with לכתוב (their channel with the guides) |
| T-G2 | See who is away, without since when | Desk → אנשים (the chip בהפסקה), the board | **Works 2026-12-21**: the chip on Desk → People |
| T-G3 | After a session, write "what you missed" in two lines, for members who were away or absent | Desk → מפגשים שהסתיימו → מה פספסתם | **Works 2026-12-21**: Ronnie wrote two lines on the ended session; Dani (away) sees them |
| T-G4 | Cards' due dates count pauses: a paused member's card is never late | Build | **Works 2026-12-21**: the board shows the moved date; tested for overlapping, open, backdated and clock-change pauses |

**Not in this phase:** email notices (`SCOPE.md`: no email sent by the app yet), calendar sync, weekly summary emails.

---

# Phase 9b: in your corner (לצידך)

Written before building (2026-12-21). Anyone can invite someone to see what they make; for a member under 18, the same is how a parent agrees and follows. Designs: `design/before/Corner.png`, `design/before/ParentWeek.png`, `design/before/Consent.png`. Part A (supporters for everyone, lean) is built now. **Part B (under 18) is post-MVP** (owner, 2026-12-21: "ignore under-18 consent for now, we are building an MVP").

## Part A: a supporter, for everyone

| # | What | Where | State |
|---|---|---|---|
| C-M1 | Open לצידך: who is in my corner, what each gets, and one black button "Invite someone" | Me → לצידך | **Works 2026-12-21**: Me → לצידך (as in `design/before/Corner.png`) |
| C-M2 | Invite: choose what they will get (each starts off: my week, demo nights, try my work, scores), then copy a link to send them myself. Up to three people | לצידך → להזמין | **Works 2026-12-21**: Noam turned on four items and copied the link. Adults only for now (under 18 is post-MVP) |
| C-S1 | The supporter opens the link, signs in with their email (Firebase sends the sign-in email), says their name, and accepts. They are not a member: every other place in the app is closed to them | `/corner/join/...` | **Works 2026-12-21**: a brand-new person opened the link, gave a name and accepted. No places bar on their pages; the members' places show them nothing |
| C-S2 | The supporter's page: this week's work in plain words with a link, "ask this at home" (from the lesson's home line), coming sessions; only what the member turned on | `/corner` | **Works 2026-12-21**: "חדש מNoam, באוויר: …" with the tests line, the scores, and "לשאול את זה בבית" from lesson 1's home line. Coming sessions show when one is planned |
| C-S3 | Try it: open the work and write one line on what confused them. It reaches the member as feedback from a real user | `/corner`, the shipped card | **Works 2026-12-21**: Michal wrote one line; Noam got it |
| C-M3 | See exactly what they see: the same page, drawn by the same component from the same data | לצידך → לראות בדיוק מה X רואה | **Works 2026-12-21**: the same route and component, with a dark line on top saying it is a preview |
| C-M4 | Change this week's "ask this at home" question | לצידך | **Works 2026-12-21** |
| C-M5 | Turn each item on or off, or end it at once. The supporter is told only that it ended | לצידך | **Works 2026-12-21**: turning scores off hid them at once; ending left Michal with "nobody here" |
| C-M6 | Read what supporters wrote after trying my work; a notice tells me | לצידך, Today | **Works 2026-12-21**: on לצידך and as a notice on Today |
| C-M7 | While I am paused, a supporter sees nothing (only that there is nothing this week) | `/corner` | Built: an away member's supporters see the quiet page. Not walked |

## Part B: under 18 (post-MVP)

| # | What | Where | State |
|---|---|---|---|
| C-U1 | Joining under 18: the waiting page, the parent's link, each consent with its exact text, the member's own yes | `/join` | Post-MVP |
| C-U2 | The parent's page (the fixed list) and consents changed at any time, obeyed within a minute by rooms, the recorder and public pages | `/corner` | Post-MVP |
| C-U3 | The guide's call with the parent, marked done; clearance dates; two guides; the open list behind `UNDER_18_OPEN` | Desk | Post-MVP |
| C-U4 | The 18th birthday; a copy and deletion of the data | Me, desk | Post-MVP |
| C-U5 | Demo night invitations (needs demo day, logged in phase 8) | | Post-MVP |

**Not in this phase:** mixed ages, a parents' chat, payment by parents, ID checks, the weekly email (`SCOPE.md`: no email sent by the app).

---

# Phase 10: print and record

Written before building (2026-12-21). The course becomes pages the cohort holds; a member's work becomes a page they can show. Designs: `design/before/Print.png` (the book's spread), `design/before/Record.png` (the record on Me). Under 18 (`public_record` consent, first name only) is post-MVP with the rest of phase 9b part B.

## From the guide's side (and the owner's)

| # | What | Where | State |
|---|---|---|---|
| P-G1 | Open the book of a course for this cohort: a cover, the contents, then each lesson with the text in the middle, guide notes on one side and kept questions on the other, next to their paragraph; the ship box and writing lines at the end of each lesson; page numbers at the foot | Desk → להדפיס → הספר | **Works 2026-12-21**: Ronnie opened חכמת הצירוף from the desk: cover, contents, five lessons in 26 A4 pages; notes and kept questions sit by their paragraph; course, lesson and page number on top |
| P-G2 | Print it, or save it as a PDF, with one button. A4, Hebrew opens from the right | The book page → להדפיס | **Works 2026-12-21**: one yellow button calls the browser's print; saving as PDF is the browser's. Proofed as PDFs (Chromium): fonts, margins (wider on the binding side), headings kept with the next paragraph, a long answer wraps in its column and the page holds |
| P-G3 | One lesson as a handout, on two sides of one sheet | Desk → להדפיס → a lesson's דף | **Works 2026-12-21**: the text alone in two columns: lesson 1 of חכמת הצירוף on two sides, lesson 1 of בונים עם AI on one. An English lesson prints left to right |
| P-G4 | Copies for the members: one copy each, with the member's name at the foot of every page. The page says honestly that a name discourages sharing and does not prevent it | Desk → להדפיס → עותקים עם שמות | **Works 2026-12-21**: 12 members, one copy each, "העותק של …" at the foot of every page and on the cover. A browser cannot restart page numbers per copy, so copies carry the lesson on top and no page number |
| P-G5 | Only questions a guide kept are printed, and a member's name only if they agreed | The book | **Works 2026-12-21**: only kept questions (from every cohort); Dana's name where she agreed, "שאלה." where the asker did not |

## From a member's side

| # | What | Where | State |
|---|---|---|---|
| R-M1 | My record: what I shipped, reviews I gave, the average of my scores, and where my points came from | Me (as in `design/before/Record.png`) | **Works 2026-12-21**: as in `design/before/Record.png`: the yellow band (shipped, reviews given, average), what shipped, and the points bar with its four colours |
| R-M2 | Share my record: choose an address, choose whether scores show, turn it on. The address is `/r/<address>` | Me → לשתף את הרשומה | **Works 2026-12-21**: Noam chose noam-levi and opened it; Eden asking for the same address was told it is taken |
| R-M3 | Anyone with the address sees: my name, the course and its dates, each thing shipped with its link, what it does and who read it; scores only if I chose. Never points, never a school word | `/r/<address>`, no sign-in | **Works 2026-12-21**: signed out, /r/noam-levi showed the name, both courses with dates, BON-1 with its link and "נקרא ואושר בידי Alex"; scores only after Noam turned them on; no points anywhere |
| R-M4 | Turn it off: the address answers "not found" (within a minute at most) | Me → לשנות את הרשומה המשותפת → לסגור | **Works 2026-12-21**: closed, the address answered 404 at once (the page is never cached) |
| R-M5 | Download my record as a file I keep | Me → להוריד את הרשומה כקובץ | **Works 2026-12-21**: one HTML file that opens anywhere without a network |

**Not in this phase:** the booklet for folding (logged in `PROGRESS.md` Later), English print, a record under 18 (post-MVP), a contents list with page numbers (browsers cannot number contents yet; it lists lessons by week).

---

# Phase 11: launch (lean)

Written before building (2026-12-21). The public address, ready for more than one cohort. Built now: what a stranger, the owner and a member do on a screen. Load tests, the video decision, spending alerts, the screen-reader session and the outside security review are the owner's or post-MVP (`PROGRESS.md`).

## A stranger

| # | What | Where | State |
|---|---|---|---|
| L-S1 | Open the address on a phone and understand in ten seconds what this is: one line, how it works in four steps, and a real page of a real lesson | `/` (signed out) | **Works 2026-12-21**: signed out, `/` shows one line, four steps, and the opening of lesson 1 of חכמת הצירוף (words only); no places bar. Signed in, `/` goes to Today |
| L-S2 | Apply in three minutes from there | `/` → להגיש בקשה → `/apply` | **Works 2026-12-21**: two buttons to `/apply`; the application links the privacy notice and terms |
| L-S3 | Read the privacy notice and the terms (drafts for a lawyer), linked from the front page and the application | `/privacy`, `/terms` | **Works 2026-12-21**: both marked as drafts for a lawyer; nothing in them claims more than the app does |

## The owner

| # | What | Where | State |
|---|---|---|---|
| L-O1 | Start a second cohort from a course beside the first, in under ten minutes: name, course, start date, card prefix; then an invite link | Desk → מחזור חדש, then Desk → הזמנה | **Works 2026-12-21**: Ronnie made "מחזור 2" (חכמת הצירוף, starts 7 Feb, prefix BET) in one form; the desk opened on it with its invite section. Well under ten minutes |
| L-O2 | Switch the desk between cohorts | Desk → the cohort list on top | **Works 2026-12-21**: the cohort buttons on top of the desk |
| L-O3 | Kept questions of cohort 1 appear in cohort 2's lesson page and book | The page, Desk → להדפיס | **Works 2026-12-21**: both kept questions on cohort 2's page for lesson 1, and in its book |
| L-O4 | When something breaks, the server's log has a line with the release and the screen, without names, messages or lesson text | Render → Logs | **Works 2026-12-21** on the laptop: one JSON line per error with release, screen pattern, error kind and code frames. Not seen on Render yet. The alert itself is the owner's to set in Render (`PROGRESS.md`) |
| L-O5 | Know what to do when things go wrong, five steps each | `atlas/RUNBOOK.md` | **Written 2026-12-21**: seven pages of five steps. Not yet run on staging (the owner's, phase 11's "done when") |

## A member

| # | What | Where | State |
|---|---|---|---|
| L-M1 | Download a copy of everything the network holds about me | Me → עותק של המידע שלי | **Works 2026-12-21**: Noam's `my-data.json`: user, notices, devices (no addresses), supports, and per cohort member, private, reading, points, cards, questions, reports, messages |

**Not in this phase (post-MVP):** deleting a person's data from a button (meanwhile: the guide removes them from the cohort; the owner deletes by the runbook), the booklet, English pages, the final name and domain (owner).

---

# Phase 12: written work, and the member's own חיבור

Written before building (2026-12-21), from `VISION_CHECK.md`. The owner: "The cards and the product are for members to turn their lessons and what they learned into a printed or digital knowledge product they own and publish. That is the final phase of the course." Every card is a chapter; the course ends with each member publishing their own חיבור.

## Written work, through the week

| # | What | Where | State |
|---|---|---|---|
| W-M1 | Write the card's work here, no GitHub: a draft saved as I go, then "hand in", and the card moves to Show | Build → the card → לכתוב כאן | **Works 2026-12-21**: Alex wrote BON-5 in the card, saved a draft (only Alex sees it), handed it in: the card moved to Show |
| W-M2 | My partner reads the piece in the card and answers in the same short form, then approves: the card moves to Explain | Build → the card | **Works 2026-12-21**: Noam opened Eden's BON-12 and read the piece; "קראתי את העבודה: אישור" moved it to Explain |
| W-G1 | The guide picks passages to defend; I answer live or in 90 seconds; the guide scores with the four marks ("tested" reads "grounded in sources" for writing) | Build → the card | **Works 2026-12-21**: the scoring form and the score line read "מחזיק" and "מבוסס על מקורות" for written work. Questions on passages use the same form (file and lines stay optional) |
| W-M3 | A shipped piece is on my record | Me, `/r/<address>` | **Works 2026-12-21**: BON-11, written, is on Noam's record beside BON-1 |

## The course's last phase: my חיבור

| # | What | Where | State |
|---|---|---|---|
| W-M4 | In the course's last week (or once it has finished), Today's one step is to put my חיבור together | Today | Built: in the last week of the longest course, or once the cohort is finished, with shipped cards and nothing published, Today's step is "לחיבור שלי" unless a session, a sent-back card or a reader waits. Not walked (the demo cohort is in its first weeks) |
| W-M5 | Gather it: a title, an opening, and my shipped pieces as chapters, in the order I choose; see it as others will | Me → החיבור שלי | **Works 2026-12-21**: Noam's two shipped cards were already listed; title, opening, moved one down |
| W-M6 | Publish it: a web page anyone with the link can read. Off again: the link answers "not found" | Me → החיבור שלי → לפרסם | **Works 2026-12-21**: "לפרסם" gave /w/… that opened signed out; "להוריד מהאוויר" made it 404 |
| W-M7 | Print it as a book (A5, cover, contents, chapters) or save the PDF, and download it as a file I keep | The חיבור's page → להדפיס / להוריד | **Works 2026-12-21**: an A5 book of 5 pages (cover, chapters list, opening, a chapter to a page, numbers at the foot); the file downloads as one HTML page |
| W-M8 | Show it in the course's library, where members of this and later cohorts read it | Me → החיבור שלי → also in the library; Learn → the course → חיבורים | **Works 2026-12-21**: Eden's Learn shows "בסוף: החיבור שלכם" under each course and Noam's חיבור in the course's library |
| W-G2 | The guide sees who has published, with links | Desk → חיבורים | **Works 2026-12-21**: Desk → חיבורים lists Noam's, with "לקרוא" |
| W-O1 | Every course's last lesson is the publishing lesson | `courses/STRUCTURE.md`, `courses/PROMPTS.md`, `src/lib/config/prompts.ts` | **Done 2026-12-21**: STRUCTURE.md, PROMPTS.md and the planning prompt say every ship is a chapter and the last lesson is the publishing lesson |

**Not in this phase:** editing a shipped piece after scoring (a new card instead), co-written works, ISBN or a printer's file, selling.

# The design pass: walked again on the new screens (2026-12-21)

Clicked through on the laptop (`npm run dev`, phone 390 px and computer 1440 px) after the restyle. All work:

| Workflow | Screen and button | State |
|---|---|---|
| Today's next step | Today → the yellow card's black button (Eden: "יש שאלות בשבילך על BON-3" → Build) | works |
| Open a lesson | Learn → tap the whole lesson row | works |
| Ask about a paragraph | Lesson → "+ לשאול" under the paragraph → write → לשאול; the guide sees it on the computer | works |
| Read a guide's note | Lesson → the yellow "הערה אחת" pill opens it in place | works |
| Change stage on a phone | Build → the stage strip (count over the name) | works; a tap before the page has loaded is ignored |
| New card | Build → כרטיס חדש → the sheet → הוספה; open the card; the round ✕ closes the sheet | works |
| Talk | Hall → a conversation → write → the blue לשלוח | works (own messages in blue on the far side) |
| Sit at a table | Hall → a table | works on the laptop without the voice server only as far as choosing it |
| Share the record | Me → לשתף את הרשומה → the address field | works |
| My חיבור | Me → the חיבור card → the editor | works |
| Pause and come back | Today → הפסקה → להתחיל הפסקה → the paused view → חזרתי | works |
| The desk | Desk → section cards; on a phone the section bar jumps; the course book opens (200) | works |
| Live banner | Lesson during a live session → כניסה → the check sheet → the room | works on the laptop (no voice server: "the connection dropped", as expected) |
| Visitors | `/` and `/sign-in` signed out | works |


# Phase 13: ready for real people

Spec: `prompts/13-ready-for-real-people.md`.

## The owner

| Step | Where | State |
|---|---|---|
| O1. See whether staging is set up: each part (database, sign-in, files, phone notices, live video, GitHub, file links) says works, not set, or fails, with what to do | Desk → מערכת | works |
| O2. Point an uptime monitor at the site: it answers ok or not ok and the release, nothing else | `/api/health` | works |
| O3. Check two real phones before day one (a short list) | `GATE_2.md`, "Phone check" | written |

## A member

| Step | Where | State |
|---|---|---|
| M1. Read the lesson on a slow connection: the text first, then fonts and pictures | Learn → a lesson | works (first paint 2.5 s on slow 3G) |
| M2. Use the app at night (the phone in dark mode): every screen readable, cards and the yellow card right | all places | works |
| M3. My corner and my חיבור look like the rest of the app | Me → לצידך, Me → החיבור שלי, `/w/…` | works |
| M4. An empty screen says what happens next, or gives the button | Today, Learn, Build, Hall | works |

## A guide

| Step | Where | State |
|---|---|---|
| G1. An empty screen gives the guide's next step (no crews: make crews; nothing open: open a lesson) | Build, Learn, Hall → the desk | works |
| G2. The Courses page looks like the rest of the desk | Desk → קורסים | works |

## A supporter

| Step | Where | State |
|---|---|---|
| S1. The week page looks like the rest of the app, in day and night | the link they were sent (`/corner/…`) | works |

# Phase 14: the course studio

Spec: `prompts/14-course-studio.md`. Needs `ANTHROPIC_API_KEY` on the server (`atlas/RUNBOOK.md`). Without it, each AI button says the key is not set, and the copy-the-prompt path works as before.

## The owner

| Step | Where | State |
|---|---|---|
| O1. See that the AI key is set | Desk → מערכת, the AI line | works (stand-in API) |
| O2. Plan a course from a source: paste text or attach a PDF, press "תכנון עם AI"; the outline appears checked; save it | Desk → קורסים → קורס חדש | works (stand-in API) |
| O3. Write a lesson: open its workbench, paste or attach its pages, press "כתיבה עם AI"; the lesson appears with its problems, shape and the member's view | Desk → קורסים → a course → a lesson | works (stand-in API) |
| O4. Change a lesson with one line ("shorter second portion", "fix the problems"), press "שינוי עם AI"; it is checked again | the same workbench, under the lesson box | works (stand-in API) |
| O5. Publish; the lesson is on the page for every cohort with the course | the same workbench, "פרסום" | works (phase 7) |

# Phase 15: sources

Spec: `prompts/15-sources.md`. The open library is Sefaria; the server asks it, never the browser.

## The owner

| Step | Where | State |
|---|---|---|
| O1. Put a source in a lesson: `::: source {#id} תניא, ליקוטי אמרים א` with an empty body; press בדיקה; the words appear in the box under the library's own name for it, the preview shows the source card | Desk → קורסים → a course → a lesson | works (stand-in library) |
| O2. A reference the library does not know: a problem with its line ("not found in the open library"); paste the words by hand and it passes | the same workbench | works (stand-in library) |
| O3. "כתיבה עם AI" writes source blocks when the lesson reads a text | the same workbench | prompt written; not tried on the real API |

## A member

| Step | Where | State |
|---|---|---|
| M1. Read a source in a lesson: the reference, the words in the reading font, "בספריא" opens the whole page | Learn → a lesson | works (stand-in library) |
| M2. Ask a question or write a note on a source, like on a paragraph | the same page | works (stand-in library) |
| M3. Quote a source in my written piece: "הוספת מקור", type a reference, see the words, add them | Build → my card → the piece editor | works (stand-in library) |
| M4. My חיבור shows my sources, on the web and in print | Me → החיבור שלי → `/w/…`, print | works (stand-in library) |

## A guide

| Step | Where | State |
|---|---|---|
| G1. See a piece's sources beside "מבוסס על מקורות" when scoring | Build → the card | works (stand-in library) |
| G2. As the partner reading a written piece: three checks (the claim in one line, does the source say it, one question to explain), with the piece's sources above them | Build → the card in מראים | works |

# Phase 16: the pair

Spec: `prompts/16-the-pair.md`.

## A member

| Step | Where | State |
|---|---|---|
| M1. After a portion, write with my partner what we said: one line under the discussion question, "מה אמרנו בזוג"; my partner sees it and can change it | Learn → a lesson → the discussion question | works (seen live on the partner's page) |
| M2. In a live session, when the guide sends us to pairs: the clock, one tap to our table, back to the session when it ends | Learn → the lesson, live | works: the banner, clock and button; sitting at the table needs the voice server |
| M3. Set our weekly pair time; see it on Today on the day, with one tap to our table | Hall → the partner; Today | works |
| M4. Read the pair's four rules | Hall → the partner | works |

## A guide

| Step | Where | State |
|---|---|---|
| G1. See every pair's line under each discussion question, with names | Learn → a lesson (as a guide) | works |
| G2. Send pairs for N minutes; see the clock; they come back by themselves; call back early if needed | Learn → the lesson, live → "לזוגות" | built; the controls show inside the room, which needs the voice server: not seen on the laptop |

# Phase 17: the finish line

Spec: `prompts/17-the-finish-line.md`.

## A member

| Step | Where | State |
|---|---|---|
| M1. At the end of a lesson, say what was unclear (one line) and whether it was worth the time | Learn → a lesson → the end | works |
| M2. After publishing my חיבור, see "finished" on my record with its title, and the way on | Me; `/r/…` | works |
| M3. Choose to put my חיבור on the public shelf | Me → החיבור שלי | works |

## The owner (or a guide)

| Step | Where | State |
|---|---|---|
| O1. See who finished, the works, and per lesson what members said | Desk → סיכום המחזור | works |
| O2. Improve a lesson from what members said: one press opens the workbench with their lines in "what to change" | Desk → סיכום המחזור → לשפר את השיעור | works; for a lesson published from the repo the box is empty, so the lines are shown above it until its text is pasted |

## A visitor

| Step | Where | State |
|---|---|---|
| V1. Read the works members put on the public shelf | Front page → המדף; `/library` | works |

# Phase 19: the line (the path)

Walked on 2026-12-22 on the laptop stage, in Chromium at 390 and 1280 px. Not yet on a real phone.

| # | Who | What | Where | State |
|---|---|---|---|---|
| P-M1 | Member | Open the app and land on my path | `/path` (`/today` and every old link lead there) | works |
| P-M2 | Member | The one button leads to the right place | `/path` → the sheet's white button | works: walked for an evening soon and live, work sent back, a partner's draft, the next try. An explanation waiting: the rule is tested, the button not walked |
| P-M3 | Member | Scroll to the future and the past; open a past stop | `/path` → a circle or its name | works |
| P-M4 | Member | Bring a field in or take it out, read what moved, save | `/path` → משהו אחר → `/path/bend` | works |
| P-M5 | Member | Earlier, later, take off, by menu and keyboard; drag with a mouse | `/path/bend` → a workshop | works |
| P-M6 | Member | Pause and come back; the quiet list meanwhile | `/path` → הפסקה; חזרתי | works |
| P-M7 | Member | My partner's line beside mine, and where we touch | `/path`, 1000 px and wider | works |
| P-M8 | Member | First day: one circle, one button | `/path` | works |
| P-G1 | Guide | Open a member's path, read only | Desk → אנשים → המסלול | works |
| P-O1 | Owner | A course's field and workshops; the checker says what is wrong | `course.yaml`, `npm run course:check`, Desk → קורסים | works: the checker by command and by test; the desk uses the same checker and was not clicked through |

# Phase 20: the try

Walked on 2026-12-22 on the laptop stage, in Chromium at 390 and 1280 px; no connection was tried on the built app. Not yet on a real phone.

| # | Who | What | Where | State |
|---|---|---|---|---|
| T-M1 | Member | Open the try at "now": a title, a few sentences, a thing to move | `/path` → להתחיל → `/path/[course]/[lesson]/[portion]` | works |
| T-M2 | Member | Use it with a finger, a mouse or the arrow keys; the result in large numbers | the try | works |
| T-M3 | Member | Read it with no script and no connection | the try | works. A guess shows its question and choices only: its answer is not sent before answering |
| T-M4 | Member | Say it in one sentence; the circle fills, the line grows, my partner's sentence appears | the try → להגיד את זה | works |
| T-M5 | Member | With no partner, the same way | the try | works |
| T-M6 | Member | Ask on a paragraph or on the tool, read answers and notes | the try → the line under it | asking works, and arrives by itself; answering and notes use the lesson page's parts and were not walked here |
| T-M7 | Member | Commit to a guess, then see the group's counts | a `guess` | works |
| T-M8 | Member | Read the whole lesson in one go, and print it | the try → לקרוא ברצף | reading works; printing is the browser's own and was not tried |
| T-G1 | Guide | See every sentence said at a stop, with names | the try, as a guide | works |
| T-O1 | Owner | Put a tool in a lesson, try it in the preview, publish | Desk → קורסים → כתיבה | works |

# Phase 21: the workshop

Walked on 2026-12-22 on the laptop stage with three browsers: a guide and a member at 1280 px, a member at 390 px. There is no voice server on the laptop, so sound, pictures and recording inside a workshop evening were **not** tried. Not yet on a real phone.

| # | Who | What | Where | State |
|---|---|---|---|---|
| W-G1 | Guide | Open a workshop: which, how many seats, two evenings at once | Desk → ערבי סדנה → לפתוח סדנה | works |
| W-M1 | Member | Open its door: what I will have, who sits, what is missing first | `/path` → the workshop → `/workshop/[course]/[workshop]` | works |
| W-M2 | Member | Sit, and get up without a penalty | the door | works |
| W-G2 | Guide | Seat someone early, free a seat, deal the pieces and change by hand | the door → למנחה | works |
| W-M3 | Member | Open my piece, mark one thing, write what it says | the door → לחלק שלי | works |
| W-M4 | Member | The others' pieces are closed, and open once told | my piece | works |
| W-M5 | Member | Take my one thing, write it, show the draft, hand it in, see its state | the door → להתחיל את העבודה שלי | works; linking a pull request uses the board's command and was not walked here |
| W-M6 | Member | Pin a note: works, question, idea; read those on mine | the draft, or the evening | works |
| W-G3 | Guide | The running order: a ready one, changed by hand, moved on | the evening | moving works; changing the steps was not walked |
| W-G4 | Guide | A draft on the table with a clock; everyone sees the same line | the evening | works |
| W-G5 | Guide | "מי מסביר?": one is picked, and may pass once | the evening | works |
| W-M7 | Member | From a phone: the table, the order, the notes, a hand | the evening | works, without sound |
| W-G6 | Guide | Someone is missing: give their piece on, or mark it told | the door, the evening | works |
| W-M8 | Member | Leave in the middle with one line to the team; the path goes on | the door → לצאת מהסדנה | works |
| W-G7 | Guide | Close the workshop; it says how many works were not explained | the door → למנחה | works |

# Phase 22: the proof

Built on 2026-12-22. The owner asked for one round of pictures: the screens were looked at beside the designs and corrected, at 390 px, and What I made at 1280 px. Explaining was recorded and sent in a browser with a made-up microphone. **Not tried: a real microphone, a real phone.**

| # | Who | What | Where | State |
|---|---|---|---|---|
| X-M1 | Member | One question from a real person, speak for up to 90 seconds with a ring | the path → `/path/explain/[card]` | works with a made-up microphone |
| X-M2 | Member | Start again as often as I like, hear it, send it | the same | recording, hearing and sending work; starting again was not pressed |
| X-M3 | Member | Explain live at a table instead | the same | built, not pressed |
| X-G1 | Guide | Hear it; pass with four marks and a line, ask more, or "not yet" | Desk → the card | as in phase 8, not walked again |
| X-M4 | Member | My work hangs on the path | `/path`, `/made` | looked at with the demo works |
| X-M5 | Member | Leave my voice: this cohort, or later ones too; take it down | Explain, a work's page | works on the server |
| X-M6 | Member | Hear others only after my own sentence, and say "זה עזר לי" | the try | works on the server |
| X-M7 | Member | Walk back; open a work with its reader, voice, marks, notes | `/made`, `/made/[card]` | looked at |
| X-M8 | Member | Share, all from one place | `/made` → לשתף | built over the screens that exist; those keep their old look |
| X-M9 | Member | Print the folding strip, and the book | `/made/strip`, `/me/work` | the strip was printed to PDF and looked at; the line joins across the folds |
| X-M10 | Member | Level, points, notices, my data, my hours | the bottom of `/made` → `/made/more` | page loads |

# Phase 23: the people

Built on 2026-12-22. Checked by loading each page and sending the commands to the running demo as a guide, a seated member and someone not seated. The screens were then looked at once, at 390 px and 1280 px, with a guide and three members in. **Two people have not sat at one stop and talked: there is no voice server on the laptop.**

| # | Who | What | Where | State |
|---|---|---|---|---|
| H-M1 | Member | See the stops with people at them now, and the guide walking around | `/here` | works |
| H-M2 | Member | Sit at a stop: the same try side by side, microphones off until "לדבר" | `/here`, the try | built; needs a voice server to try |
| H-M3 | Member | Say what I want in one line; it goes when I leave | `/here` | works |
| H-M4 | Member | Raise a hand from any page, and see that the guide is coming | a tab on the edge while a guide walks around; always on `/here` | works |
| H-M5 | Member | Look into an evening as a listener, if the guide opened it | `/here` → להציץ | works on the server: closed before, open after, no hand and no piece |
| H-M6 | Member | Nobody here: usual hours, a line for my partner, the next evening | `/here` | page loads; hours appear after two weeks of counts |
| H-M7 | Member | Talk with my partner, my team, the cohort and a guide | `/here` → `/hall/[channel]` | as before |
| H-G1 | Guide | Walk around until an hour I set, see hands in order, sit beside one | `/here`, Desk | the commands work |
| H-G2 | Guide | All the paths, with hands, explanations, a quiet week, who is away | `/desk` | page loads |
| H-G3 | Guide | Each waiting thing with its one button | `/desk` → מחכים לך | page loads |
| H-G4 | Guide | The stop most people stand at, with their words | `/desk` → תחנה שכדאי לתקן | page loads; the owner opens it in the workbench, a guide opens the try |
| H-O1 | Owner | Choose the field and group lessons into workshops from a form | Desk → קורסים וניסיונות → a course | works |
| H-O2 | Owner | Pieces, tools, workshops and field from the existing course prompts | the same | since phases 20 and 21 |

**Where each part of the old desk went.** הזמנה ואנשים: applications, invitations, people (paid, crew, level, remove), partners, crews. קורסים וניסיונות: the courses, a new cohort, the system page. ערבי סדנה: workshops, planned lessons, recordings. סיכום המחזור: the summary, scores to download, published works, reports. הדפסה: books and handouts. Cards that wait for the guide and people who went quiet are in "מחכים לך".

# Phase 24: the open night, and one look

Walked on 2026-12-22 on the laptop stage: a guest with no account and a maker, in two browsers at 390 px. The other screens were looked at once each, at 390 px.

| # | Who | What | Where | State |
|---|---|---|---|---|
| N-G1 | Guide | Plan an open night: when, which works; open it, close it, copy its link | Desk → ערבי סדנה → ערבים פתוחים | rules tested; the form was seen, not sent |
| N-M1 | Member | Say yes for my work, and choose which answer guests hear | `/made`, a notice | rules tested; hearing a voice in the night was not tried |
| N-M2 | Member | Invite: a link to send; supporters see it when "ערבים פתוחים" is on for them | `/made` | the card was seen; the supporter's side was not walked |
| N-V1 | Guest | Open the link, walk along the works, leave a line | `/night/…` | works |
| N-V2 | Guest | Ask a maker who is here, and get the answer on the page | `/night/…` | works |
| N-M3 | Member | See questions as they come, and answer | `/night/…`, a notice | works |
| N-S1 | Stranger | Understand, walk along works, press one button | `/` | looked at. With nothing on the public shelf it shows what the courses make, and says so |
| N-S2 | Stranger | Apply; join from a link | `/apply`, `/join/…` | new look; the steps did not change and were not walked again |
| N-A1 | Anyone | Every screen in the new look, nothing leads to an old one | everywhere | colours, type and shapes are one everywhere; the board, the reading page and the printed book keep their layout |
| N-O1 | Owner | What every function became | `atlas/PATH.md` section 8 | marked row by row |

# The core, around the Path (2026-12-22)

Walked on the laptop stage with four browsers. No sound between people, and no real recording of an evening, was tried.

| # | Who | What | Where | State |
|---|---|---|---|---|
| K-G1 | Guide | Open a lesson's page for everyone in an evening, move everyone to a paragraph, close it | the evening → לפתוח את העמוד | works |
| K-M1 | Member | Hear an evening by the page | the workshop's door → לשמוע את הערב, לפי העמוד | built; needs a real recording to try |
| K-M2 | Member | Write a small work after a lesson's tries, hand it to my partner, or skip it | the path → `/path/small/…` | works |
| K-M3 | Member | Read my partner's, ask one question, hear them, say it is clear or ask for one more round | the path, a notice → `/path/read/…` | works; "one more round" is tested, not walked |
| K-M4 | Member | See the crew's goal and open the board | `/path`, `/here` | works |
| K-M6 | Member, guide | See on the board what waits for me first, and open it in one press | `/build` | looked at as a member, a member with three things waiting, and a guide |
| K-M7 | Anyone | Check sound before sitting down, or when nothing is heard: microphone, speaker, line | `/here` → לבדוק קול; the table → לא שומעים? | works on the laptop stage; not yet on two real devices |
| K-M5 | Member | End joining by choosing a first try | `/path/first` | works |

---

# A real course: the owner's books (2026-12-22)

## A member

| # | What | Where | State |
|---|---|---|---|
| 1 | Sees the chapter's sections as stops, and opens the one that is now | The path | works |
| 2 | Reads the section in English on a page of its own, with the chapter's sections beside it | `/path/<course>/<chapter>/<section>` | works |
| 3 | Asks about a paragraph, table or sum, and reads what others asked | Beside it on a computer; a touch on the paragraph on a phone | works |
| 4 | Solves a review question with a partner in one shared answer, then opens the solution | In place, under the question | works |
| 5 | Writes the chapter's exercise, keeps a draft, hands it to the partner | "העבודה של הפרק" | works; the last chapter of a part is written in its workshop |
| 6 | Looks up a term or a formula | The course's list, "לחפש בזה כשצריך" | works |

## The guide

| # | What | Where | State |
|---|---|---|---|
| 1 | Reads any section, sees every pair's answer under its question | The same pages | works |
| 2 | Publishes the course | Desk, Courses: "פרסום מהקוד": all 21 at once | works |
| 3 | Turns another book into a course | On the laptop or with Claude Code: the `course-from-book` skill and `npm run book:new`, `book:lay`, `book:draw`, `book:check` | works for six books; no button, because the books' repositories are not on the server |

---

# The way in, step 1: seeing and choosing (`atlas/ONBOARDING.md`)

| # | Who | What | Where | State |
|---|---|---|---|---|
| 1 | Stranger | Sees every course by its question, and narrows by subject | `/` | works |
| 2 | Stranger | Opens a course: what is in hand at the end, every lesson by name, shares it | `/c/<course>` | works; the share sheet not tried on a real phone |
| 3 | Stranger | Reads one section with no account | "לקרוא", `/c/<course>/read` | works |
| 4 | Stranger | Asks to join, for that course | "לבקש להצטרף" → `/apply` | works; the desk shows which course |
| 5 | Member | Is asked what to learn when nothing was chosen, chooses, and begins at a good section | `/courses`, "לבחור בקורס הזה" | works |
| 6 | Member | Sees every lesson of a course, what is done and what is now | `/courses` | works |
| 7 | Member | Adds a second course | `/courses`, "עוד דברים ללמוד" | works |
| 8 | Owner | Writes a course's face and sees its poster as it is written | Desk, Courses, the course, "הפנים של הקורס" | works; the drawing is changed in the outline's text |

# The way in, step 2: joining a group (`atlas/ONBOARDING.md`)

Try it in the demo: choose "אף אחד" in the Demo bar, open `/`, press a group, "לשבת כאן", then "להיכנס כאדם חדש".

| # | Who | What | Where | State |
|---|---|---|---|---|
| 1 | Owner | Opens a group: course, first evening, hour, seats, guide, a line, and who may come in. Its poster shows as it is filled | Desk → קורסים וניסיונות → "לפתוח קבוצה" | works |
| 2 | Owner, guide | Sends the group's link, or a personal one for a group behind a link | Desk → הזמנה ואנשים: "הקבוצה", "הזמנה" | works |
| 3 | Stranger | Sees which groups start soon, with whom and how many seats | `/`, `/c/<course>` | works |
| 4 | Stranger | Sits: signs in, a name, 18 or over, the rules | `/g/<group>` → "לשבת כאן" | works; Google and email not tried with real accounts |
| 5 | Stranger | Asks for a seat with a line, and sees the answer on the same page | `/g/<group>` → "לבקש מקום" | works |
| 6 | Guide | Reads who asks, says yes or no, or writes to them | Desk → הזמנה ואנשים → "מבקשים להצטרף" | works |
| 7 | New member | Sees their place and when it starts, reads the first section, says hello, decides about their voice | `/g/<group>` | works |
| 8 | Member | Joins a second group in one press, and moves between the two | `/g/<group>`; `/path`, the row under the name | works |
| 9 | Member | Gets up, and the seat is free | `/g/<group>` → "לקום מהקבוצה" | works |
| 10 | Two people | Press for the last seat at once: one sits, the other is told and offered the other groups | `/g/<group>/sit` | works, and has a test on the database |
| 11 | Guide | Changes the evening, the seats or the door | Desk → "לערוך את הקבוצה" | works; the evenings ahead move, and members are told |
| 12 | Under 18 | "עוד לא" leads to the page that exists, and leaves no account | `/g/<group>/sit` → `/join/not-yet` | works |

# The way in, step 3: waiting, and the calendar (`atlas/ONBOARDING.md`)

| # | Who | What | Where | State |
|---|---|---|---|---|
| 1 | Stranger | Asks to be told when a course has a group: address, days, hours, no account | `/c/<course>` → "להודיע לי כשתיפתח קבוצה" | works |
| 2 | The same person | Comes back, changes it, or stops waiting and erases the address | `/c/<course>/wait`, same browser | works |
| 3 | Member | Waits for another course, and sees it on its poster | `/courses` | works |
| 4 | Owner | Sees who waits for what and when, and opens a group for them | Desk → "לפתוח קבוצה", "מי מחכה למה" | works |
| 5 | Owner, guide | Writes one letter to all who waited, and erases the addresses | Desk → הזמנה ואנשים → "לכתוב לכולם", "כתבתי להם" | works; the letter opens in the guide's own mail program |
| 6 | Stranger, member | Enters the line of a full group, sees their place, leaves it | `/g/<group>` → "להיכנס לתור" | works |
| 7 | In the line | Is told when a seat is free, and sits | `/path`, `/g/<group>` | works |
| 8 | Guide | Gives a free seat to someone in the line | Desk → "בתור למקום" → "לתת מקום" | works |
| 9 | Member, guide | Puts all the evenings in a calendar | `/g/<group>` → "להכניס ליומן" | the file was read by another calendar library; not tried in Google, on an iPhone or in Outlook |
