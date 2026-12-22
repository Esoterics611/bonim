# The way in: choosing what to learn, and with whom

Owner, 2026-12-22: "We got to plan the whole onboarding and showing the courses. In terms of a student coming in: someone got a link, and let's see all the beautiful groups I can join and the beautiful things that I can learn."

**Steps 1 and 2 are built, and of step 3 the waiting lists and the calendar (2026-12-22, at the owner's yes).** The pictures are in `design/onboarding/`; `node design/onboarding/draw.mjs` draws them again.

## 1. The goal

**Someone with a link sees what they can learn and with whom, chooses, and has a seat in a group within two minutes.** Before they leave they know when it starts and have one small thing to do.

## 2. What happens today

- A link (`/join/<code>`) leads into one cohort. It never says what will be learned, with whom, or when. Then five steps: sign in, name, rules, GitHub, "what do we start with".
- That last step shows a card for each workshop of every course, named by its first section: "Part I Overview", "Home", "About This Book". Nobody can choose from that.
- One cohort holds all eight courses at once. Nothing says which one a person is taking.
- On a phone the path shows the next sections of one course. The list of courses is a small line at the bottom of "לשנות כיוון".
- Without a link there is a form (`/apply`) and a wait for an answer.

## 3. The idea underneath

**A course is what. A group is with whom and when.** People choose a course by its question, then a group by its evening and its people.

- A group is today's cohort, with **one** course, a fixed evening, a guide and a number of seats. In the app's words for the public: **קבוצה**, never מחזור.
- Being in two groups is allowed. Each has its own path.
- When a course has no group, people can wait for one. The guide sees how many wait and for which hours, and opens the group that already has its people. This is also how the owner learns which course to run first.

## 4. Who arrives, and from where

| | The link | What they see first |
|---|---|---|
| 1 | A friend sends a **course**: `/c/<course>` | The course (screen 2), with "גל שלח לכם את זה" |
| 2 | A guide or a member sends a **group**: `/g/<group>` | The group (screen 3) |
| 3 | The front page: `/` | All of it (screen 1) |
| 4 | A member already inside | "קורסים" (screen 6) |

Every link opens without signing in, on a phone, and shows a picture of the course when it is sent in a chat.

## 5. The way, screen by screen

| Screen | Picture | What it is for | The one button |
|---|---|---|---|
| 1. The shelf | `1-shelf.png`, `desktop.png` | Groups that start soon, then every course as a poster: one drawing in the app's thick lines, and the question it answers | A poster |
| 2. A course | `2-course.png` | What you will be able to do, what you will hold at the end, the whole way in parts, one section to read now, and its groups | לבחור קבוצה |
| 3. A group | `3-group.png` | Twelve seats round a table, who guides, which evening, what a week looks like. One seat is lit for you | לשבת כאן |
| 4. Who you are | `4a-sign-in.png`, `4b-name.png` | One press to sign in, then a name, 18 or over, and the rules. The chosen group stays on top | מסכימים, ונכנסים |
| 5. You are in | `5-in.png` | Your seat, filled. When it starts. Three small things until then | להתחיל לקרוא |
| 6. Courses, from inside | `6-inside.png` | My courses, where I am in each, the whole list of its lessons, and what else there is | להמשיך |
| The guide opens a group | `desk-open-group.png` | Who waits for what, the group's details, who may come in, and how it will look | לפתוח, ולהודיע למי שמחכים |

## 6. Requirements

**M** must be there for the first real group. **S** soon after. **L** later.

### The shelf and the course

| # | | Requirement |
|---|---|---|
| 1 | M | The shelf, a course and a group open to anyone, with no account |
| 2 | M | A course has a public face: its question (Hebrew, up to 60 letters), a paragraph, what you hold at the end, hours a week, its language, what one needs to know first, and its drawing. A course with no face is not on the shelf |
| 3 | M | A poster says the truth about its groups: the date and the seats left, or that there is none yet and how many wait |
| 4 | M | The whole course is shown before joining: its parts and its lessons by name |
| 5 | M | One section of each course can be read without an account. The author picks it. Everything else stays closed |
| 6 | M | A course taught in English says so on its page, before anyone joins |
| 7 | S | Choosing a subject narrows the shelf. With fewer than six courses the buttons are not shown |
| 8 | S | A link sent in a chat shows the course's drawing and question |
| 9 | S | Works people made in this course, by their own choice (the public shelf that exists) |
| 10 | L | "לא מצאתם?": say what you would like to learn |

### Joining

| # | | Requirement |
|---|---|---|
| 11 | M | What was chosen is kept through signing in. Nobody chooses twice |
| 12 | M | Two screens at most between "לשבת כאן" and the seat. Someone with an account: none |
| 13 | M | Signing in with Google, beside the link by email and GitHub. No password |
| 14 | M | Asked at the door: a name, 18 or over, and the rules. Nothing else |
| 15 | M | Whether your voice may be recorded is asked before the first evening. Until answered it is no |
| 16 | M | GitHub is asked for only by a course that needs it, when it first needs it |
| 17 | M | The last seat goes to one person. Whoever comes a moment later is told, and offered another group or to wait |
| 18 | M | Three kinds of door, chosen by the guide: anyone; after the guide says yes; only with a link |
| 19 | M | Joining a second group takes one press |
| 20 | M | Getting up from a group frees the seat. What was written stays with its writer |
| 21 | S | Waiting for a group: a course, good hours, and one message when it opens |
| 22 | S | A full group has a waiting line of its own |

### The first minutes, and until the first evening

| # | | Requirement |
|---|---|---|
| 23 | M | Screen 5 replaces "במה מתחילים?". One thing is first: the opening section, by its real name |
| 24 | M | Reading is open from the moment of joining, before the group starts |
| 25 | S | One line to the group: "למה דווקא זה?". The others see it, and may answer |
| 26 | S | All the evenings go into a calendar at one press |
| 27 | S | A message a day before the first evening, and an hour before it |
| 28 | M | The app never shows a section called "Home", "Overview" or "Part I" as the first thing to do. The author names the first section |

### From inside

| # | | Requirement |
|---|---|---|
| 29 | M | The bar at the bottom has four places: המסלול, **קורסים**, מי כאן, מה שיצרתי |
| 30 | M | On a phone, from "קורסים", every lesson of my course is two presses away, with what is done and what is open |
| 31 | M | In two groups, the path says which one it shows, and changes at one press |

### The guide

| # | | Requirement |
|---|---|---|
| 32 | M | Opening a group from the desk: course, first day, evening, seats, guide, door. Its poster is shown as it is filled in |
| 33 | M | Requests wait at the desk with the person's line, and one press answers |
| 34 | S | Who waits for what, with the hours they gave |
| 35 | M | The owner writes a course's public face at the desk, beside its lessons |

## 7. Who sees what

| | Before joining | In the group |
|---|---|---|
| A member's name | The first letter only, and only of those who agreed to be shown. Everyone else is a taken seat | The name they chose |
| Email | Never | Only guides and the owner |
| The guide's name and line | Yes | Yes |
| Lessons | Names, and the one open section | All that is open |
| What people wrote | Only what its maker put on the public shelf | As today |

Under 18: "עוד לא" leads to the page that exists (`/join/not-yet`). Nothing else changes, and `UNDER_18_OPEN` stays off.

## 8. When things go otherwise

- **No course has a group yet.** The shelf shows the courses, and every button is "להודיע לי". It never looks empty.
- **The group began.** It stays joinable for the first two weeks, and says "בשבוע השני". After that it leaves the shelf.
- **The link is old, or the group is full.** The course opens, with its other groups. Never a dead end.
- **They signed in on another device.** The choice travels in the sign-in link.
- **A weak connection.** The words, dates and seats are in the first answer. The drawings are part of the page, not files.
- **Too few came.** The guide moves the start or joins two groups. Everyone gets one message, and may get up.

## 9. Three ways to show the courses

| | Picture | For | Against |
|---|---|---|---|
| **Posters** (recommended) | `1-shelf.png` | Each course is a question and a drawing. Works with three courses and with thirty. The groups stand on top | Eight courses are a long scroll on a phone |
| **A map** | `alt-map.png` | The most ours: you stand at the station, each line is a course, and it turns into your path when you choose | Names shrink to one word, and it is full at about eight |
| **Departures** | `alt-groups.png` | People and dates first. The best page once many groups run | With one group it is a page with one line |

The posters now. The map can be the moment after choosing: the lines fall away and one stays. Departures when there are more than five groups at once.

## 10. On the code

| Needs | There is | To add |
|---|---|---|
| A group with one course | `Cohort`, `courseIds`; a person may be in several | On `Cohort`: `door` (open, ask, link), `seats`, `evening` (day, time, minutes). New groups take one course |
| A public face | `Course.for`, `endsWith`, `field`, `workshops` | `question`, `about`, `hours`, `needs`, `open` (the free section), `drawing`. In `course.yaml` and at the desk |
| Joining without a code | `joinCohort` by invite; `applyToJoin` | `takeCohortSeat`: checks the door, the seats and 18 in one transaction |
| Waiting | nothing | `waits/{id}`: course, hours, whom to tell |
| Reading before joining | `lessonPage` refuses anyone with no seat | One path that renders only the free section, with no questions or names |
| Signing in with Google | GitHub and email link | The provider in Firebase, and its button |
| The way in | `/`, `/apply`, `/join`, `/path/first` | `/c/<course>`, `/g/<group>`, `/courses`. `/path/first` goes. `/apply` becomes a request to a group |

Rules to audit when built: what a stranger can read, and the seat count.

## 11. The order

Each step is worth having alone.

1. **See.** The faces of the six books, the shelf, the course page, the free section, and "קורסים" inside with every lesson. Nothing about joining changes.
2. **Join.** Groups with a door, seats and an evening; opening one at the desk; screens 3, 4 and 5; Google.
3. **Gather.** Waiting for a group, the line to the group, the calendar, messages, the picture in a chat.

### Step 1, as built

- `/` is the shelf, `/c/<course>` a course, `/c/<course>/read` its open section, `/courses` the courses from inside. `/learn` leads to `/courses`. The face is in the outline (`courses/STRUCTURE.md`) and in a form at the desk.
- **Choosing works before groups do.** In a group with several courses a member presses "לבחור בקורס הזה", and the path becomes that course's. Someone who chose nothing is asked first.
- **Done:** 1 (the shelf and a course), 2, 4, 5, 6, 7, 9, 28 in part (the first sections of four books were renamed), 29, 30, 35. A course is on the shelf only when all its lessons are written, so "בונים עם AI" is not.
- **Changed from the pictures:** no groups, dates or seats on the posters, since there are none yet. The button outside is "לבקש להצטרף", which carries the course to the form and to the desk. The heading is "בחרו מה ללמוד" until there is also a "ועם מי".
- **Not done from step 1's list:** a picture of the course when a link is sent in a chat (8). The question and the text do show.

### Step 2, as built

- **A group** is a cohort with one course, an evening, seats and a door (`src/lib/domain/groups.ts`). A cohort made before keeps working as it did, and is not on the shelf.
- `/g/<group>` is the group: the table before sitting, and "יש לכם מקום" after. `/g/<group>/sit` asks for a name, 18 or over, and the rules. An invite link leads to the same page, with the door open. `/desk/groups` opens one.
- **Opening a group plans its evenings**, one a week, each on the first lesson of its week. The guide sees them under "ערבי סדנה" and can cancel one. Moving the first evening or the hour moves those ahead, and whoever sits is told.
- **The list of who sits is on the group's own document**, so the last seat goes to one person. A guide's yes and an invite link keep to the number of seats too.
- **Done:** 3, 11 to 20, 23, 24, 28, 31, 32, 33.
- **Choices made:** the door starts at "אחרי שאתם מאשרים", until the owner says otherwise. The first letter is shown only of those who ticked it. A request that was refused is final for that group. The voice is asked on "יש לכם מקום", and is no until answered. Reading before the start is the first week, and the section anyone may read. Whoever is taken out by a guide cannot sit again; whoever got up can.
- **Changed from the pictures:** "להכניס ליומן" waits for step 3, and the voice question stands in its place. "להגיד שלום" opens the group's talk. The left column of "לפתוח קבוצה" shows requests that came through `/apply`, until there are waiting lists.
- **Not there yet:** nobody is told by email. Someone who asked sees the answer on the same page, and on their phone if they turned notices on. The desk has a link that opens a letter to them.
- **By hand:** Google sign-in must be turned on in Firebase (`atlas/DEPLOY.md`, 2b).

### Step 3, as built: waiting lists and the calendar

- **Waiting for a course** (21, 34): `/c/<course>/wait` takes an address, good days and hours, with no account. It is what a course with no group offers, and stands under the groups of one that has them ("אף ערב לא מתאים?"). The person sees it again in the same browser, changes it, or erases it. `src/lib/domain/waits.ts`.
- **The desk says who waits for what**, and which days and hours suit at least half. Opening a group tells whoever has an account, and makes one letter to everyone, with nobody's address shown to the others. "כתבתי להם" erases the addresses. A group behind a link tells nobody.
- **A full group has a line** (22). When a seat is freed, by getting up, by the guide or by adding seats, everyone in the line is told in the app, and the first to sit has it. The guide can give a free seat to one of them.
- **The calendar** (26): Google's own page with a repeating evening; an address that iPhone, Mac and Outlook follow, where an evening that moves also moves; or a file. Each has a reminder an hour before. The address is secret, one for each person, made when they sit, and empty once they get up.
- **A poster with no group** says how many wait, from three up. Fewer is nobody's business.
- **Not built from step 3:** the line to the group (25) stays a link to its talk; messages by email (27), which need a mail service; the picture in a chat (8).
- **To know:** the app sends no email. "נכתוב לכם" is kept by the guide, who presses "לכתוב לכולם". In Google Calendar an evening that moves does not move by itself: members are told in the app.

## 12. How we will know

Five people who were never here get a course link on their phone, and nobody helps them.

- They can say what the course is about and when it starts, within a minute.
- Four of the five have a seat within two minutes of deciding.
- Nobody asks "what do I press now?".

## 13. For the owner to decide

| | Question | Until you say otherwise |
|---|---|---|
| 1 | Posters, map or departures | Posters |
| 2 | The first groups: open to anyone, or after your yes? | After your yes. You are filling twelve seats and want to know who comes |
| 3 | Is there a price? | None is mentioned anywhere |
| 4 | Which course opens first, on which evening, from when? | Only you can say. The dates in the pictures are made up |
| 5 | The questions on the posters | They are drafts of mine. They are the first thing anyone reads, so they should be yours |
| 6 | First letters on the seats before joining | Only of those who agree |
