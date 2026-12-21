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
