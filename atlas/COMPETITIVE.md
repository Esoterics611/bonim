# Competitive study (2026-12-22)

Research only. For the owner: how Bonim compares with programs that run their own way of learning, and what to change for cohort 1.

**How it was done.** Web searches, 2026-12-22. Opening pages directly failed (recurse.com, weskao.com, skillscouter.com, Substack are not allowed by this session's network), so facts come from search summaries of official pages, help centres, press and participants' write-ups. **(unchecked)** marks what is from memory. Nobody here used these products from the inside. Sefaria, Duolingo and Brilliant are not measured as competitors (owner, 2026-12-22).

---

## 1. Verdict

**As a system, yes. In practice, not yet, and not at the centre.** None of the programs found puts the text, the pair, the crew, the thing made each week, the defence without help and the member's own book into one connected system. The Torah programs (SVARA, Drisha, the Israeli virtual batei midrash, Project Zug, JLI) run on Zoom or a room, a PDF or printed source sheet, email and a sign-up form. Questions vanish when the call ends, and nothing a member makes outlasts the course. The cohort programs (altMBA, Write of Passage, Maven, Buildspace) run on Slack or Discord plus Zoom. The ones with their own system each built one part very well: Minerva the live seminar, 42 peer checking, Alpha the self-paced practice loop, Neuromatch pods and projects. On paper Bonim is the only one that does the whole loop for a small cohort learning a text by making things.

**Where Bonim is worse today, honestly:**

1. **The heart is off-screen.** Chavruta is the core of Bonim, but the box "לדיון בזוג" at the end of a portion is static text (`LessonView.svelte`, `kind === 'discuss'`). The app does not know whether the pair talked, the guide cannot see what pairs said, and the live session has no timed pair segment. SVARA's two hours (half chevruta, half shiur, every shiur opening with *chazara*, going back over what the pairs found) and Minerva's polls, where every voice is visible, beat Bonim at the one thing Bonim says it is.
2. **The lesson shows prose about the text more than the text itself.** Every serious beit midrash puts the source in front of the pair. Phase 15 is fixing this: a `source` block with a `ref` is in the working tree now.
3. **Nobody reads anyone else's work except their partner.** altMBA (feedback on five peers' projects the day after each deadline), Write of Passage (feedback on every draft, in pods) and Buildspace (public weekly updates) make reading each other's work the engine. In Bonim, shipped work reaches the partner, the crew's board, the guide, the record and, at the end, the publication. Outside the crew, nobody in the cohort sees it week by week.
4. **Finishing is a tool, not an event.** Acton (public exhibitions every 4 to 6 weeks), Neuromatch (five-minute talks to the pod on the last day), MATS (a symposium) and Buildspace (Demo Day) end with people standing up and showing. Bonim has the publication, but no closing moment yet (phase 16).
5. **It is unproven.** Live sound, tables and replay have not been used on real phones by real people. Minerva's Forum and 42's intra have run for years. A beautiful screen that drops sound in week 1 loses the cohort.
6. **It is built for code first.** Card ids like "BON-12" and a five-column board fit a pull request. For someone writing an insight on Tanya chapter 1, they read like a ticket system.

**Where Bonim must clearly beat them, not match them:** the pair's work is visible and kept (better than SVARA's Zoom breakouts); the source is on the page and in the member's writing (better than PDF sheets); every member leaves with a book they made (better than any certificate); the guide makes a course in an afternoon and improves it from what the cohort asked and said (no one else has this loop); and someone who cares sees the work each week (no adult program does this).

---

## 2. The programs

### Online seminar and research-led programs

| Program | What it is | Signature moves | Better than Bonim | Bonim must beat it by |
|---|---|---|---|---|
| **Minerva** (Forum) | Fully active seminars of under 20, on its own video platform | A lesson plan of timed segments; breakouts made by the system, with live activity per room for the guide; polls that steer the session; poll answers and spoken contributions scored on a 4-point rubric; required pre-work; a recording with a clickable timeline of events. Talk time was measured in 2019; the help centre now says it is not | A timed run of the session; every member answers in writing at once; pairs formed and returned automatically | Being on the text, not on faces (the page follows the guide, replay from a paragraph), plus a timed pair segment and an "everyone answers" moment, with no surveillance |
| **Neuromatch Academy** | Two to three weeks online, intensive; pods of about 15 with a TA, matched by time zone, interest and language | Half of each day on material in the pod, half on a group project; each project group has a TA and a mentor; a 5-minute talk to the pod on the last day | Every day ends in real work with a person beside you; a clear final talk | Bonim's crew of 4 and partner are closer than a pod of 15. It must give the crew a final moment like Neuromatch's |
| **MATS** | Research fellowship, about 10 to 12 weeks | Weekly 1-hour mentor meeting plus daily messages; a written research plan about a month in; a symposium at the end | The plan early, the presentation at the end | The member's חיבור should have its question and title in week 1, not be assembled in the last week |
| **Polygence** | One-to-one research mentoring, about 10 sessions, from about $2,895 | Two rounds of feedback from a writing reader; a symposium | A second reader for the writing | Bonim publishes the work itself (web page and A5 book), with a crew and a partner |

### Peers instead of lecturers

| Program | What it is | Signature moves | Better than Bonim | Bonim must beat it by |
|---|---|---|---|---|
| **42** (and Holberton, Zone01) | Free, no lecturers; projects checked by peers | Evaluation slots booked in the intra; asking for a check costs a point, checking earns one; a fixed checklist per project ("Can't support / explain code: 0", "Cheat: −42"); no-shows cost points; a countdown to dropping out (the "black hole", **unchecked**) | An explicit checklist for every check; the rule that unexplained work scores zero | A partner's check as clear as 42's scale, in three questions, without the points market |
| **Recurse Center** | Free, self-directed 6- or 12-week retreats for programmers | Daily check-ins; four social rules ("no well-actually's", "no feigned surprise"); Virtual RC, a map of rooms you see into before entering; pairing stations where sitting alone means "open to pair"; alumni keep access ("Never graduate", **unchecked**) | Small culture rules that make pairing safe; seeing who is where | The Hall already does the map. Borrow the rules for chavruta; keep finishers in |
| **Launch School** | Self-paced mastery, $199 a month | No time limits; a timed written assessment then a live interview with no notes | The interview without notes | The 90-second explanation is the same idea, inside a cohort, with Pause |
| **The Odin Project** | Free open curriculum | One big Discord of volunteers; no formal review | Scale, free | There is no one beside you there |

### Ship every week

| Program | What it is | Signature moves | Better than Bonim | Bonim must beat it by |
|---|---|---|---|---|
| **altMBA** | 4 weeks, 13 projects, groups of about 5 that change weekly, a coach per 10. Its team announced it is closing (year unclear) | Three deadlines a week; projects posted to the community; the next day each person gives feedback on five others' work | Reading others' work is required and structured | Partner review plus "read two others", and a defence without help, which altMBA never had |
| **Buildspace Nights & Weekends** (closed 2024) | 6 weeks building your own idea alongside about 30,000 others | Week 1 the idea, week 2 version one, then iterate; weekly updates were the gate; Demo Day; a final 32 voted for $100k. It closed when the founder burned out, by his own account | Energy, building in public, a clear weekly drumbeat | The same weekly beat, without depending on one person or ranking anyone |
| **Write of Passage** | 5 weeks of writing and publishing, about $4,000 | Feedback on every draft, feedback pods, weekly "Feedback Gym" sessions | Drafts are read before they ship | Bonim has the draft and the partner. It needs the shelf where others read |
| **Gauntlet AI** (since 2025) | 10 weeks, free, paid for by employers, about 2% admitted | "The weekly work isn't preparation for evaluation. It is the evaluation." A weekly challenge you must pass to stay | Clarity: the shipped thing is the proof | Bonim says the same without the cut: Pause instead of elimination |
| **Kernel** | 8-week blocks of about 250 | *Juntos*: small candid talks around one shared piece | Circles around one text | The crew is a standing junto |
| **Hack Club "You Ship, We Ship"** | Teen-run: ship a project, get something sent back | Devlogs, tracked hours, review before reward | A tangible reward | The printed book is the reward, and it is not a prize |
| **Maven / Reforge** | Marketplaces of cohort courses | Zoom, Slack, optional certificates; Maven claims 75 to 90% completion (unverified) | Polish, scale | The market default; Bonim is not that |

### New schools and microschools

| Program | What it is | Signature moves | Better than Bonim | Bonim must beat it by |
|---|---|---|---|---|
| **Alpha School** | Private K–12, $40k to $75k a year; about 2 hours of software lessons, then workshops; adults are "guides" | TimeBack: 1 XP per verified minute, about 120 a day, 90% mastery to move on. Fortune (Nov 2026): 42% met the network's goal; Wired heard of children working late to hit targets | Instant feedback, clear daily target | Depth and people: a thing made and explained, not minutes |
| **Acton Academy** | 300+ learner-driven microschools | A Socratic discussion opens each day; guides ask, never lecture; a **public exhibition** every 4 to 6 weeks; a badge for leading a discussion; portfolios | The exhibition rhythm; members leading the discussion | A member leads a portion live and the page follows them, which no one else can do |
| **Astra Nova / Ad Astra / Synthesis** | Live on Zoom, 6 to 16 per group; no grades | *Conundrums*: open dilemmas with no right answer, argued in teams; their later AI tutor drew complaints of thin content (2026 reviews) | A discussion question that splits the room | Discussion questions that are real *machlokot* (disputes), not comprehension checks |

### Torah and Chassidus programs with their own way of running

| Program | What it is | Signature moves | Better than Bonim | Bonim must beat it by |
|---|---|---|---|---|
| **SVARA** | Online bet midrash and kollels | Two hours a week, half chevruta and half shiur; each shiur opens with *chazara*; 8 sessions; bring a chevruta or be matched. The Gemirna kollel: two 2-hour shiurim and 4+ hours of chevruta weekly | The rhythm. It is the best-run online chevruta found | Making the chevruta's work visible and kept, and giving each member something to publish |
| **Drisha, Nishmat, Har Etzion online, Israeli virtual batei midrash** | Zoom courses (Drisha: about $150 for 5 weeks), online kollels, a weekly daf with a Zoom shiur and suggested chavruta hours | Source sheet first, chavruta, then the guide; the summer kollel as a cohort | Decades of chavruta craft | The platform: every one of them is a Zoom link and a PDF |
| **Project Zug** (Hadar) | Courses of 4 to 10 sessions for pairs; matching windows four times a year | The pair sets its own weekly hour; short videos from the educator; no live educator; a dashboard and weekly emails | **The pair's fixed weekly time**; guided material made for two | Bonim has a live guide, a crew and something made each week |
| **Partners in Torah, TorahMates, Yafutzu, Zugot** | Matching to a study partner (phone, video) | Marketplace matching; free | Many partners | Bonim's pairs are chosen by the guide and change every two weeks, inside a cohort. Safer and warmer |
| **JLI and Sinai Scholars** (Chabad) | 6-session courses in 300+ cities with a printed textbook; an 8-week fellowship over dinner | One printed book per course; a local host | The printed book in hand on day 1 | Bonim's book is written by the member and printed at the end |
| **Batsheva Learning Center, Dach L'Nashim** | Online Chassidus for women: 1.5 hours a day, 4 days a week (Hemshech Ranat); or 9-week cycles on one topic | Steady daily seder; one topic per cycle | Daily rhythm in Chassidus | Pairs, making things, a record |
| **Daily-lesson programs** (Bnei Baruch's KabU; Chabad.org's daily Tanya) | A free daily live lesson read from the sources, then questions, in 30+ languages; or a daily Tanya portion with audio | A fixed daily rhythm at scale. App users ask for "mark as learned": losing your place hurts | Daily habit | Bonim is not built around one person, and it already keeps your place |

**UX footnote.** Duolingo's Friend Streak (22% more likely to finish the day's lesson, by Duolingo's account) shows that a thread shared with one person pulls people back: Bonim's pair, without a streak. Brilliant puts the question before the explanation: our discussion question can open a portion too.

---

## 3. Screen by screen, against the best

| Screen | The best of them | Bonim today | Gap, and what wins |
|---|---|---|---|
| **Today** | Alpha's daily target; Project Zug's weekly email; Duolingo's path | One yellow card with one step, the week's four steps, the crew goal, Pause. Clearer than any of them | It does not show the pair's next meeting. Add "the fixed time with Eden, Wednesday 21:00". The חיבור belongs on Today from week 1, not only in the last week |
| **Lesson page** | Torah programs: the source sheet; Minerva: pre-work you must do | Portions, guide notes and questions on each paragraph, place kept, readable on 3G. No competitor has paragraph-anchored questions that stay for the next cohort | Source blocks (phase 15, in progress). Put the discussion question at the top of the portion too ("read with this in mind") |
| **Pairs, and the discussion after a portion** | SVARA (chevruta → chazara); Project Zug (a guide for two); Minerva (every answer visible) | A static box with a question. Presence shows where the partner is reading | **The biggest gap.** The pair writes one shared line ("what we said / what is still open"); it goes to the pair room and the guide; the live session opens with it |
| **Live session** | Minerva Forum: timed plan, auto breakouts, polls, a recording timeline | The page follows the guide; hands; "Go to your tables"; replay from a paragraph. Not yet tried on real phones | Add a timed pair segment (a visible clock on every page, everyone back automatically) and a *chazara* moment where the guide shows two or three pairs' lines. Rehearse on four real phones before day 1 |
| **Hall and community** | Recurse's Virtual RC; Kernel's juntos | Channels for cohort, crew, pair and guide; tables with who is sitting there; the quiet table; office hours. Better than any Slack | Fine for 12. Add four chavruta rules (Recurse's social rules, in our words) to the pair room |
| **Build and shipping** | Gauntlet ("the work is the evaluation"); altMBA (five peers read); Buildspace (weekly public update) | A board from idea to shipped, written work in the card, the partner's approval, a 90-second defence, scores with reasons | For written courses, show cards by chapter title, not "BON-12". Add the week's shelf: every piece shipped this week, and read two |
| **Me, record, publication** | Polygence (showcase); Acton (portfolio) | Record page with links; "החיבור שלי" as a web page and an A5 book, also in the course library. **No one else gives this** | Start the חיבור in week 1 with its question; print the sources each chapter cites |
| **Finishing** | Acton exhibitions; Neuromatch final talks; MATS symposium; Buildspace Demo Day | The publication, then nothing | Phase 16: a closing session on the page of each חיבור, three minutes each; "finished" on the record |
| **Supporters** | Alpha and Acton (parents, children only) | The week page for a supporter, with a question to ask at home. Unique for adults | Keep it. Demo night with supporters stays post-MVP |
| **Guide's desk and making courses** | Minerva's lesson plans; nobody makes courses with AI in-house | Course studio: plan from a source, write each lesson with AI, check, publish; the system check; "gone quiet" | No end-of-cohort loop yet: what members asked and said per paragraph should flow back into the studio's "change with AI" |
| **Sources and texts** | The batei midrash: a sheet with the Hebrew, a reference, a link | Phase 15 in progress | Fetch once at publish, store, read offline; tap a reference for context; members cite the same way; the book prints the sources |

---

## 4. The 15 changes that matter most for cohort 1

Ranked by how much each helps 12 people finish. Tags: **15** (sources), **16** (the finish line), **Later**. Three of the top four are tagged Later because neither phase holds them. The owner should consider moving them ahead.

| # | What to build | Screen | Why, and from whom | Effort | Fits |
|---|---|---|---|---|---|
| 1 | **The pair's line.** The discussion box gets one shared field per pair: "מה אמרנו בזוג" (what we said), saved as a draft, sent once by either partner. It shows in the pair channel and on the guide's desk by portion, and it stays with the lesson for the pair | Lesson page, Hall (pair), Desk | Chavruta is the core, and today it leaves no trace. SVARA's *chazara*, Minerva's visible answers, Project Zug's pair guides | M | Later (move first) |
| 2 | **A live rhythm with a pair clock.** In the session plan the guide presses "לזוגות, 6 דקות": everyone's page shows a clock, pairs go to their pair table, and when the clock ends everyone is back on the page. Then the guide shows two or three pairs' lines ("מה עלה בזוגות") | Lesson page (live), guide controls | Minerva's timed plan and automatic breakouts; SVARA's half-and-half hour. "Go to your tables" exists. This makes it the spine of every session | M | Later (move first) |
| 3 | **Source blocks.** The Hebrew words, a reference, fetched at publish from the open library and stored; tap for the context and a link out; readable offline | Lesson page, Desk (studio) | Every beit midrash studies from the source; ours must be in the page, not in a PDF | M | 15 |
| 4 | **The fixed pair time.** When pairs are made, each pair picks a weekly time; Today shows "the fixed time with Eden" with one tap to the pair table; a notice 10 minutes before | Today, Hall | Project Zug's weekly hour; TorahMates and Partners in Torah all rest on it. Without it, studying alone means no pair at all | S | Later |
| 5 | **Cite sources in written pieces.** Typing a reference (תניא פרק א) makes it a source chip with the words beside the piece; "grounded in sources" in scoring sees the citations | Build (the card's writing), Explain | Every serious written piece in Torah quotes; Polygence's writing fellow checks exactly this | M | 15 |
| 6 | **The חיבור from week 1.** In lesson 1's ship block: a working title and the one question the חיבור asks. Each shipped card says "פרק 2 מתוך 5" (chapter 2 of 5). Today shows it in the last weeks | Me, Build, Today | MATS's research plan at month one; Acton's portfolio. The finish is built every week, not assembled at the end | S | 16 |
| 7 | **The week's shelf.** Everything the cohort shipped this week, in one list; each member reads two that are not their partner's and leaves one question. The question goes to the author's card | Build (a shelf view) or Hall | altMBA (five peers), Write of Passage (pods), Buildspace (public updates). Twelve people can read each other | S–M | 16 |
| 8 | **A closing session on the works.** The last live session runs on the members' חיבורים: the page follows each member's publication, three minutes each, recorded and replayable by member. Then "finished" on the record with a link to the חיבור | Live, Me, the record | Acton's exhibitions, Neuromatch's final talks, MATS's symposium, Buildspace's Demo Day | M | 16 |
| 9 | **The partner's three checks.** Instead of a bare "approve": does it quote a source; say its claim in one line; one question for the explanation. The guide sees the answers | Build (the card) | 42's scale (explicit and fair); altMBA's structured feedback | S | 15 |
| 10 | **One line per lesson from each member.** After "read" or at the ship block: "what was unclear" (one line) and "worth the time?" (three choices). The owner sees it per portion | Lesson page, Desk | The material improves every cohort (PRODUCT.md). Minerva and Maven ask after every session | S | 16 |
| 11 | **The guide's end-of-cohort page.** Who finished, the works, kept questions and members' lines per paragraph, and "fix this lesson", which opens the studio with all of it attached to the AI prompt | Desk | No competitor closes this loop. It is Bonim's own edge | M | 16 |
| 12 | **Four chavruta rules.** In our words, shown in the pair room and at joining, such as: read aloud in turns; ask before you correct; no "obviously"; argue with the text, not the person | Hall (pair), Join | Recurse's social rules make pairing safe for beginners | S | Later (copy only) |
| 13 | **Discussion questions that split the room.** The prompts ask for a real dispute (two readings, both defensible) in every portion's question | `courses/PROMPTS.md`, `prompts.ts` | Astra Nova's Conundrums; the *machloket* is how a beit midrash talks | S | 15 |
| 14 | **Finishers stay and go on.** At "finished": the next course or cohort, and an invitation to read for the next cohort (the Reviewer level). Finishers keep the Hall and the library | Me, Desk | Recurse alumni access, Kernel's lifelong network | S | 16 |
| 15 | **A member leads a portion.** From week 3 the guide can hand the page to a member: the room follows that member's paragraph while they read and ask | Live | Acton's discussions led by learners; the chevruta that presents in *chazara*. Only Bonim's page-following can do this | M | Later |

Also, without its own number: **rehearse live on four real phones** (iPhone Safari, Android Chrome, one on a weak connection) before day 1. It is already in `GATE_2.md` and it is the biggest single risk.

---

## 5. What not to copy, and why

- **XP per minute, streaks, daily targets** (Alpha, Duolingo). They punish a busy week and reward empty activity (`SCOPE.md`). Alpha's own reports of children working late to hit numbers show where it leads.
- **Talk-time tracking and engagement scores** (Minerva, 2019). Measuring who talks chills a chavruta, and with 12 people the guide can see it anyway.
- **Elimination and countdowns** (42's black hole, Gauntlet's weekly cut, Buildspace's gate). They contradict Pause, which is one of Bonim's promises.
- **Prizes, votes and "the final 32"** (Buildspace). They rank people; `SCOPE.md` says no awards.
- **A points market for peer checks, and houses with scores** (42). It needs hundreds of people, and it ranks groups; the crew goal already gives a shared aim.
- **An AI tutor or AI marking** (Alpha, Synthesis Tutor). "Not now", and the human check is the product. Synthesis's 2026 reviews show how fast an AI tutor's content runs thin.
- **Certificates and continuing-education credits** (Maven, JLI). Rule 10: the record and the book are the proof.
- **Video as the lesson** (Project Zug, the shiur archives, Maven). Rule 6: the lesson is text, readable on a weak line.
- **One big room** (The Odin Project's Discord, Maven's and altMBA's Slack). Noise; the Hall's scoped channels are better.
- **One star at the centre** (the daily-lesson model; the founder-driven brands). Buildspace closed when its founder burned out. Bonim's studio and desk exist so that a guide can run a cohort without being a star.
- **Selective, admissions-style language** ("2% make the cut", "scholars", "fellows"). Bonim is an open network: the word list in `DESIGN.md`.
- **Strangers matched by an algorithm** (the chavruta marketplaces). Pairs inside a cohort, made by the guide, are warmer and are the safe base for the under-18 rules later.
