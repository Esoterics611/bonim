# Progress

**Branch with the latest work:** `claude/phase-20-the-try` (2026-12-22), the only one in use (owner: one session, one branch). It holds all of `main`, phases 19 to 24, and the fix for lessons written in Hebrew only. All of them are on `main`.

**Newest (2026-12-22): six real courses are in the app, each one of the owner's books, whole and in English.** Together about 450,000 words. They replace the five samples in the demo.

| Course | From | Chapters | Words | The written work |
|---|---|---|---|---|
| Decentralized Investment Banking | `vanguard-academy` | 20 | 136,000 | the book's exercises; nine chapters had none and got one |
| The DeFi Derivatives Lawyer | `defi-derivatives-law` | 23 | 159,000 | the book's own review questions |
| Market Making | `meridian-markets` | 11 | 75,000 | written for the course |
| Statistical Arbitrage | `meridian-markets` | 10 | 44,000 | written for the course |
| Long-Horizon Options | `meridian-markets` | 13 | 21,000 | written for the course |
| Buy-Side Foundations | `sal-capital` | 10 | 18,000 | written for the course |

Another book: the `course-from-book` skill. Not done: nobody has read them in the app from end to end; facts that have aged are listed, not changed (`npm run book:check -- <course> --dates`); not on a real phone; publishing to staging waits for its key file. Playwright is left out for now (owner).

**The way in is built, but for its messages** (2026-12-22): courses as posters, groups with an evening, seats and a door, waiting lists, and the evenings in a calendar. `atlas/ONBOARDING.md` says what each step holds. Left from step 3: emails (they need a mail service), a line to the group on its own page, a picture in a chat.

**To the first real group, in order** (2026-12-23; anyone can sit, the owner's word):

1. **The key file** (owner): staging cannot reach its database, and every course page there fails. `/api/health` says `keyFile:missing`. Steps: `atlas/RUNBOOK.md`, "Is the server set up?", 6. Until then the front page says that the courses did not load.
2. **Rules and indexes** on staging (`atlas/DEPLOY.md`), and the owner's account: sign in once, then `owner:grant`.
3. **Google sign-in** (owner, `atlas/DEPLOY.md`, 2b).
4. **Publish the course** from the desk: קורסים → קורסים בקוד → פרסום מהקוד.
5. **Open the group**: the course, the first evening and the hour are the owner's to say.
6. **Walk it there** as a stranger, with a real account and a real phone, before a link is sent to anyone.

**Open phase:** none. **Phases 19 to 24 are built. Merged to `main` on 2026-12-22 at the owner's word: the demo runs it. Staging has it too, but cannot reach its database until the key file `firebase-admin.json` is in Render (`atlas/RUNBOOK.md`), and the new rules and indexes are not deployed there. The real evening with friends (`atlas/GATE_PATH.md`) is still ahead.** **The Path is the mission** (owner, 2026-12-22): the school's new experience, led by TUMO's personal path, with the best of the other schools inside it, and no AI in anything a student meets. The design is `atlas/PATH.md`, the pictures are in `design/path/`, and six focused sessions build it: `prompts/PATH-START.md` holds the instructions and a ready prompt for each, `prompts/19` to `prompts/24` the detail. Phase 18 is done: the report (`atlas/research/schools-report-2026-12-22.md`) and the design. Phases 13 to 17 are built.

**On `main`, but shown only with `npm run dev`, and not approved:** an experiment in the lesson page (`src/lib/app/lesson/play/`) and a sample statistics course. Known fault: the wheel lesson leaves an empty strip on a computer. It stays off the live site until the owner approves the screen. Phase 20 turns this experiment into the try's tools; the `import.meta.env.DEV` check in `play/index.ts` stays until then.

**HaDaf (`talmud/`) is a separate product.** The earlier design study (a Talmud-page form, rejected as Bonim's direction) moved there. Bonim does not change it, import from it or take its design from it.

**Start here:** `atlas/WORKFLOWS.md`: how to add a course, and every workflow from the owner's, a guide's and a member's side, with what works and what is missing.

| Phase | State | Notes |
|---|---|---|
| 0 Kickoff | done 2026-12-20 | Checked against current releases and docs. Five answers and the kickoff choices in `DECISIONS.md`; atlas, prompts, START_HERE and `doctor.sh` corrected |
| 1 Foundation | done 2026-12-20 | `npm run dev` runs the empty app with the demo cohort on the emulators. Commands, rules, both languages, the shell, parts, install and offline, CI. Details below |
| 2 Doors | built 2026-12-20 | Sign-in by GitHub or email link, invites, joining in four steps, apply page, guide desk, staging and demo on Render. Not yet tried by two people on two phones |
| 3 The page | built 2026-12-20 | Lessons from Markdown, the page on phone and computer, live questions, kept questions, guide notes, pictures, Learn, reading place, offline questions. First course: Chochmat HaTzeruf, lesson 1 in both languages |
| 4 Live session | built 2026-12-20 | Planned sessions at the desk in Jerusalem time, the room around the page, now and following, hands and the floor, sharing, chat, sound only, rejoining, attendance webhooks. Not yet tried on real phones on staging |
| 5 Recording | built 2026-12-21 | Recorded in the guide's browser with only the voices that may be recorded, kept through a crash; `npm run worker` makes it; the page plays it: tap a paragraph, picture or sound, jump list, caught up, keep for offline; the desk cuts, deletes, attaches. Not yet a real 30-minute session, nor on real phones |
| 6 The hall | built 2026-12-21 | Partners made at the desk (fewest repeats, same hours, paused in a three, blocks kept apart), talk in four kinds of channel, tables and pair rooms with lead and follow, truthful presence, Go to your tables, report and block, the under-18 room rules on the server. Not yet tried by people on real phones |
| Before Gate 1 | done 2026-12-21 | Workflows walked (`WORKFLOWS.md`). Hebrew only. Course structure, AI prompts, and Courses at the desk. Today shows what to do. Fixes below |
| **Gate 1: one real lesson with friends** | owner trying it | Checklist in `atlas/GATE_1.md`. Phases go on meanwhile (owner, 2026-12-21). What broke: |
| 7 The board | built 2026-12-21 | Five stages with their rules, cards by hand, from a lesson, from an issue; sprints planned and closed on one screen; GitHub's webhooks move cards (signed, twice and late are harmless); `npm run webhook:replay`; the crew template; the desk links or makes a crew's repository. Not yet with the real GitHub App |
| 8 Explain and score | built 2026-12-21 | The reader's form and useful or not; up to three questions with places suggested from the pull request; 90-second recorded answers, private to owner, reader and guides; pass and score, not yet, one more question; point lines with notices; levels; desk: waiting for me, raise a level, export scores. Not yet: demo day scoring |
| 9 Today and pause | built 2026-12-21 | One thing to do and one button, the week's four steps, the crew goal; Pause in one tap (backdated up to 14 days, cards handed over), the quiet list, "I am back" with a lighter week; deadlines moved by pauses; notices in the app and on the phone's screen; the desk's "gone quiet" and "what you missed". Also: every guide action from the screen, and the design review (`DESIGN_REVIEW.md`). Not yet on a real phone |
| 9b In your corner | built 2026-12-21 (for everyone) | A member invites up to three people, chooses what each gets, and sees exactly what they see; the week page with "ask this at home" and try it; end at once. **Under 18 (consent, parents, clearance, rooms) is post-MVP** (owner, 2026-12-21) |
| **Gate 2: cohort 1 opens** | | |
| 10 Print and record | built 2026-12-21 | The book of a course from the desk (cover, contents, notes and kept questions by their paragraph, ship box, writing lines, page numbers), a lesson as a two-sided handout, a named copy for each member; the record on Me and at `/r/<address>`, off until turned on, scores only if chosen, never points; a file to keep. Not yet held on paper by the owner |
| 19 The line | built 2026-12-22 | `/path`: my path worked out from real data, on the phone and the computer; Bend; pausing, first day, no connection; the three places on every page; a guide opens a member's path. Two sample courses in two fields, written with AI and not checked by the owner. Not on a real phone. Found, older, and **fixed 2026-12-22**: a lesson with only a Hebrew copy, which is every lesson made at the desk, got no live updates, no planned session, no video room, no questions and no guide's notes. The lookup is now `lessonDocPaths`/`lessonIn` (`page.ts`) and `anyLesson` (`server/lessons.ts`), Hebrew first. `main` still has the fault until the owner says to bring it over |
| 20 The try | built 2026-12-22 | One idea on one screen, something in the hands, closed by one sentence. Five tools an author fills in (`numbers`, `curve`, `order`, `guess`, `compare`), each with a real try in another subject; the desk previews and publishes them; works with no connection. The five sample courses are drafts the owner has not read. Not on a real phone |
| 21 The workshop | built 2026-12-22 | A workshop is opened at the desk with its seats and two evenings; members sit, hold a piece nobody else can read, make one thing, and pin notes; the evening has a running order, a draft on the table with a clock, and one picked to explain. Two sample workshops, in statistics (five pieces) and history (four). Not tried: sound, pictures and recording in a workshop evening; a real phone |
| 22 The proof | built 2026-12-22 | Explaining has its own dark screen; a voice can be left at a stop and taken down; What I made shows my works on the line, each with its page; sharing is one sheet; a folding strip prints. Not tried: a real microphone, a real phone. New index to deploy: `voices.stop` (`firestore.indexes.json`) |
| 23 The people | built and looked at 2026-12-22 | Who is here (`/here`, was the hall) with stops, hands, my line and listening to an evening; the desk shows every path and who waits, with the rest behind five buttons; the workbench has a form for field and workshops. Not tried: two people talking at a stop. New rules to deploy: `firestore.rules` (presence, hands) |
| 24 The open night, and the switch | built 2026-12-22, merged to `main` the same day; not in production | Guests walk along works, write and ask; the front page is a walk; one look everywhere, the old font and pictures put away. To deploy with it: `firestore.rules`, and the indexes `voices.stop` and `nights.link` |
| 12 Written work and the חיבור | built 2026-12-21 | A card ships as a piece written here, no GitHub: read, approved, defended, scored. Each member gathers their shipped cards into their own חיבור: published on the web, printed as an A5 book, downloaded; shown in the course's library. Every course ends with the publishing lesson |
| Design pass | done 2026-12-21 | A warm ground with white cards and soft shadows, no black outlines; Today's and the front page's yellow hero cards; Learn rows as whole links; the lesson as a white page with quiet note and question pills; Build as a board of lanes with a stage strip on the phone; the Hall, Me and the desk as cards; chat as bubbles with a pinned box; a frosted bottom bar; sheets with a handle; toasts at most three; cross-fades between places. `DESIGN.md` "The look". Checked on 390 and 1440 screenshots, not on a real phone |
| 17 The finish line | built 2026-12-22 | At the end of each lesson a member says what was unclear and whether it was worth the time; Desk → סיכום המחזור lists who finished (published their חיבור), the works, and per lesson what members said, with "לשפר את השיעור" into the workbench. Finished on Me and on the public record means the חיבור is published, with its link and "להצטרף למחזור הבא". A separate choice puts a חיבור on the public shelf (`/library`, linked from the front page). Lesson 1's ship starts the חיבור (prompt, STRUCTURE, PROMPTS). Not built: the closing session on the works, the week's shelf |
| 16 The pair | built 2026-12-22 | Under each discussion question, "מה אמרנו בזוג": one shared line per pair, changed by either, seen live by the partner and by the guide ("מה עלה בזוגות", with names). In a live session the guide sends pairs for 3 to 15 minutes ("לזוגות"): each member sees the clock and one tap to the pair's table; when it ends everyone is back. The pair sets a weekly time in the Hall; Today shows it on the day with one tap to the table. The four chavruta rules in the Hall. From `atlas/COMPETITIVE.md` (changes 1, 2, 4, 12). Not seen on the laptop: the guide's controls inside the room (voice server) |
| 15 Sources | built 2026-12-22 | A lesson quotes a text in a source block: the reference, the words in the reading font, a link to the whole page in Sefaria; members ask and note on it. An empty source is filled from the open library at the desk and stored with the lesson. Members add a source to a written piece ("הוספת מקור"); the piece, the guide's "מבוסס על מקורות" and the חיבור show what it quotes; print keeps it. Walked against a stand-in library: this container cannot reach Sefaria. Owner must: check one real reference at the desk on staging |
| 14 Course studio | built 2026-12-22 | Desk → Courses: plan a course from pasted text or a PDF with AI; on a course, write a lesson from its pages and change it with one line; each answer lands checked, with the member's view; publish as before. Claude runs on the server with `ANTHROPIC_API_KEY` (RUNBOOK). Walked on the laptop against a stand-in API, not the real one. Owner must: add the key in Render, then plan one real course |
| 13 Ready for real people | built 2026-12-22 | Desk → מערכת says whether the server is set up (database read, key file, sign-in, files, push, video, GitHub, file links) with what to do; `/api/health` for an uptime monitor. Night-mode fixes, the corner, invite and Courses screens restyled, empty screens with their next button, iPhone safe area and older-Safari fallbacks, the desk no longer scrolls sideways on a phone. Lesson on slow 3G: first paint 2.5 s, text before fonts. Owner (owner, 2026-12-22): enough testing; functionality next |
| 11 Launch | screens built 2026-12-21 | The public page with a real lesson's opening, privacy and terms drafts, a second cohort from the desk (kept questions carry over), a copy of my data, error lines without personal data, `RUNBOOK.md`. Owner's: name and domain, load test, video decision, alerts, lawyer, screen-reader session, outside security review |

## Phase 1: what works

- `npm install && npm run dev` on a clean machine with Node 24.12+ and Java 25+, and no cloud account. The Firebase emulators (Auth, Firestore, Storage) start with the app, and the demo cohort loads: Ronnie, who guides and owns it, and 12 members in crews Aleph, Bet and Gimel, with the course Build with AI and its sample lesson listed.
- The black **Demo** bar (laptop stage only) signs in as any of them through the Auth emulator, with a real session cookie.
- Commands: `applyCommand(state, actor, command, now, newId)` in `src/lib/domain`, proved with `createCohort` and `setLocale`. `POST /api/command` checks the session, runs the command in a Firestore transaction, writes only what changed, and does a request id once. The Me page changes language through the same runner.
- Rules: Firestore and Storage closed, except a person reading their own user document. Tests for both sides.
- English and Hebrew: the person's setting, then the browser's. `lang` and `dir` are in the first byte. Deleting one Hebrew string fails `npm test` and `npm run check`. The word list is checked in both dictionaries.
- The shell matches `design/`: the yellow rail on a computer, the bottom bar on a phone, five places with their empty-state words, the night version, fonts served by the app. Every colour pair is tested at 4.5:1, day and night.
- Parts on `/dev/parts` (laptop only): button, input, avatar, chip, sheet, toast, and the four states.
- Install to the home screen (manifest per language, icons from `brand.ts`). The service worker keeps the app and pages already opened; a page never opened says so offline, in both languages.
- Script budget: a phone's first load of Today sends **42.8 KB** of script, compressed (budget 150 KB). At slow 3G the text paints at about 1.4 s, before the scripts finish at about 4.7 s.
- CI on GitHub Actions: check, unit tests (64), emulator tests (24: rules, sessions, the command runner), and Playwright at 390 and 1440 px in English and Hebrew (94).
- The `rules-auditor` agent found no open read or write. Its other findings are fixed: owner powers now end when the claim is removed, a dead session clears kept pages, request ids live under each person, the demo redirect takes only plain paths, and the test server listens on this machine only. New tests cover each, and that production has no demo sign-in.

## Phase 1: what does not work yet, by design

- Real sign-in (phase 2). On staging and production nobody can sign in until then.
- A visitor cannot choose a language. Only a signed-in member can.
- The demo cohort's lesson is listed but has no page: the lesson parser is phase 3.
- The TTL policy on `expireAt` for the `ids` collection group must be turned on when Firestore is created (phase 2).
- Phase 2's real sign-in and sign-out must answer with `Clear-Site-Data`, as the demo bar does.

## Phase 2: what works

- **Sign-in** without passwords, through Firebase Auth: GitHub, or a link by email that works on another device (it asks which address). The server turns a sign-in from the last 5 minutes into the `__session` cookie; the browser keeps no sign-in of its own. On Render, `/__/auth/*` is passed on to Firebase so redirect sign-in works in Safari.
- **Invites** from the guide desk: member or (owner only) guide, one person or many, an optional email, 1 to 60 days. Only the hash of the code is stored; the link is shown once. The desk shows who used each link, and revokes.
- **Joining** in four steps: sign in; name and language (a plain link, nothing stored); the network rules, "18 or over?" and voice recording; connect GitHub, or later from Me. An unknown, revoked, expired, used or other-email link says so kindly before anyone signs in. Answering no to 18 deletes the account made at sign-in and shows a kind page: nothing is kept.
- **Apply** at `/apply`: what the network is, and name, contact, a link or up to 200 words. Three a day per visitor. The same thank-you whatever is sent. The guide accepts (a one-person link, 14 days) or declines at the desk.
- **Guide desk** at `/desk` (Me links to it for guides): make a cohort (owner), people, crews, paid by hand, remove. Removing ends every session of that person at once, on every device.
- `npm run owner:grant -- <email>` makes the first owner, once. `npm run course:publish -- <id>` publishes a course listing (phase 3 adds pages).
- Tests: domain (`doors.test.ts`), rules (another cohort, own role, listing users, invites and applications closed), and Playwright: join by email link, other device, one-person link used once, under 18 leaves no trace, revoked and expired links, removal signs out. Four projects: phone and computer, English and Hebrew.
- The demo site (`bonim-demo`): the laptop stage with the emulators, in a container on Render.
- The `rules-auditor` found five things to fix (a link token could start a session, unverified email on invites, removal by the command route kept sessions, a removed person stayed on their crew, `owner:grant` trusted an unverified address). All fixed, with tests where a test can show it.

## Phase 2: what does not work yet

- Not tried on real phones, by two people, on staging. That is the owner's test below.
- GitHub sign-in has no automated test: the emulator cannot stand in for GitHub. Try it by hand on an iPhone first.
- The network rules in `src/lib/config/network-rules.ts` are a draft by Claude. The owner writes them.
- The app sends no email of its own: the guide copies the link.
- Firestore rules are not deployed to staging. The database's own rules lock everything, which is stricter, and the app reads through the server. Deploy them when a browser first reads Firestore (phase 6).

## Phase 3: what works

- **Lessons from files.** `npm run course:check` reads every lesson (or `-- <course>`) and refuses a missing or repeated id, a missing picture, no `ship` or `explain`, unknown tags, scripts, odd links and 400 to 900 words of main text, with the file and line. It checks both languages have the same ids, and that `course.yaml` agrees. Drawings with scripts or links are refused.
- **Publishing.** `npm run course:publish -- <course>` writes the listing and every lesson page per language. An edited lesson gets a new version; block ids stay, so questions stay on their paragraphs. Removed blocks and the questions left without a home are listed and kept.
- **The first course.** `courses/chochmat-hatzeruf`: all five lessons written in English and Hebrew from sefer-forge (`tz-00` to `tz-05`, `he/t02`): the 231 gates, the building of words, a part and two joined, the round reckoning, one word many numbers. Each has a figure, a program whose printed output was checked by running it, guide notes, a step for the shared screen and a ship; the last ship is the crew's page.
- **The page** at `/learn/<course>/<lesson>`, rendered by the server: readable at slow 3G in about 0.75 s, before fonts and pictures. On a computer (1180 px and up): guide's notes on the starting side, text in the middle, questions on the far side, each group level with its paragraph in one measured pass, never overlapping; the first paragraph's notes run across the top. On a phone: yellow and blue tabs under a paragraph open its notes or questions in place.
- **Questions.** Ask about a paragraph, answer, mark answered. They reach everyone on the page without reloading. Guides keep one for print and for later cohorts; the asker chooses whether their name goes with it. A kept question from an earlier cohort shows that cohort's name. Three show folded (the newest), the rest open on request, so twenty stay calm.
- **Guide's notes on the page.** Add, change, remove; they belong to the cohort. "Copy for the lesson file" gives the Markdown to paste into the lesson.
- **Pictures in questions.** Shrunk to 1600 px and redrawn as JPEG on the phone (location data gone), metadata stripped again on the server, shown at once while uploading. Served only to the cohort.
- **Learn** lists each cohort's courses by week: open, read, opens on a date, or not written yet. A lesson opens on the first day of its week, or when a guide opens it. Before that a member sees the date and nothing of the text.
- **Reading place** is saved and restored, on any device. Lessons opened before read offline. Questions and answers written offline wait and go when the connection is back.
- **Keyboard and screen readers:** each paragraph has a link to its notes and a link back.
- **Tests:** domain (`lesson.test.ts`, `page.test.ts`, 150 unit in all), emulator (`lessons.emulator.test.ts`, rules for lessons, questions, notes, kept, reading and pictures; 35 in all), Playwright (`page.spec.ts`, 132 screens in all at 390 and 1440, English and Hebrew).
- The `rules-auditor` found: inline code in a lesson was not escaped (a lesson could run script); a closed lesson's explain and home questions reached members; a removed member's live feed went on. All fixed with tests. Also fixed: answers capped at 100, a picture must state its length, no name in print under 18.

## Phase 3: what does not work yet

- Chochmat HaTzeruf is written in full, five lessons in English and Hebrew (2026-12-20), all still `status: draft` until the owner reads them. The other courses have only lesson 1 of Build with AI.
- Question pictures need Storage, so Blaze, on staging. The demo site has no Storage emulator: asking works there, pictures do not.
- A lesson's pictures are served to anyone in a cohort taking the course, even before that lesson opens.
- Guide powers do not yet check a clearance, and kept questions keep answers without asking their writers. Both must be settled before an under-18 cohort (phase 9b).
- Not tried on a real phone, in Safari or Firefox. Picture upload was not tested by Playwright.

## Phase 4: what works

- **Proved first:** three browsers in one LiveKit room on the laptop (`livekit-server` 1.14.1 `--dev`), each with the other two's sound and picture in 0.3 s.
- **Planning** at the Guide desk, under Live sessions: lesson, date and time in Jerusalem, minutes. Stored as the Jerusalem wall time and the instant; shown in the reader's own clock. Correct on both sides of the clock change (tested on 26 March 2027); a time the clock skips is refused. A planned session can be cancelled.
- **Room tokens** from `/api/live/token`, checked every time: an active member of the cohort, from 15 minutes before the start until the end (guides any time before the end). 10 minutes long. Members may publish camera and microphone only; guides also a screen, and run the room. Laptop: `livekit-server --dev`; staging and production: LiveKit Cloud, by settings only (`LIVEKIT_URL`, and the secrets `LIVEKIT_API_KEY`, `LIVEKIT_API_SECRET`).
- **The room around the page** (`design/before/Main.png`, `LivePhone.png`): on a computer a column on the far side with Live and the clock, the guide's picture, who is here, who is speaking, the floor, the guide's queue, chat and the controls. On a phone the guide's picture on top with Sound only, faces under it, the page in the middle, Mic, Camera, Hand up, Chat, Leave at the bottom. Before the room, a line with the time and Come in.
- **Now:** the guide clicks a paragraph; it turns yellow with "Now, 18:35" on every page, and pages glide there. Marks are kept in seconds from Go live. Following turns off and on from the header.
- **Hands and the floor:** a raised hand joins the guide's queue once; giving the floor takes it out. Questions written on the page since Go live and not yet answered are in the queue too, linked to their paragraph.
- **Screen share:** the guide shares one window (the browser is asked for a window and never this tab; a whole screen is stopped at once with a word why). It shows in place of the camera; while the guide shares, the guide's view hides members' pictures. The guide can allow a member with a hand up to share, and take it back; LiveKit enforces it.
- **Sound only** stops receiving every picture and is remembered. A weak connection offers it. A camera that fails or is refused never takes the sound with it.
- **Losing the connection:** LiveKit resumes by itself; if the room is lost, the page asks for a new token and rejoins, waiting longer each time. The page, chat and hands keep working the whole time.
- **Chat** in the session, with links and pictures (the same shrinking and stripping as question pictures), kept under `channels/live_<id>`.
- **Attendance** from LiveKit's signed webhooks (`/api/live/webhook`): time between joining and leaving, added up across rejoins.
- **Before joining:** choose microphone and camera, see yourself, play a test sound. If the browser was told no, help for iPhone, Android or a computer, and they can still come in to listen.
- **End session** closes the room for everyone. Removing a member at the desk also removes them from every open room, with their tokens revoked.
- **Tests:** domain (`live.test.ts`, 19), and Playwright (`live.spec.ts`): a guide and two members with fake devices, one not following, at 390 and 1440 px in English and Hebrew; and the door: another cohort's room is refused, a member's token has no screen share and lasts 10 minutes. In all: 171 unit, 35 emulator, 137 screens.

- The `rules-auditor` found five things, all fixed with tests: a repeated request id ran the new command's LiveKit effects (also at the desk: effects now run only for a command that ran); a webhook was accepted with an empty secret when LiveKit was not set up; a token from before the end, a removal or a withdrawn share could rejoin (each joining is now held to the rules as they are, out and tokens cancelled, or only today's sources); cancelling left the room open; a session moved to a closed lesson still gave tokens and chat. In all now: 178 unit, 35 emulator, 137 screens.

## Phase 4: what does not work yet

- **Not tried on real phones or on staging.** That is the owner's test below. LiveKit Cloud is not set up.
- The guide cannot mute a member or remove one from inside the room. Removal is at the desk.
- An owner who is not a member of the cohort is let out of its room by the join check; owners are always members of cohorts they made.
- Not checked on a real server: whether LiveKit stops a screen share already running when sharing is taken back.
- Attendance webhooks are not tested end to end: `livekit-server --dev` sends none unless configured. The adding-up is tested.
- Not tested automatically: rejoining after a lost connection, the weak-connection offer, sound only with video blocked, a member's screen share, chat pictures, the test sound, the help after a refusal. Who is speaking depends on real voices.
- The badge said "Live" until recording came in phase 5. It says "Live, recording" only while the guide's browser records.
- "Go to your tables" is not built (study rooms are not now).

## Phase 5: what works

- **Recording in the guide's browser** (Chrome or Edge on a computer; elsewhere the button says why not). Go live starts it; Stop recording and Record are in the queue. While it records, everyone's badge says "Live, recording", and the guide sees "Wear headphones".
- **Whose voice is in it:** the guide's, and each member's who left "My voice may be recorded" on (in the check before coming in, and in the room). A member who says no can still speak; they are left out of the mix, and the hint says exactly that. Proved with three fake microphones, each a different tone: the member who said no is 35 dB under the others, at the noise floor.
- **Kept on the device first:** every 10 seconds a part goes to the device's storage, then to the server in the background. When the picture changes (camera, a shared window, none), a new segment starts. After a crash, the page offers "Send the rest" and the recording carries on. The screen stays on. Leaving with parts not sent asks first.
- **`npm run worker`** (needs ffmpeg) makes every waiting recording: measures each segment, plays them on one clock from Go live, 720 and 480 pictures (never enlarged) and one sound file for the whole session. Running it twice does nothing new; a second worker never takes one that is being made. A failure shows at the desk in words, with Retry, or "Make it from what arrived" when parts never came.
- **The replay on the page** (`design/before/PagePhone.png`, `PageHe.png`): the black bar under the title. Tap a paragraph to hear what was said about it, from where the guide made it "now"; the paragraph turns pale yellow and the page follows. Sound only or the picture, 1 to 2 times speed, the place remembered on the device, lock-screen controls, a jump list of paragraphs, questions asked out loud and shared screens.
- **Private files:** a link from the server for one person, 20 minutes long, renewed while playing. It opens only with that person's sign-in, only for an active member of the cohort, only for the files of the current version. A copied link gives another member or a stranger nothing.
- **Caught up:** heard to the end, and one question or answer written, within 7 days of the session.
- **Keep for offline:** one tap keeps the lesson's sound and page on the device; it plays with no connection.
- **The desk, under Recordings:** delete (the files go at once), cut a stretch out (the old files stop at once, new ones are made), attach a file from any recorder, and line it up with the start.
- **Cloud Run job:** `worker/Dockerfile` and `worker/cloudbuild.yaml`, and the steps in `DEPLOY.md`. Not deployed: it needs Blaze.
- **Fixed on the way:** the lesson page hid the layout's `me`, so the voice box always started unticked and your own name was missing in the question form; the server refused uploads over 512 KB (`BODY_SIZE_LIMIT`), which would also have refused question pictures; a page kept for offline by script was not found offline; ending a session right after a segment began lost that segment.
- **Tests:** domain (`recording.test.ts`, 35), server links and ranges (6), the worker against the emulators with real ffmpeg (5), and Playwright (`live.spec.ts`): the recorder with three people, a crash and a camera change, the mix measured; a member replaying five paragraphs, following, jump list, speed, picture, offline, caught up; the desk cutting, attaching, lining up and deleting. At 390 and 1440 px, English and Hebrew. In all: 221 unit, 40 emulator, 149 screens.

- The `rules-auditor` looked at the new ways in (part uploads, file links, the file route, the voices in the event stream, the commands, the worker). The session restarted before it wrote its report; from its notes, five things, four fixed with tests: a worker still making a recording that the guide deleted (or deleted and attached again) could bring the deleted one back, and its files stayed in Storage (a worker now renews only its own claim on its own version, stops when overtaken and removes what it made; versions never repeat after a delete); a second guide in the room could record the same session and write over the parts (one guide's browser records a session; others are refused); a member under 18 could put their own voice in the mix without a parent's yes (never, until phase 9b asks the parent). The fifth: "heard to the end" is the member's browser's word (see `DECISIONS.md`). In all now: 225 unit, 41 emulator, 149 screens.

## Phase 5: what does not work yet

- **Not run:** a real 30-minute session with two screen shares and a crash. The automatic test records about a minute, with a crash and a camera change. Screen share is not recorded by the automatic test (a fake screen cannot be chosen).
- **Not tried on real phones:** the lock-screen controls, iPhone sound starting from a tap, keep for offline on a phone's storage.
- Only Chromium is tested. The recorder is offered only in Chrome and Edge on a computer.
- Speakers instead of headphones: members' voices then reach the guide's microphone, whatever they chose. The guide is told; nothing can stop it.
- Paused days are not counted out of the 7 days for caught up (pause is phase 9).
- "Heard to the end" is what the member's browser says. Nothing on the server checks that the sound was played.
- Only the guide who started recording a session can record it. If that guide's computer dies for good, the rest of the session is not recorded; attach a recording from another device at the desk.
- The auditor's written report was lost to a restart. Run the `rules-auditor` once more on phase 5 at the start of the next session.
- The worker on Cloud Run is not deployed (Blaze). Until then the owner runs `npm run worker` on the laptop, against staging.
- A 30-minute session with the camera makes about 600 MB of parts on the way up (2.5 Mbit/s); on a slow connection the parts arrive after the session. Not measured.

## Phase 6: what works

- **Partners** (desk, Partners): "Make pairs for …" proposes the next two-week round with the pure function in `src/lib/domain/hall.ts`: fewest repeats, then the same meeting hours (Me, When you can meet), a paused member goes in a three, people who blocked each other are never paired. Swap any two people, then Announce. Members see "Eden is your partner until …" in the hall. Test: 13 people over six rounds, no pair repeats.
- **Sit down with**: a voice room for the pair. Anyone at a table can **Lead**; the others' pages follow to the same lesson and paragraph, and **Stop following** is one tap. The room bar stays while you move between pages.
- **Tables**: your crew's (guides see every crew's), the quiet table (no microphones), open tables anyone starts ("Empty table"), and a guide's office hours (opened from the hall for one or two hours). Each card shows who is sitting there before you go in. An open table is gone when nobody is at it. Hall rooms are never recorded.
- **Talk**: one channel for the cohort, one per crew, one per pair, one for each member with all the guides. Text, pictures (location data removed by the server), files (PDF, text, code, data, zip, up to 10 MB, always downloaded, never opened on our address), code blocks between ``` lines, replies, edits for 15 minutes, drafts kept on the device, unread counts. A link to a paragraph or a question opens it here. A guide can hide a message; the words are kept for the guides and the hiding is recorded.
- **Rules for talk** (`firestore.rules`, tested in the emulator): only the right people read each channel; a message must be by its author, at the server's time, 1 to 4000 characters, and written in one batch with the pace document, so one message every 3 seconds. Edits only by the author, only the words, only for 15 minutes; nobody deletes.
- **Presence**: a beat every 30 seconds; closing the page says "gone" at once through the server; a minute without a beat is gone. Shows which lesson and paragraph a partner is on.
- **Go to your tables**: the guide's button in a live session sends members to their crew's table; **Call everyone back** brings them out of it.
- **Report and block**, for everyone: report a message, a question, a room or a person. The report keeps the words as they were. It reaches the guides and the owner at the desk, never the one it is about; the reporter reads the answer on Me. Block hides someone's messages and keeps you out of the same pair; undo it on Me.
- **Under 18** (no such cohort is open): the server refuses a room token that would leave an adult alone with one member, and outside the hall hours (16:00 to 21:30 by default). When someone leaves and the room is no longer safe, everyone is told at once and the room closes two minutes later unless someone comes in. The guides' channel is shared by every guide; there is no channel between two people.
- **Rules audit** (2026-12-21): Firestore rules held. Seven holes in the server were closed, each with a test where it is pure: someone removed from a cohort is put out of its hall rooms too; arriving in a room is checked again by the webhook, not only at the door; a report about office hours is about the guide who holds them, so it never reaches them; partners are members only and never two people where one blocked the other (a swap is checked the same way); a hidden message's record is kept per channel and cannot be written over; you can block only someone you share a cohort with; a hidden message's files are no longer served to members.
- **Tests:** domain 32 for the hall (264 unit in all), rules 47 for phase 6 (59 emulator in all), and five short screen tests on one phone: two people at a table following each other both ways, talk with a reply, an edit, code and a paragraph link, a member kept out of another crew's channel and table, report and hide and block with the answer coming back, and a guide refused a room with one member in an under-18 cohort.

## Phase 6: what does not work yet

- **Not tried by people on real phones**, nor on staging. Voices at tables were heard only by fake microphones.
- **Go to your tables** was not checked by an automatic test (the long live-session test was unsteady); try it by hand (below).
- The two-minute close of an unsafe under-18 room was checked by hand-run tests, not the regular suite.
- The desk's partner screen (make, swap, announce) is tested in the domain, not by a screen test.
- Links to a card: there are no card pages before phase 7. A link to our own address opens here; cards will too.
- The hall hours end while people sit in an under-18 room: nobody is sent out until someone comes or goes.
- Unread counts are kept on each device, not across devices.
- **The demo site cannot hold the hall:** its browser would need to reach the Firestore emulator inside the container, and the container has no LiveKit or Storage. Try the hall on the laptop (`TRY_IT_LOCALLY.md`) or on staging.
- **Before `UNDER_18_OPEN` is turned on** (from the audit; not needed for adult cohorts): a guide's clearance is not checked by the rules or the room check yet; the hall hours apply to rooms, not to talk; the two-minute close lives in the server's memory, so a restart loses it; an owner who is demoted keeps the owner claim until their sign-in is revoked.

## Design pass: what changed (2026-12-21)

- Tokens in `layout.css`: 16 px interface, a type and space scale, warm ground, white surfaces, three shadows, round corners, motion times. Fields share one look (Tailwind's reset no longer squares them).
- Shared parts: Button (soft outlined, pressed feel; the outlined class is `edge`, see below), Chip (tonal), Input, PlaceHeader (yellow card), State (card), Sheet (handle, round close, rises), Toasts (three at most, a mark), Avatar (no outline), the demo bar (light), the bottom bar (frosted, yellow pill) and the rail (white pill).
- Screens: Today, Learn, the lesson page (phone, 760 and 1180+), Build (lanes, stage strip, cards), the Hall, chat (bubbles, pinned box, icon buttons), Me and the record band, the desk (cards, frosted section bar), the front page, the live banner.
- Bugs found on the way: a hidden chat message's "hidden" line never showed (the class `hidden` is Tailwind's `display:none`); the outlined button carried Tailwind's `outline` (a stray 1 px outline), and so did the course outline box at the desk. Build no longer stacks four points toasts over the board: many points at once are one toast.
- Not done: a real phone; night mode checked only by reading the tokens; the corner pages, `/me/work`, `/w/` and the desk's Courses inherit the tokens but were not restyled one by one.

## Phase 12: what works (2026-12-21)

The owner: "The cards and the product are for members to turn their lessons and what they learned into a printed or digital knowledge product they own and publish. That is the final phase of the course." See `VISION_CHECK.md`.

- **Written work** in the card (Build → the card → לכתוב את העבודה כאן): a draft only its writer sees, "להגיש לקריאה" moves it to Show. The reader reads it in the card and approves ("קראתי את העבודה: אישור"); the guide asks about passages and scores, with "מחזיק" and "מבוסס על מקורות" in place of "works" and "tested". It reaches the record like code does. Markdown is drawn by the lessons' renderer, which drops raw HTML and odd links.
- **My חיבור** (Me → לפתוח את החיבור, or `/me/work`): my shipped cards as chapters, in my order, with a title and an opening. "לפרסם" opens `/w/<random link>` to anyone with it; "להוריד מהאוויר" makes it 404. The same page prints as an A5 book (cover, chapters list, a chapter to a page, page numbers) and downloads as one HTML file.
- **The library**: a published חיבור can also show in its course's library on Learn, for this and later cohorts. Learn ends each course with "בסוף: החיבור שלכם".
- **Today** in the course's last week (or once the cohort is finished): "לחיבור שלי", when nothing more pressing waits.
- **Desk → חיבורים**: each member's, published or a draft.
- **Courses**: every ship is a chapter; the last lesson is the publishing lesson (`courses/STRUCTURE.md`, `courses/PROMPTS.md`, the planning prompt).

## Phase 12: what does not work yet

- Today's publish step was not walked: the demo cohort is in its first weeks.
- A guide cannot keep a member's piece for later cohorts the way questions are kept; the member's own "show in the library" does that now.
- The existing courses' last lessons are not yet publishing lessons: the owner rewrites them with the prompts.
- The book is A5 from the browser; no printer's file, no ISBN.

## Phase 11: what works (2026-12-21)

- **The public page** at `/`: one line on what this is, the week in four steps, the opening of a real lesson (the first published Hebrew lesson, words only), what one gets, and "להגיש בקשה". Signed in, `/` goes to Today.
- **Privacy notice and terms** at `/privacy` and `/terms`, marked as drafts for a lawyer; linked from the public page and the application.
- **A second cohort** from Desk → מחזור חדש in one form; the desk switches between cohorts on top. Kept questions of earlier cohorts appear on the new cohort's pages and in its book.
- **A copy of my data**: Me → עותק של המידע שלי, one JSON file.
- **Errors**: one log line per error, from the server and from browsers (`/api/errors`), with the release, the screen's pattern, the kind of error and code frames. Never the error's message, a name or lesson text.
- `atlas/RUNBOOK.md`: a live session will not start, a recording is missing, a member is locked out, a wrong deploy, restore, a worrying report, someone asks to delete their data.

## Phase 11: what is the owner's, or post-MVP

- The final name in `brand.ts` and the domain (open decision 2).
- Load: 60 people across three live sessions with simulated participants (post-MVP: needs LiveKit load tooling and money).
- Video: stay on LiveKit Cloud or move, with cohort 1's real numbers.
- Alerts: Render → the service → Notifications for failed deploys and crashes; a log alert on `"error":true`. Spending alerts in Google Cloud Billing and LiveKit Cloud.
- Limits on upload size, room count and messages exist where phases 3 to 5 set them; no new ones were added.
- A lawyer finishes the privacy notice and terms; a fixed time to keep recordings (open decision 7).
- Deleting a person's data from a button (post-MVP; `RUNBOOK.md` has the steps by hand).
- An accessibility run and a person with a screen reader; a security review by a session that did not write the code.
- Run each page of `RUNBOOK.md` once on staging.

## Phase 10: what works (2026-12-21)

- **Print, from the desk** (Desk → להדפיס): for each course, "הספר" (the book), "ספר עם שם לכל אחד", and for each published lesson "דף" and "דף עם שמות". The page has one button, להדפיס; the browser prints or saves the PDF.
- The book: A4, Hebrew from the right, a wider margin on the binding side; a cover, the contents (lessons by week), then each lesson on its own pages: guide notes on one side, kept questions on the other, each by its paragraph; the ship box in yellow and writing lines under each "explain" question; course, lesson and page number on top.
- Only kept questions, from every cohort; the asker's name only if they agreed. A long answer wraps in its column.
- A handout: one lesson, text only, two columns, on two sides of one sheet (lesson 1 of each demo course fits).
- Named copies: "העותק של …" at the foot of every page and on the cover, and the page says honestly that a name discourages passing it on and does not prevent it.
- **The record** (Me): the yellow band (things shipped, reviews given, average score), what shipped, and where my points came from, as in `design/before/Record.png`.
- Share it: an address (latin letters, digits, hyphens), scores on or off, open or closed. `/r/<address>` shows the name, the courses and dates, each thing shipped with its link, what it is for and who read it (first name). Never points. Closed or never made: 404, the same for each, at once.
- Download: one HTML file of the record that opens without a network.

## Phase 10: what does not work yet

- **The owner has not held a printed lesson** (the phase's "done when"). Print lesson 1 from the desk and write on it.
- The booklet for folding (A5 pages imposed on A4): not built. Print two pages per sheet from the browser in the meantime.
- Page numbers restart in no browser, so a named copy has none; the lesson's name on top says where one is. The contents lists lessons by week, not page numbers.
- English books: the print is Hebrew; an English lesson inside it prints left to right.
- Under 18 (a record only with `public_record`, first name only): post-MVP with the rest of phase 9b part B.
- Printing from Safari or Firefox was not tried: the page tops and feet (`@page` boxes) need Chrome or Edge 131 or later. In others the book prints without them.

## Phase 9b: what works (2026-12-21)

Workflows C-M1 to C-M7 in `WORKFLOWS.md`, walked on a 390 px phone: Noam invited, a brand-new person accepted as Michal, tried BON-1 and wrote one line, Noam read it, previewed, turned scores off, and ended it.

- **לצידך** (Me → לצידך, `design/before/Corner.png`): who is in my corner since when, a switch per item (my week, try my work, scores, coming sessions; each starts off), "see exactly what X sees", end at once, "ask this at home" for this week (from the lesson's home line, changeable), and what supporters wrote. Up to three; adults only for now.
- **The supporter**: a link the member sends; they sign in with their own email, give a name, accept. They have no user document and no cohort, so every member place shows them nothing; their pages (`/corner`) have no places bar. The week page (`design/before/ParentWeek.png`): what shipped this week in plain words, the scores if on, "try it" and one line back, "ask this at home", coming sessions, and "Noam sees exactly this page".
- **One page**: the member's preview opens the same route and draws the same component (`src/lib/app/corner/WeekPage.svelte`) from the same function (`weekView`). Never other members' names or work, messages, recordings, or what the member wrote on a lesson. While the member is away, the supporter sees the quiet page.
- Commands in `src/lib/domain/corner.ts` (invite, accept, shares, end, home question, try it); notices to the member when someone joins or writes. 3 domain tests; the rules test checks supporters' data is closed to browsers. 352 unit and 60 emulator tests in all.

## Phase 9b: what does not work yet

- **Under 18, all of it** (owner, 2026-12-21: post-MVP): the parent's consent, the waiting page, consents in rooms and the recorder, clearance, two guides, the 18th birthday, copy and deletion. `UNDER_18_OPEN` stays off; under-18 joining still says "not yet" and keeps nothing.
- Demo night invitations (with demo day, post-MVP).
- No weekly email (`SCOPE.md`): the supporter opens the page when they like. "Try it" opens the pull request, since a card has no address of the running work yet.
- An invite link cannot be revoked before it is used (it runs out after 14 days).

## Phase 9: what works (2026-12-21)

Workflows T-M1 to T-G4 in `WORKFLOWS.md`, walked in the app on a 390 px phone and at 1440 px.

- **Today** (`design/before/Today.png`): the greeting with the day and week, one sentence and one black button for the next step (`nextStep` in `src/lib/domain/today.ts`: live now, within the hour, sent back, explanation due, a reading waits, this week's page, my card or take one, rest; a session first says what comes after it), the week's four steps with ticks, the crew goal with its bar, and new notices. Two columns on a computer. Each of the 12 demo members is in a different situation and sees the right step.
- **Pause** (`design/before/TodayPaused.png`): one tap, an optional earlier start (up to 14 days back) and cards to hand to the crew, in one sheet. Today turns black: "nothing is late", the quiet list (the newest recording's sound, the page, what you missed, hand over my cards), and what happens when back. **I am back** closes it: the partner gets a notice with a link to the pair room, and for a week the plan is Learn and Build only.
- **The pause clock** (`effectiveDue`): every deadline moves by the time away on the cohort's wall clock; open pauses keep it ahead of now; overlapping and backdated periods count once; across the clock change, 23:59 stays 23:59. The board shows the moved date; the stored one never changes, so nothing tells others how long. `weekCounts` gives the course result its weeks (four days paused or more do not count).
- **Others see only "away"**: the member document keeps `away` and nothing else; no event is written. The board, the Hall and the desk show "בהפסקה". A rules test: nobody, the member included, can read the pause periods, notices or push devices from the browser.
- **Notices**: written by the command that causes them, in its transaction (`noticesFrom`): a session going live (the cohort), a card sent back, questions to answer, a card to read, answers to hear, a guide's answer. Shown on Today until "ראיתי". On the phone's screen through web push (`src/lib/server/push.ts`, the `web-push` package): asked for only after a first live session, with why; on an iPhone outside the home screen, a drawing of Share → Add to Home Screen instead. Never 23:00 to 07:00, on a chosen quiet day, while away, or for a kind turned off in Me. Only the browsers' own push services are accepted as devices.
- **Desk**: "נדמו" (gone quiet): members with no step in seven days who are not away, each with "לכתוב" to their channel with the guides. "מה פספסתם" on each ended session (two lines). The desk itself is rebuilt (see below).
- **Every action from the screen** (owner, 2026-12-21): the server makes recordings itself when it has ffmpeg (every 30 seconds and at once after a desk action); Desk → צוותים plays GitHub's sample events on the laptop and the demo; the list of scripts and their buttons is in `WORKFLOWS.md`.
- **Design** (owner, 2026-12-21: "the UI looks terrible"): the review is in `DESIGN_REVIEW.md`. Fixed now: Today to the design; the desk opens on what needs you (waiting, gone quiet, reports, applications) with a row of section links, create-forms folded behind one button, people as one row with chips and "לשנות"; two columns on a computer; a smaller Demo bar picker.
- Tests: 32 domain cases (`today.test.ts`), one rules case. 347 unit and 60 emulator tests in all.

## Phase 9: what does not work yet

- **Web push was not tried on a real phone.** The browser asks, but sending needs Google's, Mozilla's or Apple's push service, which this machine cannot reach. On staging, set `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` (`npx web-push generate-vapid-keys`) in Render; without them nothing is sent and the ask does not show.
- Email notices: not built (`SCOPE.md`).
- Notices during quiet hours are listed in the app but never sent later to the phone.
- "What you missed" is written by guides only, not by the crew.
- The light week after a pause changes what Today shows; it does not move cards.
- Recordings on staging: the Render free plan has no ffmpeg, so the desk says so and the worker must run elsewhere.
- Suggestions 1 to 8 in `DESIGN_REVIEW.md` (the lesson page's top band, Build's tabs on a phone, Learn's chips, centred columns, empty states with an action, Me's points, one main button per screen, card keys).

## Phase 8: what works (2026-12-21)

Workflows E-G1 to E-M7 in `WORKFLOWS.md`, walked on the laptop in the browser (guide and member on a 390 px phone).

- **Points** (`src/lib/domain/points.ts`; the numbers re-exported at `src/lib/config/points.ts`): each line's id is built from its cause, and a per-cohort tally (`cohorts/{id}/tally/all`) keeps every member's total in the same transaction. Shipping 20 and explaining 10 when a card is scored; helping 8 when the card's owner marks the reader's form useful (five a week) or a guide keeps a question; showing up 5 on joining a live session or on catching up, which pay the same line. Unkeeping a question corrects with a negative line. A property test sends random awards and corrections in random order: totals always equal the sum of lines and no cause pays twice.
- **Reading**: the reader's short form (what works, one question, one suggestion) on a card in Show; only the card's owner (or a guide) marks it useful or not, once.
- **Explaining**: a guide, or a member at Reviewer level for others' cards, picks up to three places with a question each (suggested from the pull request's added lines, longest function first, never lock or generated files), live or recorded. Recorded: one take of up to 90 seconds per question, stored in Storage and heard only by the owner, the reader and guides (`/api/explain`). Then pass and score (four lines 1 to 4 and one line, on a phone), one more question, or "not yet" back to Building with what to strengthen. Below 2 on Explained is "not yet". Scoring ships the card; a guide can no longer drag a card to Shipped.
- **Levels**: Me shows what the next level needs, what is there and why it is not open; the desk shows "raise" only when it is open, and the server checks it again.
- **Desk**: "ממתין לי", oldest first (questions to pick, answers to hear, live); "ייצוא ציונים" downloads a CSV.
- **Me**: points and level per cohort, every line with what it was for. Others see only the level (the desk shows guides the totals).
- The demo crew Aleph has scored cards, their points, and a reader's form waiting to be marked on BON-3.

## Phase 8: what does not work yet

- **Demo day scoring** of the final project by several judges, and each person's part (`reference/vanguard-accelerator/business/DEMO_DAY.md`): not built. Needed by the course's last weeks.
- **The course result** is a tested pure function (`courseResult`) but not shown anywhere yet: it needs weeks taking part (phase 9's pause periods) and the final project.
- The change itself is not shown on the card: the questions name the file and lines, and the card links to the pull request on GitHub.
- At least one explanation in three live is not enforced; the guide chooses live or recorded.
- Showing-up points are paid on joining the room, however short the stay.
- Not tried on a real phone: recording in Safari, playback.

## Phase 7: what works (2026-12-21)

Workflows B-G1 to B-M12 in `WORKFLOWS.md`, walked on the laptop.

- **The board** at Build (בנייה), as in `design/before/Board.png`: the crew, its sprint and goal, how many shipped of the target, five stages, the line of recent events, the repository. On a phone one stage at a time with tabs and a swipe; on a computer all five, with dragging and Alt + arrow. It looks again every 20 seconds, so GitHub's moves and other people's show without reloading.
- **Rules**, in `src/lib/domain/board.ts`: one card each in Building (and which one blocks you); Show needs an open pull request; Explain comes from the reader (not the card's owner) or a guide; Shipped only from Explain, by a guide (phase 8 replaces this with explaining); Shipped is final. Every refusal says why, in Hebrew.
- **Cards** by hand (what, why, lesson, due date, reader), **from a lesson** for every member of a crew or of every crew, once per crew and lesson, due at the end of the lesson's week, and **from an issue** in the crew's repository.
- **Without the GitHub App**: paste the pull request link on the card → Show; the reader presses "read and approved" → Explain.
- **Sprints**: planned on one screen (goal, end, target); closed with each unfinished card kept or returned to Next, and one line each on what helped and what to change.
- **GitHub**: `POST /api/github` refuses anything not signed with `GITHUB_WEBHOOK_SECRET`. Branch `BON-14-…` → Building (the branch's pusher becomes the owner when the card has none and they are in the crew); a pull request naming the card → Show; approval → Explain; merged, closed and checks show on the card. The delivery id is the request id, so the same delivery twice changes nothing, and late events only move cards forward.
- **Laptop**: `npm run webhook:replay` sends the saved deliveries in `scripts/webhooks/` (also `--twice`, `--forged`, `--fresh`, or some in another order). The demo crew Aleph has a sprint, eight cards and the repository `bonim-demo/aleph`.
- **The GitHub App** client (`src/lib/server/github-app.ts`): makes the crew's public repository from the template and invites members who connected GitHub. **The crew template** is in `templates/crew/`: README, `CLAUDE.md`, a pull request form (what changed, how tested, how AI was used), and a check that runs the tests.
- Tests: 14 domain cases for the rules and GitHub's ordering. No new screen tests (owner, 2026-12-21).

## Phase 7: what does not work yet

- The GitHub App has not been made, so repositories made from the template and real deliveries are untried (`DEPLOY.md`, "The board and GitHub").
- Points for shipping, explaining and the reader's form come in phase 8. A guide moves Explain → Shipped by hand until then.
- No notice to the reader that a card waits for them (phase 9, notices). Today does not show board steps yet (phase 9).
- One card each in Building is kept for moves made by people; a branch pushed on GitHub for a second card still moves it.
- Effective due dates after a pause come with phase 9.

## Before Gate 1 (2026-12-21): what changed

The owner asked for a QA pass along the workflows, tools to make courses with AI, Hebrew only, and less testing.

- **QA, found broken and fixed:** the owner's Learn page crashed (a cohort listed twice); lesson titles on Learn were in English in the Hebrew app; a member who joined landed on "Nothing is planned yet" while a lesson was open.
- **Hebrew only.** The app offers Hebrew alone, for everyone. `he.ts` is the source of strings; `en.ts` may lag and falls back. The language choice is gone from Me and from joining. Lessons may be Hebrew only; the English copy is optional.
- **The course structure** (`courses/STRUCTURE.md`, which replaces `FORMAT.md`): outline, then lessons of an opening, 3 to 6 portions (`## title {#id}`) each ending with a question to discuss in pairs (`::: discuss {#id}`), one ship, one explain. The page shows portion titles and a "לדיון בזוג" box. Lesson 1 of Chochmat HaTzeruf is in this shape; lessons 2 to 5 are not yet (`course:check` lists them).
- **AI prompts** (`src/lib/config/prompts.ts`, explained in `courses/PROMPTS.md`): plan a course from a source, write one lesson (filled with the course, the outline, and the lesson's title and ship), and fix a lesson (carries the checker's problems back).
- **Courses at the desk** (`/desk/courses`, owner only): copy the planning prompt; paste an outline, check, create; per lesson, copy its prompt, paste the answer, check (problems with lines, the shape, a preview), publish; copy the published text back out; change the outline; add the course to a cohort. All through Commands (`saveCourse`, `publishLesson`, `addCourseToCohort`).
- **Today** shows the next live session (time in the reader's clock, a button to its lesson) and the open lessons not yet read.
- **Testing:** CI runs types, unit tests (279) and emulator tests (59). Playwright is out of CI and no new screen tests are written (`CLAUDE.md`). Checked by walking each workflow in the app: create a course, paste a lesson with a picture (refused with a clear reason), check, publish, add to a cohort, a member sees it on Learn; plan a session, a member sees it on Today; join from an invite to Today.

- **Found while walking it:** a lesson pasted before the page's script started was wiped when it did; fixed (the boxes keep what was typed, and are filled by the server). Hebrew paragraphs in the paste box ran left to right; each line now takes its own direction.

- **Second pass, more than one cohort** (the owner asked whether adding a member works): joining a second cohort by invite worked, but with two cohorts every desk form sent the owner back to the first one, so the next invite went to the wrong cohort; making a cohort did not move the desk to it; the Hall had no way to reach the second cohort; Today repeated a lesson without saying which cohort. All fixed. Added: Desk → People → add someone already in the network (owner); the Demo bar's "a new person" and everyone who joined. Lessons 2 to 5 of Chochmat HaTzeruf now have portions and questions to discuss, like lesson 1.

- **Publish from the code** (Desk → קורסים → קורסים בקוד): the owner publishes a repo course, pictures included, with no key. Tried on the laptop: twice in a row, ids and questions kept, copy-back offered.

**Not tested:** a lesson made by a real AI from a real source (the walk used lesson 1's file); copying to the clipboard on iPhone Safari; the desk Courses page by anyone but me.

## For the owner to do by hand

Phase 9 (about 10 minutes):

1. Make push keys once: `npx web-push generate-vapid-keys`. In Render (`bonim-staging`, Environment) add `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY`.
2. On an Android phone (Chrome): join a live session once, then Today asks for notices. Say yes. Go live from a computer: the phone should show "המפגש החי התחיל".
3. On an iPhone: Safari → Share → Add to Home Screen, open from there, then the same.
4. Press Pause on Today, then I am back. Check the crew's board shows only "בהפסקה".

Phase 6 (before Gate 1, about 20 minutes):

0. Done 2026-12-21: `main` has everything through this session, and staging and the demo run it.
1. `firebase deploy --only firestore:rules --project staging` (the hall's rules: talk, pace, presence).
2. On two phones on staging: open the hall, start a table, sit down together, take the lead and open lesson 1; the other phone should follow. Write in the cohort channel, reply, edit, send a picture.
3. At the desk, make and announce partners. As a guide in a live session, press Go to your tables, then Call everyone back.



Phase 5 (the phase test, about 45 minutes):

1. In Render (`bonim-staging`, Environment), add `FILE_LINK_SECRET`: any long random string. Run `firebase deploy --only firestore:indexes --project staging` once (the worker's index).
2. Install ffmpeg on the laptop. With the staging key: `FIREBASE_PROJECT_ID=bonim-staging GOOGLE_APPLICATION_CREDENTIALS=key.json npm run worker -- --watch` (needs Storage, so Blaze).
3. Lead a 30-minute session from Chrome on a computer, with headphones. Share a window twice. One member says no to their voice and speaks anyway. Close the tab once in the middle, come back, press Send the rest.
4. After End, wait for "Ready" at the desk. On an iPhone: tap five paragraphs, lock the phone while it plays, keep it for offline and play it in flight mode. Listen for the member who said no. Write what broke here.

Phase 4 (the phase test, about 20 minutes):

1. Make a LiveKit Cloud project. Put its URL in Render (`bonim-staging`, Environment) as `LIVEKIT_URL` (wss://...), and its key and secret as `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET`. In LiveKit Cloud, Settings, Webhooks: `https://bonim-staging.onrender.com/api/live/webhook`, signed with the same key.
2. At the desk, plan a live session for lesson 1 a few minutes ahead. Come in from a computer, an iPhone on mobile data and an Android. Ten minutes: speak, raise a hand, give the floor, make a paragraph now, chat, share a window. Lock the iPhone for a minute and come back. Try Sound only. Write what broke here.

Phase 3:

- Read lesson 1 of Chochmat HaTzeruf in both languages (`courses/chochmat-hatzeruf/lessons/`), then publish it to staging: `FIREBASE_PROJECT_ID=bonim-staging GOOGLE_APPLICATION_CREDENTIALS=key.json npm run course:publish -- chochmat-hatzeruf`, and `firebase deploy --only firestore:indexes --project staging` once.
- Make the staging cohort take the course at the desk.

Before people join (all in `atlas/DEPLOY.md`, one click at a time):

1. Firebase: Authentication, **Get started**, email link on, `bonim-staging.onrender.com` as an authorized domain.
2. A GitHub OAuth app with callback `https://bonim-staging.onrender.com/__/auth/handler`, its ID and secret in Firebase's GitHub sign-in.
3. Sign in on staging once, then `owner:grant` (a Claude session can run it). Make the cohort at the desk.
4. Rewrite the network rules in `src/lib/config/network-rules.ts`, in both languages.
5. The phase test: two people, two phones, one invite; one joins with GitHub, one by email.
6. Choose the Hebrew words for Build and Hall (`DECISIONS.md`, open 6). Read every Hebrew string in `src/lib/i18n/he.ts`.
7. Blaze with a budget alert, when there is a card: then the TTL policy, Storage, and moving staging to Firebase Hosting.

8. **For the board to move by itself** (phase 7, when the first crew builds): the GitHub organization, the crew template and the GitHub App, `DEPLOY.md` step 5. Until then members paste pull request links by hand.

Later: a LiveKit Cloud project (phase 4), a paid LiveKit plan (Gate 1). Make `vanguard-academy`, `vanguard` and `defi-derivatives-law` private before selling course material.

## Proposed next phases (for the owner to choose, 2026-12-21)

The business needs one cohort of about 12 to finish a course. These four, in this order, add the most to that. Each would get its spec in `prompts/` and its workflows in `WORKFLOWS.md` first.

1. **13 Ready for real people.** Staging reads its database (the lesson sample, signed-in pages), the owner's Gate 2 walk on real phones (iPhone Safari, Android Chrome), push notices with real keys, the lesson page on a slow connection (text first), night mode looked at, the screens the design pass did not restyle one by one (`/me/corner`, `/me/work`, `/w/`, the desk's Courses), empty states that carry their next action.
2. **14 Course studio.** Making a course with AI inside the desk: paste a source, a chapter or an outline; the fixed prompts (`courses/PROMPTS.md`) run on the server with the owner's Claude key; a draft course in the fixed structure, each lesson read as a member sees it, fixed with a one-line instruction, published. The closing lesson (publishing the חיבור) comes with every course.
3. **15 Sources.** For Torah and Chassidus first: a source block in a lesson (a reference such as ספר יצירה ב, ד or תניא פרק א) fetched from an open library when the lesson is published and stored with it, so it reads offline; members cite sources the same way in written pieces; "grounded in sources" sees the citations; the book prints them.
4. **17 The finish line** (was 16; the pair comes first, from `atlas/COMPETITIVE.md`). The last weeks lead to the חיבור and a closing session; "finished" on the record with the חיבור; a short note from each member on each lesson for the owner (the material gets better every cohort); the guide's end-of-cohort page (who finished, works, kept questions, what to fix); invite finishers to the next cohort or course; a public library page of published works, linked from the front page.

Also possible, already listed post-MVP: demo night with supporters and its scoring; under 18.

## Later (owner, 2026-12-21: functionality first)

- Playwright walks of the new screens (the board, explaining and scoring, Me's points, Today, Pause, notices). The old specs in `e2e/` are not maintained.
- A rules-auditor pass over the GitHub webhook and the board's commands once the real App is connected.
- The booklet for folding (phase 10).

## For QA later (owner, 2026-12-22: "worry about it later, keep coding")

- **Sound between two people on the demo.** A phone and a computer, microphones and speakers on: nothing was heard. Known so far: LiveKit accepts the demo's keys, and the same steps carry sound both ways between two browsers against a LiveKit server run in the cloud session (`livekit-server --dev`, simulated microphones). Not known: whether both circles showed in the bar, whether "לדבר" was pressed on both, and any message. Start there.
  **2026-12-22, later:** two silent faults found and given words: a microphone that did not start, and the same person sitting from two devices (the second put the first out). A sound check (`/here`, and "לא שומעים?" at a table) tries the microphone, the speaker and the line to LiveKit from the device itself, and ends with one line to send. Walked against a LiveKit server on the laptop stage: both hear each other. **Still to do: the owner runs the check on the phone and the computer on the demo**, whose LiveKit cannot be reached from a cloud session.
- A real microphone when explaining, a workshop evening with sound, pictures and recording, and every screen on a real phone.

## Known problems

- **Staging may not reach Firestore** (2026-12-21). The public page on staging shows no lesson sample, and before the fix the first Firestore read ended the server. Check Render → bonim-staging → Logs for `[front] no sample:` and `"error":true` lines with `GoogleAuth` in them, and that the secret file `firebase-admin.json` is still under Environment → Secret Files. If signing in and Today work for you on staging, the cause is narrower (the courses read only).

- ~~Staging, 2026-12-20: every page that reads the database answers 500.~~ Checked 2026-12-21: `/today`, `/learn`, `/apply` and an unknown invite link all answer 200 on staging.
- Cloud sessions: the machine's default Node is 22. Run `export PATH=/opt/node24/bin:$PATH` before `npm ci`.
- There is no Prettier config, so `prettier --write` turns single quotes into double quotes and breaks a test that reads the code. Do not run it until a config that matches the code (tabs, single quotes) is added.
- Staging hosting is Render's free plan for now (see DECISIONS). Files need Blaze.
- Not tested by hand on a real phone, in Safari or in Firefox. Playwright runs Chromium only, as a phone and as a computer.
- The night version is tested for contrast, not looked at in screenshots.
- The emulators print warnings about IPv6 ports and a refused update check (`firebase-public.firebaseio.com`) in the cloud sessions. Harmless.
- The $50 LiveKit plan's 150,000 minutes was not confirmed on a current page. Check before paying.
- Phase 0 read Firebase's docs through search results, not the pages themselves. Check the region list in the console before creating the database.
- Cloud sessions: a personal environment named "Bonim" now installs Java 25 and runs `npm ci` before Claude starts. Its setup script has not yet run in a fresh session. Node 24 is at `/opt/node24/bin`; put it first on `PATH`.
- `.gitignore` once hid `src/routes/build/` behind the rule for the build output, so CI showed a 404 for Build. Output folders are now ignored only at the root.

## Releases

| Date | Where | What | Checked |
|---|---|---|---|
| 2026-12-21 | staging and demo (push to `main`, 4092466) | Before Gate 1: Hebrew only, Courses at the desk, Today, more than one cohort, add people already in the network, lessons in portions | Type check, 281 unit and 59 emulator tests, CI green. On staging as a visitor: Today, sign-in and Learn in Hebrew, no script errors. Not signed in on staging (no account here). The Chochmat HaTzeruf lessons on staging are as last published: republish them with `npm run course:publish -- chochmat-hatzeruf` (staging key) to get the portions |
| 2026-12-21 | staging and demo (push to `main`, 7769e9e) | Publish from code: Desk → קורסים → קורסים בקוד → פרסום מהקוד publishes a course in `courses/` with the server's own key, no key file on the laptop | 281 unit and 59 emulator tests. Staging: new build live 13:45, Today, sign-in and Learn in Hebrew, the courses desk asks for sign-in. Demo: Ronnie pressed it for חכמת הצירוף ("פורסם: 5 שיעורים"), Eden sees lesson 1 with 4 portions and 4 questions, no script errors. Not pressed on staging (no account here): the owner presses it once to get the portions there |
| 2026-12-21 | staging and demo (push to `main`, e86b756, then fixes 236fb45 and 2e41787) | Phases 9, 9b, 10 and 11's screens | Type check, 356 unit and 60 emulator tests, CI green. Demo served the new front page at once. Staging answered 502: the new public page was the first page a visitor opens that reads Firestore, and a Firestore client that could not start left an unhandled rejection that ended Node. Fixed by logging unhandled errors instead of exiting and letting the front page stand without its sample. After the fix staging answers 200 on `/`, `/sign-in`, `/today`, `/privacy`. **The lesson sample does not show on staging**: Firestore reads seem to fail there (see Known problems). Not signed in on staging (no account here) |
| 2026-12-21 | staging and demo (push to `main`, f2861ce then a242f24) | Phase 12 (written work and the חיבור), the design pass, a tapped Build stage no longer overridden, and `TRY_IT_LOCALLY.md`'s Ubuntu and WSL commands (merged from `claude/beautiful-archimedes-5bg08t`; every other branch was already in `main`) | Type check, 360 unit and 60 emulator tests. The old `e2e/` specs were not run (CLAUDE.md: not maintained). Both sites serve the new look. **Demo:** the workflows walked by clicking as Eden, Noam, Alex and Ronnie (`WORKFLOWS.md`, "The design pass"): all work. **Staging** as a visitor: `/`, `/sign-in`, `/today`, `/learn`, `/privacy`, `/terms`, `/apply` answer 200; the lesson sample on `/` is still missing (Known problems). Not signed in on staging (no account here); no live room on staging (needs a person with a camera) |
| 2026-12-22 | demo and staging (push to `main`, 02a7d2f, then the six books) | The owner's books as courses, the page for reading a book, the tools in `scripts/book/`, the demo's memory held under 512 MB | Type check, 564 unit and 70 emulator tests. The production build run in a box of 512 MB: 132 pages to six people at once, no failures. Staging answers 503 until its key file is in Render |
