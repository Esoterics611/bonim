# Progress

**Open phase:** 4 built (2026-12-20). Phase 5 next, after the owner's phone test of phase 4 on staging (below). Phase 2's two-phone test and the staging key are still the owner's.

| Phase | State | Notes |
|---|---|---|
| 0 Kickoff | done 2026-12-20 | Checked against current releases and docs. Five answers and the kickoff choices in `DECISIONS.md`; atlas, prompts, START_HERE and `doctor.sh` corrected |
| 1 Foundation | done 2026-12-20 | `npm run dev` runs the empty app with the demo cohort on the emulators. Commands, rules, both languages, the shell, parts, install and offline, CI. Details below |
| 2 Doors | built 2026-12-20 | Sign-in by GitHub or email link, invites, joining in four steps, apply page, guide desk, staging and demo on Render. Not yet tried by two people on two phones |
| 3 The page | built 2026-12-20 | Lessons from Markdown, the page on phone and computer, live questions, kept questions, guide notes, pictures, Learn, reading place, offline questions. First course: Chochmat HaTzeruf, lesson 1 in both languages |
| 4 Live session | built 2026-12-20 | Planned sessions at the desk in Jerusalem time, the room around the page, now and following, hands and the floor, sharing, chat, sound only, rejoining, attendance webhooks. Not yet tried on real phones on staging |
| 5 Recording | | |
| 6 The hall | | |
| **Gate 1: one real lesson with friends** | | What broke: |
| 7 The board | | |
| 8 Explain and score | | |
| 9 Today and pause | | |
| 9b In your corner | | Needed before any under-18 cohort |
| **Gate 2: cohort 1 opens** | | |
| 10 Print and record | | |
| 11 Launch | | |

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
- **The room around the page** (`design/Main.png`, `LivePhone.png`): on a computer a column on the far side with Live and the clock, the guide's picture, who is here, who is speaking, the floor, the guide's queue, chat and the controls. On a phone the guide's picture on top with Sound only, faces under it, the page in the middle, Mic, Camera, Hand up, Chat, Leave at the bottom. Before the room, a line with the time and Come in.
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
- The badge says "Live", not "Live, recording": recording is phase 5, and we never claim one that is not happening.
- "Go to your tables" is not built (study rooms are not now).

## For the owner to do by hand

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

Later: the free GitHub organization (phase 7), a LiveKit Cloud project (phase 4), a paid LiveKit plan (Gate 1). Make `vanguard-academy`, `vanguard` and `defi-derivatives-law` private before selling course material.

## Known problems

- Staging, 2026-12-20: every page that reads the database answers 500 (an invite link, for one). The same pages work on the demo site, and the key of `bonim-server` exists. Most likely the key is not in Render as the secret file `firebase-admin.json`. Check Render, `bonim-staging`, Environment, Secret Files, and Logs.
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
