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
| O3 | Make a cohort: name, course, start date. The desk moves to the new cohort | Desk → מחזור חדש | Works. **Fixed 2026-12-21:** the desk stayed on another cohort, so the next invite went to the wrong one |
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

A quick full run: be Ronnie → Desk → מחזור חדש (start date today) → Invite → copy the link → Demo bar: אדם חדש → open the link → join → Today shows lesson 1. Or skip the link: as Ronnie, Desk → People → להוסיף מישהו שכבר ברשת → Eden, then switch to Eden.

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
