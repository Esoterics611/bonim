# Decisions

Add a row when something is settled. Never rewrite an old row. Add a new one that replaces it.

## Settled by the owner

| Date | Decision |
|---|---|
| 2026-12-20 | The name is **Bonim** (בונים, builders). |
| 2026-12-20 | Bonim is an online network based on knowledge, skills, community and building. It is not called an academy and does not present itself as a school. |
| 2026-12-20 | Who the members are is open. No assumed profile anywhere: copy, features, data or rules. |
| 2026-12-20 | Own platform. No Zoom, Google Meet or Google Classroom. |
| 2026-12-20 | Built new, taking working ideas from Vanguard, Chayolei and beis. |
| 2026-12-20 | Phone and computer use the same website. |
| 2026-12-20 | Firebase for launch and growth. Start small. |
| 2026-12-20 | Live sessions are recorded and kept. Course books may be printed. |
| 2026-12-20 | Points and scores, taking part included. GitHub and a Scrum board for everyone. |
| 2026-12-20 | First courses: AI basics, blockchain, Playwright, drawn from existing repos. |
| 2026-12-20 | The design in `design/` is approved. |
| 2026-12-20 | Cohort 1 is open to people 18 and over: `UNDER_18_OPEN` stays off. Replaces open question 1. |
| 2026-12-20 | Under 18 is in, with a parent's consent and involvement. The same feature serves every age: anyone can have someone in their corner. Settles open question 1. |
| 2026-12-20 | The partner's approval of the pull request on GitHub moves a card to Explain. The guide runs the explanation and gives the score. The Reviewer level is the level that may run explanations and score for others. |
| 2026-12-20 | Crew repositories are public. Members are told when they join that their work there can be read by anyone. |
| 2026-12-20 | The app sends no email of its own until the network has its domain. The guide sends invite links however they like, and Firebase sends the sign-in emails. |
| 2026-12-20 | LiveKit Cloud for all of cohort 1, on a paid plan from Gate 1. Whether to run our own video server is decided in phase 11, with cohort 1's numbers. Replaces assumption 2. |
| 2026-12-21 | **Hebrew only, for now.** The app offers Hebrew alone; `he.ts` is the source of every string and `en.ts` may lag. Lessons are written in Hebrew; an English copy is optional. Replaces assumption 6. |
| 2026-12-21 | **Courses are made with AI, in one fixed shape.** A lesson is an opening, 3 to 6 portions (each ending with a question to discuss in pairs), one ship and one explain (`courses/STRUCTURE.md`). The owner makes and publishes courses at the desk; the repo path stays for lessons with pictures. |
| 2026-12-21 | **Functionality over tests.** No new Playwright tests; CI runs types, unit and emulator tests only. The `e2e/` specs stay in the repo, unmaintained. |
| 2026-12-21 | **Workflows first, and keep building while Gate 1 is tried.** Each phase starts by writing its workflows in `WORKFLOWS.md` and is built to match them. Phases 7 and on go ahead while the owner tests Gate 1 with friends; what they report is fixed first. Playwright is logged for later |

## Chosen at kickoff

Phase 0 checked the kit against current releases and official docs on 2026-12-20. The owner accepted the kickoff page that proposed these.

| Date | Choice | Why |
|---|---|---|
| 2026-12-20 | SvelteKit 3, Svelte 5, Vite 8, adapter-node 6, Node 22.17 or newer, and the current major of every other tool | SvelteKit 3.0 shipped on 2026-10-01. We start new, so we start current. Code taken from Chayolei (SvelteKit 2) is adapted as it is copied |
| 2026-12-20 | Two Firebase projects, staging and production | Phase 2 needs both. START_HERE said one |
| 2026-12-20 | For now one Firebase project, `bonim-staging`, with Firestore in `me-west1`. Production waits. Replaces the line above | The owner's choice |
| 2026-12-20 | Staging's server runs on Render's free plan (`render.yaml`, Frankfurt) until the project has a card. It reaches Firebase with the key of the service account `bonim-server` (Firestore user, Auth admin), kept in Render as a secret file. The Firebase Hosting and Cloud Run path stays, and staging moves back to it once Blaze is on | No card yet. Render runs adapter-node with no code change. It sleeps after 15 minutes idle and takes about a minute to wake, so open it before a live session. Files (Storage) still need Blaze. Phase 2: Redirect sign-in needs `/__/auth/*` served from Render's address, by proxying to `bonim-staging.firebaseapp.com` |
| 2026-12-20 | Firestore, Storage and Cloud Run in `me-west1`, created in phase 2 after the owner confirms in the console. Chayolei's `gcp-bootstrap.sh` is never run as is | That script creates Firestore in `nam5` (US) when none exists, and the location can never be changed |
| 2026-12-20 | The script budget counts until the lesson text shows. Firebase loads after the text | Firebase 13 measured: Firestore with listeners is 145 KB gzipped, 173 KB with Auth. 150 KB in total cannot hold once pages listen |
| 2026-12-20 | Lessons are stored one document per language, `courses/{courseId}/lessons/{lessonId}_{locale}`. The server renders them after checking membership. Browsers never read lessons from Firestore | Both languages share one lesson id. Rules cannot check "in a cohort that takes this course" from that path |
| 2026-12-20 | Presence is a heartbeat in Firestore every 30 seconds. Someone with none for 60 seconds is gone | Firestore has no disconnect signal. Firebase's own recipe needs Realtime Database and Cloud Functions, which we do not use |
| 2026-12-20 | Chat pace: one message every 3 seconds per member, held by the rules with a pace document written in the same batch | Rules cannot count "20 a minute" |
| 2026-12-20 | Removing someone from a live room calls LiveKit's RemoveParticipant with `revoke_token_ts`, and the server issues them no new token. Tokens last 10 minutes | LiveKit renews tokens for connected people by itself, so expiry alone removes no one |
| 2026-12-20 | Attendance comes from LiveKit's webhooks, checked against the room's participants at End session. The guide can correct it | LiveKit gives no delivery guarantee for webhooks, and points depend on attendance |
| 2026-12-20 | The guide wears headphones and shares one window, never the whole screen or the app's own tab. While sharing, the guide's view hides members' pictures. Copy says "left out of the recording mix" and nothing stronger | Rule 12. Speakers can carry a member's voice into the guide's microphone, and a full-screen share records members' cameras |
| 2026-12-20 | The word list applies to copy and to names in our code. Programming terms keep their meaning: a Python class, a TLS certificate | A literal check would fail the kit itself |
| 2026-12-20 | Roles are owner, guide and member. `mentor` is removed | It was defined nowhere |
| 2026-12-20 | A cohort's time zone is a setting, `Asia/Jerusalem` by default | Rule 11 |
| 2026-12-20 | Each member records whether their voice may be recorded, asked when joining and changeable in the room | It had no field |
| 2026-12-20 | Demo Day follows `DEMO_DAY.md` without its awards | No ranking |
| 2026-12-20 | GitHub sign-in: each stage uses its own address as `authDomain` and has its own GitHub OAuth app. Each stage has its own GitHub App | Redirect sign-in fails in Safari and Firefox otherwise. An OAuth app has one callback address, and a GitHub App one webhook address |

## Chosen in phase 1

| Date | Choice | Why |
|---|---|---|
| 2026-12-20 | Node 24.12 or newer, in place of "Node 22.17 or newer" above. `.nvmrc` says 24 | `firebase` 13 and `@firebase/rules-unit-testing` 6 refuse to install on older Node |
| 2026-12-20 | Java 25 or newer on every machine that runs the emulators, including CI | `firebase-tools` 16 refuses older Java. Kept on the current major rather than pinning 15 |
| 2026-12-20 | Playwright pinned to 1.63.0 exactly | The cloud machines that build Bonim carry that browser. Move it on purpose, not by accident |
| 2026-12-20 | `#lib` imports and local imports carry their file ending (`#lib/server/commands.ts`) | SvelteKit 3's TypeScript settings resolve `#lib/*` only that way, and plain Node can then run the same files |
| 2026-12-20 | The owner is a custom claim, `owner: true`, set by a script, never by a form, and read from the account on every request. The cohort role says who guides | A field a form can write cannot be trusted. A claim read only from the cookie would outlive its removal by up to 14 days |
| 2026-12-20 | Sessions are Firebase session cookies in `__session`. Every request checks the account: revoked, disabled or a uid other than letters, digits and hyphens ends the session. A session that ends this way, and every demo sign-in or sign-out, answers with `Clear-Site-Data` | Hosting passes only that cookie. A removed person is out at once, and the next person on the device does not see their kept pages |
| 2026-12-20 | `POST /api/command` takes only JSON and a request id. Ids are remembered for 7 days in `requests/{uid}/ids/{id}`, with `expireAt` for a TTL policy on the `ids` group | A form on another site cannot send JSON without the browser asking first. Each person's ids live under their own document, so two people's never meet |
| 2026-12-20 | A document a command writes without having read it is created, never overwritten | A clash of new ids fails loudly instead of replacing data |
| 2026-12-20 | The laptop stage signs in through the Auth emulator (`/dev/sign-in`), and loads the demo cohort when the server starts. Both refuse to run unless `STAGE=laptop` and the emulator is present | No second sign-in path can reach staging or production |
| 2026-12-20 | In the demo cohort the guide, Ronnie, is also the owner and made the cohort with the `createCohort` command. Members alternate English and Hebrew | One guide, as the phase asks, and both languages on show |
| 2026-12-20 | Language: the member's own setting, then Accept-Language, then English. A visitor cannot change it yet | Hosting passes no cookie but `__session`, so a visitor's choice has nowhere to live. Phase 2 can add it to the join pages |
| 2026-12-20 | Labels in the rail and bottom bar are 13 px, not the 12 and 12.5 px of `design/` | `DESIGN.md`: nothing under 13 px |
| 2026-12-20 | Until the owner chooses (open 6), Hebrew uses בנייה for Build and אולם for Hall. Changing them is two lines in `src/lib/i18n/he.ts` | The design's words are the open question itself |
| 2026-12-20 | The service worker keeps the app's files and every page opened, never `/api` or `/dev`. `Clear-Site-Data` removes them when a session starts or ends. Phase 2's real sign-in and sign-out must send it too | A page opened by one person must not show to the next on the same device. Browsers that ignore the header keep the pages: check Safari |
| 2026-12-20 | The test server listens on 127.0.0.1 only | The laptop stage signs anyone in |
| 2026-12-20 | Icons are drawn from `brand.ts` with the app's own font (`npm run icons`). The home-screen name follows the page's language | The name lives in one place |

## Chosen in phase 2

| Date | Choice | Why |
|---|---|---|
| 2026-12-20 | Phase 2 step 8 as built: one project, staging on Render, deployed by Render from `main`. No production project, deploy script or GitHub Actions yet | The owner's choice of one project and Render. Render pulls the code, so no key is stored in GitHub |
| 2026-12-20 | A public demo site, `bonim-demo` on Render: the laptop stage with the Auth and Firestore emulators in one container, Java heap 192 MB, no Storage emulator | The owner asked for the emulators on staging too. A separate site keeps the Demo bar away from real data. 512 MB on the free plan |
| 2026-12-20 | `authDomain` is the stage's own address, and the app passes `/__/auth/*` on to `<project>.firebaseapp.com` | Redirect sign-in in Safari and Firefox, without Firebase Hosting |
| 2026-12-20 | A session starts only from a sign-in made in the last 5 minutes. An email-link sign-in counts only with a verified address | A stolen old token is no good. Email-link sign-ins are labelled "password" by Firebase |
| 2026-12-20 | Joining a GitHub account to an email account happens only by connecting GitHub while signed in (custom token, then Firebase's link). When GitHub's address already has an account, the person is asked to sign in by email first | They prove they hold both. Firebase refuses a GitHub account that belongs to someone else |
| 2026-12-20 | The GitHub login is read from GitHub's API by the numeric id Firebase keeps, never from the browser | A browser could send any name |
| 2026-12-20 | Step 4 of joining, connecting GitHub, can be done later from Me | GitHub sign-in may not be set up when the first people join. Crews need it only from phase 7 |
| 2026-12-20 | Anything but a plain yes to "18 or over?" deletes the account made at sign-in, ends the session and writes nothing | "Leaves no trace" |
| 2026-12-20 | The owner invites guides; guides invite members. A one-person link stays usable by the person who used it | Guides cannot make guides. Opening one's own link again must not lock one out |
| 2026-12-20 | Removing someone revokes all their sessions, in every cohort. Their member document says inactive; nothing is deleted | "Ends access at once, everywhere". They sign in again for any other cohort |
| 2026-12-20 | `users/{uid}.cohortIds` lists the cohorts joined. Access still depends on the member document being active | Saves a collection-group index |
| 2026-12-20 | Applications: three a day per visitor, keyed by a hash of the address from `cf-connecting-ip`, `true-client-ip` or the connection. Check on staging which header Render sends | Stops one visitor filling the list. The address itself is never stored |
| 2026-12-20 | `owner:grant` refuses when someone else is already the owner, and gives the owner an account record (`setUpOwner`) | Set once. The owner needs a record before any cohort exists |
| 2026-12-20 | `course:publish` exists now, publishing the course listing only. Phase 3 adds the pages | A cohort needs a course that exists |
| 2026-12-20 | The first real course is Chochmat HaTzeruf (`courses/chochmat-hatzeruf`), from sefer-forge discourse 009, chapters tz-00 to tz-05. Lesson 1 is written in both languages; lessons 2 to 5 are listed to adapt | The owner chose it as the initial course |
| 2026-12-20 | Lesson files: `NN-name.md` in English, `NN-name.he.md` in Hebrew, same ids. Guide notes get ids from their block: `guide-<block>`, `guide-<block>-2` | The parser needs a rule; notes hang on blocks, not on their own ids |
| 2026-12-20 | The lesson parser takes its YAML reader as an argument | The domain imports nothing (rule 3) |
| 2026-12-20 | A lesson opens on the first day of its week (week 1 on the start date), in the cohort's time zone, or earlier when a guide opens it | The phase says "on its day"; the course lists weeks, not days |
| 2026-12-20 | New questions reach the page as server-sent events from the server's own Firestore listeners. The browser still reads nothing from Firestore | Rules stay closed until phase 6, and the reader is checked like the page |
| 2026-12-20 | Lesson pictures are served from `courses/` on the server, to readers of that course only. Question pictures are JPEG, shrunk and redrawn on the phone, metadata removed again on the server, kept in Storage under the cohort | Both stages run from the repository; Storage keeps member files |
| 2026-12-20 | A guide's note written on the page stays with the cohort. "Copy for the lesson file" gives it as a `::: guide` block to paste into the lesson | No lesson editor in phase 3 ("Not now: a visual lesson editor") |
| 2026-12-20 | "Read" on Learn means the member scrolled to the ship block. Reading place is saved by a command, so it follows the member across devices | Progress is program data (rule 1) |
| 2026-12-20 | Kept questions show the asker's name only if they chose it, and never under 18 until both yeses exist (phase 9b). Answers are kept without names | Rule 11 and IN_YOUR_CORNER |
| 2026-12-20 | Folded question lists show the newest three | A question just asked must never be hidden |
| 2026-12-20 | The service worker never keeps an answer that carries `Clear-Site-Data`, and a failure to keep never turns an answer into "offline" | Without it, the page after sign-out or removal showed the offline page |
| 2026-12-20 | The network rules are one file, `src/lib/config/network-rules.ts`, both languages. Claude wrote a draft | The phase asks the owner to write them in one file |
| 2026-12-20 | After the rules audit: a custom token never starts a session; an invite for one email matches only a verified address; removing someone also takes them off every crew and ends their sessions by either route; only the owner revokes a guide invite; `owner:grant` needs a verified address; step 2 of joining is posted, so a name never sits in an address or a log | The `rules-auditor` findings, all fixed |
| 2026-12-20 | Every guide sees new applications, with their contacts. Open for the owner to narrow | One guide in cohort 1. Applications belong to no cohort until accepted |

## Chosen in phase 4

| Date | Choice | Why |
|---|---|---|
| 2026-12-20 | A live session is planned as a wall time in Jerusalem (`startsLocal`, `timeZone`) and stored with the instant (`startsAt`). A time the clock skips is refused | The guide thinks in Jerusalem time; members see their own clock; the clock change cannot move a session |
| 2026-12-20 | The room is part of the lesson page, not a page of its own. The live session's state, chat and names come through the page's existing event stream | One connection, the rules stay closed, and the page works if video does not |
| 2026-12-20 | LiveKit's browser kit loads only when someone presses Come in | The lesson page keeps its script budget and reads on a weak connection |
| 2026-12-20 | Chat goes through `/api/live/chat`, written by the server after the same checks as a command, not as a command (CLAUDE.md rule 1). Links in chat are shown as text links, never as HTML | Chat is the exception the rules name; the browser still never writes Firestore |
| 2026-12-20 | Attendance is added up by a pure function from LiveKit's signed webhooks, in a transaction per person, not as a command | The actor is LiveKit, not a person; the arithmetic is still pure and tested |
| 2026-12-20 | On a phone the guide's queue (and Go live, End) opens with Chat, in the sheet | The design shows no queue on a phone; a guide on a phone must still be able to lead |
| 2026-12-20 | `setNow` carries the course and lesson, checked against the session | The server reads everything a command needs in one pass |
| 2026-12-20 | On the laptop, `npm run dev` and `npm run e2e` start `livekit-server --dev` if it is installed; CI installs it with LiveKit's script | The browser test needs a real room; the app still runs without it |

## Chosen in phase 5

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | Parts go up through the server (`/api/recording/part`), not straight to Storage | The server checks each part against the session (the guide, an open segment, the size); works the same on the emulators; Storage rules stay closed |
| 2026-12-21 | File links are signed by the server for one person (uid, path, expiry, 20 minutes) and need that person's sign-in, not Cloud Storage signed URLs | A copied link is useless to anyone else at once; it works on the emulators and on Render without a signing service account |
| 2026-12-21 | The worker makes one mono sound file for the whole session, beside the pictures of each piece | Sound only, the lock screen and keep for offline need one file; it is small (64 kbit/s) |
| 2026-12-21 | Who allowed their voice is sent only to guides, in the lesson's event stream | The guide's browser needs it for the mix; members have no need to know each other's choice |
| 2026-12-21 | The recorder tells the server of each segment before sending any parts, and before End | A slow connection never leaves a segment unknown when the session ends; parts may follow after the end |
| 2026-12-21 | Parts left by a crashed tab never end the recording; the guide's wish to record is kept on the device | The guide may be recording again already; a reload carries on recording |
| 2026-12-21 | Recording is offered only in Chrome and Edge on a computer | The guide records on a computer (`LIVE_SESSION.md`, trap 6); only Chromium is tested |
| 2026-12-21 | A cut is typed in replay time at the desk and turned into session time on the server | The guide reads times off the player |
| 2026-12-21 | The place in a replay is remembered on the device, not in the database | No write for every few seconds of listening; the next device starts from a paragraph anyway |
| 2026-12-21 | Which paragraph is playing is found on the replay's clock, so a paragraph made "now" in a gap or after the last part plays from where the sound resumes | Taps never land on the paragraph before |
| 2026-12-21 | One guide's browser records a session (`recording.by`); another guide in the room is refused, and their page does not offer Record | Two recorders would pick the same segment names and write over each other's parts |
| 2026-12-21 | A member under 18 is never in the recording mix until phase 9b asks the parent too | `IN_YOUR_CORNER.md`: every switch starts off, and nothing without both yeses. The member's own yes is kept for then |
| 2026-12-21 | "Heard to the end" is taken from the member's browser, checked only for who, which session and the 7 days | Proving that sound was played would need writes outside commands for every listen; a cohort of about 12 does not need it |
| 2026-12-21 | `BODY_SIZE_LIMIT` is 17M wherever the built server runs (Render, the browser tests; `npm run dev` has no limit) | adapter-node refuses bodies over 512 KB by default: a 10-second part, and a question picture, are larger |

## Chosen in phase 6

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | The browser signs in to Firebase for the hall with a custom token from `/api/hall/token`, kept in memory for the tab; the session stays the cookie | Talk and presence are written straight to Firestore under rules (`ARCHITECTURE.md`); `/api/session` still refuses custom tokens |
| 2026-12-21 | Firestore loads only on the hall and, 3 seconds after the text, on a lesson page | The 150 KB script budget counts what comes before the text |
| 2026-12-21 | A draft round keeps each group as `{ memberIds }` | Firestore keeps no list inside a list |
| 2026-12-21 | The hall shows the announced round on now, or before the cohort starts the first one coming; the desk plans after the last announced round and never one that is over | A cohort that has not started still has partners to meet |
| 2026-12-21 | Reports are read only by the server: every guide of the cohort and the owner see them at the desk, except one about themselves; the reporter reads the answer on Me | "Reaches two people, never the one it is about": in cohort 1 that is the guide and the owner |
| 2026-12-21 | Talk files go through the server like pictures (by type and up to 10 MB) and come back only as downloads with a sandbox policy | The same checks on the emulators and on Render, Storage rules stay closed, and nothing sent is opened on our address |
| 2026-12-21 | Hall rooms are voice only, never recorded; lead and follow go over LiveKit's data channel | Lighter on phones; the page itself is the shared thing |
| 2026-12-21 | Besides LiveKit's webhook, getting up or closing the page tells the server to look at who is left | The laptop stage has no webhooks; the server still decides, from LiveKit's own list |
| 2026-12-21 | Unread counts and drafts are kept on the device | No writes for reading |
| 2026-12-21 | A swap at the desk is sent as a new plan for the round, not its own command | One place checks partners: members only, no blocks |
| 2026-12-21 | A hidden message's record is `hidden/{channel}_{message}` and lists its files; members get 404 for those files, guides still get them | Ids are unique per channel only; hiding should hide the files too |
| 2026-12-21 | A block names someone you share a cohort with | Blocking is not a way to test whether an account exists |
| 2026-12-21 | From the owner: this is a proof of concept. Unit and rules tests stay; screens get a few short smoke tests on one project | Time goes into the product, not the test suite (`CLAUDE.md`, Testing) |

## Chosen for Gate 1 (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | Course making at the desk is owner only, as Commands (`saveCourse`, `publishLesson`, `addCourseToCohort`) built on the server from pasted text, never from a browser's JSON | One writer; the pasted text is parsed by the same functions as `course:check` |
| 2026-12-21 | A published lesson keeps its id and its number; it cannot leave the outline | Questions, notes and recordings hang on the ids |
| 2026-12-21 | The text a lesson was published from is kept in `courses/{id}/sources/`, closed to browsers (no rule opens `courses/**`) | It holds guide notes; the owner copies it back out to change it |
| 2026-12-21 | Portion shape is a note, not a refusal: a lesson without portions or discuss questions still publishes | The Chochmat HaTzeruf lessons 2 to 5 predate the shape; the checker and the desk point it out |
| 2026-12-21 | Pictures are not taken at the desk yet | Needs Storage upload and checks; AI lessons have none. Repo path meanwhile |
| 2026-12-21 | Today shows the next live session and the open lessons not yet read, ahead of phase 9 | A member who joined landed on "Nothing is planned yet" while a lesson was open |
| 2026-12-21 | Owner's cohort list is de-duplicated | The owner's Learn page crashed on a cohort listed twice |
| 2026-12-21 | The owner can add someone already in the network to a cohort (`addMember`), with no invite: an adult who agreed to the rules. Guides cannot | Members move on to the next cohort; the same doors as an invite |
| 2026-12-21 | Every desk form keeps the cohort in its address (`?c=…&/action`); making a cohort moves the desk to it | With two cohorts, forms sent the owner back to the first, and invites went to the wrong cohort |
| 2026-12-21 | Courses in the repo are published from the desk (פרסום מהקוד) through `saveCourse` and `publishLesson`, with the server's own key; one request id per step, so a second press does nothing twice | No key on anyone's computer; the same commands and id rules as the desk |
| 2026-12-21 | Laptop stage only: the Demo bar lists everyone who joined, and "a new person" (a fresh account with nothing) to try invites without email | Testing joining locally took email links from the emulator |

## Chosen in phase 7 (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | Who has which card in Building lives on the crew in the cohort document (`crew.building`) | A move checks "one each" in the one read it already makes, inside the transaction |
| 2026-12-21 | GitHub's events run as the actor `system`, with the delivery id as the request id; `/api/command` refuses a person whose id is `system` | One writer for everything; a second delivery is a no-op by the same rule as a second press |
| 2026-12-21 | Events from GitHub only move a card forward, and a merged pull request never goes back to open | Deliveries can arrive late or out of order |
| 2026-12-21 | Without the GitHub App the same moves are made by hand: the pull request link on the card, and the reader's "read and approved" | The board must work before the owner sets up the App, and if GitHub is down |
| 2026-12-21 | With no reader chosen, any member but the card's owner may approve | Partners are announced every two weeks; a card should not wait for a pairing |
| 2026-12-21 | Cards from a lesson: one per member of the crew, owned by them, due on the last day of the lesson's week, once per crew and lesson | Each member ships the lesson's ship; a second press would double the board |
| 2026-12-21 | Until phase 8, a guide moves Explain → Shipped by hand | Explaining and scores are phase 8 |
| 2026-12-21 | The board looks again every 20 seconds while it is in view, instead of a live connection | Small, and enough for a crew of four; the Firestore rules stay closed |

## Chosen in phase 8 (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | One tally document per cohort holds every member's total, cards shipped, useful reviews and helping per week | An award must check the weekly limit and add to the total in the same transaction; with about 12 people the document stays small |
| 2026-12-21 | A point line's id has no person in it, except showing up (`showing_up_session_{live}_{uid}`) | The command can name the line before reading who it pays, so the line is read in the transaction and pays once |
| 2026-12-21 | Pass and score are one step that ships the card; "not yet" and "one more question" are the other two | Under a minute on a phone. The doc's "below 2 on Explained is not yet" becomes a refusal that points to "not yet" |
| 2026-12-21 | One recorded take per question, up to 90 seconds, no retake | "90 seconds of sound in one go" |
| 2026-12-21 | Showing up pays when someone joins the live session's room | Attending and catching up pay the same; a minimum stay can be added if it is abused |
| 2026-12-21 | Cards in the course result: the average of the four marks (1 to 4) on the best 80% of shipped cards, scaled so 1 is 0 and 4 is 30 | `POINTS_AND_SCORES.md` gives the weight and the 80%, not the scale |
| 2026-12-21 | Level names in Hebrew are interim: מתחילים, בונים, קוראים, מובילים צוות | "בונים" is also the network's name (open 6); the owner chooses |

## Chosen in phase 9 (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | Pause moves a deadline by the time away counted on the cohort's wall clock, not in hours | A week away moves Thursday 23:59 to the next Thursday 23:59, also across a clock change |
| 2026-12-21 | The moved deadline is worked out on the server each time and never stored on the card | A stored date next to the first one would tell the crew how long someone was away |
| 2026-12-21 | Pausing writes no event, and the member document keeps only `away` | Events are read by the board's line; "never since when" |
| 2026-12-21 | A pause is per cohort. Handing over cards returns cards in Next and Building to Next with no owner; cards in Show and Explain stay | Shown work is still theirs to explain; no points move |
| 2026-12-21 | Notices are written by the command that causes them, in the same transaction (`noticesFrom`), and sent to phones after | One writer; a notice can never exist without what caused it |
| 2026-12-21 | Turning a kind of notice off stops it on the phone's screen only; Today still lists it | So nothing is missed, and the phone stays quiet |
| 2026-12-21 | No email notices | `SCOPE.md`: no email sent by the app yet. Web push only |
| 2026-12-21 | "Coming back is offered half an hour with the partner": a notice to the partner with a link to the pair room | The partner decides; nothing is booked for them |
| 2026-12-21 | "This week's plan is smaller": for seven days after coming back, the week shows Learn and Build only | The simplest smaller plan that needs no new data |
| 2026-12-21 | "What you missed" is written by a guide at the desk, two lines per ended session | The prompt says guide or crew; members have no place to write it yet. Add it to the lesson page if guides ask |
| 2026-12-21 | A step, for "gone quiet": an event they caused, a point, a lesson finished, a question asked. Chat is not a step | Chat is not program data and talking is not doing |
| 2026-12-21 | The server makes recordings itself when it has ffmpeg (every 30 seconds, and at once after a desk action) | The owner: every action from the screen. `npm run worker` stays for a server without ffmpeg |
| 2026-12-21 | `owner:grant` stays a script | It makes the first owner before anyone can sign in as one; a button that makes owners is the most dangerous button there could be |

## Chosen in phase 9b (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | Everything for under 18 is post-MVP; supporters are built for adults only | Owner, 2026-12-21: "ignore under-18 consent for now, we are building an MVP" |
| 2026-12-21 | A supporter has no user document: only their supports, by their sign-in id | Then no member place can show them anything by mistake: every place starts from a user's cohorts |
| 2026-12-21 | The member chooses items when inviting, and can change them later | "Each item is off until the member turns it on"; choosing at the invite saves a step |
| 2026-12-21 | Supporters see work shipped in the last seven days, and never names of other members ("someone in the crew read it") | "It never includes other members' work or full names" |
| 2026-12-21 | "Try it" links to the pull request | A card has no address for the running work yet; add one if supporters cannot find the work |

## Chosen in phase 10 (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | Print is a page of the app, printed or saved as PDF by the browser; no `npm run print` script | "Everything from the screen": the desk's button does all a script would, on any stage, with the guide's own sign-in |
| 2026-12-21 | Page tops and feet with CSS `@page` boxes, one named page per lesson and copy | No PDF library on the server; Chrome and Edge 131+ draw them |
| 2026-12-21 | A named copy has no page numbers | Browsers cannot restart the count for each copy; numbers running 27, 28… in Noam's copy would mislead |
| 2026-12-21 | The handout is the text alone in two columns; notes and kept questions are in the book | "One lesson on two sides of one sheet": with the margins it took five pages |
| 2026-12-21 | Kept questions from every cohort, this one included | The book is what stays; the lesson page shows this cohort's questions live instead |
| 2026-12-21 | Record addresses are latin letters, digits and hyphens, 3 to 30, claimed in `records/{address}` by the server | It goes in a link people type; one owner per address, freed when the member moves |
| 2026-12-21 | The record page is never cached, and off, moved or unknown all answer the same 404 | "Not found within a minute" becomes at once, and the address says nothing about why |
| 2026-12-21 | The reader on a public record is named by first name only | They did not choose to be on someone else's public page |
| 2026-12-21 | A review given counts the reader's form sent or a pull request approved | Either is reading someone's work |
| 2026-12-21 | The record file is one HTML page, not a PDF | It opens anywhere, keeps its links, and needs nothing on the server |

## Chosen in phase 11 (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | Phase 11 builds the screens (public page, drafts, data copy, error lines, runbook); load tests, the video move, alerts, the screen-reader session and the outside review wait | Owner, 2026-12-21: "all these extra things should be post-MVP"; most of them need the owner, money or another person |
| 2026-12-21 | The public page shows the opening paragraphs of the first published Hebrew lesson, words only | "It shows a real page of a real lesson", readable before anything else loads |
| 2026-12-21 | Error lines leave out the error's message | A message can hold a name, a chat line or lesson text; the screen, release and code frames are enough to find it |
| 2026-12-21 | Deleting a person's data is done by hand from the runbook | A delete across every collection is easy to get wrong; with 12 people, by hand is safer for now |
| 2026-12-21 | The data copy leaves out push device addresses | An address is a key to send to that phone |

## Chosen in phase 12 (2026-12-21)

| Date | Choice | Why |
|---|---|---|
| 2026-12-21 | A card ships as code (a pull request) or as a piece written in the app; the loop after "show" is the same | Owner: "a research teaching university, starting with Chassidus and Torah"; that work is writing, and it could not ship before (`VISION_CHECK.md`) |
| 2026-12-21 | The member's knowledge product is called **חיבור** | The old word for a written work of Torah, and plain Hebrew for any composition; not a school word |
| 2026-12-21 | One חיבור per member per cohort, at `works/{cohort}_{uid}`, public at `/w/<random link>` | A fixed place to save; a link nobody can guess; off is 404 |
| 2026-12-21 | Chapters are only the member's own shipped cards | Every chapter was read by someone else and defended without help, as the book's last line says |
| 2026-12-21 | For written work two marks read differently: "מחזיק" (holds) and "מבוסס על מקורות" (grounded in sources) | The same four marks and points, in words that fit writing |
| 2026-12-21 | A draft is seen only by its writer; once handed in, the crew, reader and guide read it; once approved, it is locked | The reader's approval is of the words they read |
| 2026-12-21 | The library is the member's choice when publishing (on by default) | It is their work; publishing it already makes it public |
| 2026-12-21 | The book is A5 from the browser's print, the same page as the web | One page for both, no PDF tooling |
| 2026-12-21 | The server logs unhandled errors instead of exiting | One visitor's failed read must not stop staging for everyone |

## Assumed by the kit, until the owner says otherwise

| # | Assumption | Change it by |
|---|---|---|
| 1 | The first cohort uses the web address from phase 2, not a laptop | `ARCHITECTURE.md` |
| 2 | LiveKit for video: its cloud first, own server later | Two settings |
| 3 | Recording happens in the guide's browser, without members' cameras | `LIVE_SESSION.md` |
| 4 | No leaderboard of people and no streaks | `POINTS_AND_SCORES.md` |
| 5 | Cohort 1 takes Chochmat HaTzeruf first (owner, 2026-12-20), then Build with AI and Playwright. Blockchain follows | `courses/` |
| 6 | ~~Lessons are written in English first, then Hebrew.~~ Replaced 2026-12-21: Hebrew only | `course.yaml` |
| 7 | Live sessions are recorded in full, and a member may keep their voice out | `LIVE_SESSION.md` |
| 8 | Words: member, guide, live session, course, lesson, cohort, crew | `DESIGN.md` |
| 9 | Adults and under 18 are in separate cohorts, youngest 13 | `IN_YOUR_CORNER.md` |
| 10 | An 18-and-over cohort may open before the under-18 part is finished | `prompts/09b-in-your-corner.md` |
| 11 | Sizes for planning only: about 12 people in 3 crews | Cohort settings |

## Design pass (2026-12-21)

| # | Choice | Why |
|---|---|---|
| 1 | The page background is the warm ground; content sits on white cards with soft shadows; black outlines are gone | The owner found the look flat and heavy. Layers make the main thing obvious without more colour; yellow, blue, black and red keep their meanings |
| 2 | The lesson stays a white page (a sheet on a phone, a centred page on a computer) | Reading is best on white; the ground marks what is around it |
| 3 | Moving between places cross-fades with the View Transitions API, from `onNavigate` | Native, cheap, and off with reduced motion. Staying on the same page (forms, filters) does not fade |
| 4 | No class is named after a Tailwind utility; the outlined button's class is `edge` | Tailwind styles any class it knows (`outline`, `hidden`, `contents`), which caused a hidden chat line and stray outlines |
| 5 | At most three toasts; many new points become one toast | Four toasts covered the board |
| 6 | `design/*.png` stay the structure; the finish follows `DESIGN.md` "The look" | The owner asked for a modern finish after the designs were drawn |

## The biggest rule (owner, 2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | "Do not stifle creativity" overrides the rest of CLAUDE.md; limits and SCOPE.md are reviewed when we reach them | Owner, 2026-12-22: "this is the biggest overriding rule" |
| 2 | Inside the product it may be called an academy, or a better word; never in marketing material. The word list is the current voice, not a cage | Owner, 2026-12-22 |
| 3 | Rules 8 (no secrets), 12 (never claim what is not so) and 13 (members under 18) still hold | They keep people safe and the product honest; the owner asked to free creativity, not safety |

## Phase 18 (2026-12-22)

**From the owner:** research and design first, on the strongest model. Running the app, photographs, the build and the guide come afterwards, on lower models.

Proposed in the design study (now HaDaf's, in `talmud/documents/design/`: a separate product, not a source for Bonim). **Superseded as a plan by row 19.** Nothing of it is built yet:

| # | Choice | Why |
|---|---|---|
| 1 | The concept: "דף אחד ביחד, ספר אחד משלך". Four nouns (week, page, pair, book), one for each place | A stranger understands it, and it says what to cut |
| 2 | Inside the product the word is "בית מלאכה", not academy | It says making and a room with people; plain Hebrew that assumes nobody |
| 3 | AI is a pencil: grey, labelled, and nothing it writes counts until a person makes it theirs. It asks the pair one question, drafts reading help, and briefs the guide | It helps the people who check; it does not replace the check |
| 4 | No AI tutor chat and no AI grading for cohort 1, reviewed and kept, with a rule for coming back to the chat | A chat takes questions away from the partner and the page |
| 5 | Yellow means only the guide and "now"; blue only members; red only live; green goes | Yellow is in five places today and stopped meaning anything |
| 6 | Each partner writes a line alone before the two open together | People argue more after they commit; no claim that they learn more |
| 7 | Written work shows a chapter title and a one-line claim, never a key like BON-12 | It is a chapter, not a ticket |
| 8 | All time is one thing, a yellow tape measure: the week, the course, the session, the pair's minutes, the ninety seconds | One picture to learn, and it is ours alone |
| 9 | The interface letter is IBM Plex Sans Hebrew; the page stays Frank Ruhl Libre | Set side by side with Rubik, Assistant, Heebo and Noto: the crispest letters and the clearest numbers, and lighter to load |
| 10 | The ground is a cool plaster, not warm paper | Yellow on it reads as light. Every pair of colours was computed |
| 11 | The last step of joining is an empty book with your name on it | The finish is visible from the first minute |
| 12 | Never a verb on one name in Hebrew: "שורה מעדן", not "עדן כתבו" | It guesses nobody's gender and still sounds like Hebrew |
| 13 | Supporters may listen to the closing evening (was post-MVP in `SCOPE.md`) | Finishing in front of people who care is one of the six moments. Listen-only, that evening only, never under 18 |
| 14 | Guides see a pair's lines only once they are open, and the page says so | Rule 12 |
| 15 | Cut: a rehearsal of the ninety seconds, bands on spines, turning books | They did not earn their place |
| 16 | Days and weeks run right to left; a countdown is a tape in its case with digits left to right | 234 Hebrew speakers wanted digits left to right (65 to 91%), and a real tape measure is never mirrored |
| 0 | **The owner approved the screens in `design/next/` as the target** (since moved to HaDaf, `talmud/screens/`) (2026-12-22) | The build starts. Rows 1 to 17 hold unless the owner changes one |
| 18 | We say "one page at a time", never "a page a week" | חכמת הצירוף has five lessons in three weeks, and rule 12. The front page's sentence was changed to match, after the screens were approved |
| 19 | **The Talmud page is out as the direction** (owner, 2026-12-22). Row 0 no longer holds. What we are building is a **school**, and phase 18 redesigns its existing screens | It was one idea, chosen early and never shown beside others. The study is kept as research to draw on |
| 17 | Members are told once how to use AI: let it explain, write your own line first | Fifteen trials: a small gain on average, which lasts when AI explains and fades when it writes |

## Lessons in Hebrew only (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | Anything that needs "the lesson" reads the Hebrew page, and the English one only when that is all there is | The desk publishes Hebrew only, and everything used to look for the English copy: no planned session, no video room, no questions, no live updates on a course made at the desk |

## The Path (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | The Path leads, built on TUMO; The Case and The Building are not built, their best parts come inside it | Owner, 2026-12-22: TUMO is the closest to what we are doing |
| 2 | No AI in anything a student meets. The owner's course-writing tool stays at the desk | Owner, 2026-12-22 |
| 3 | A try is a portion of a lesson; a workshop is what a lesson makes, with its evenings. Lessons already written work unchanged | Little to rewrite, and little to break |
| 4 | The path is worked out from what happened. Only the order a member chose is stored | One truth; nothing to repair when a lesson or a card changes |
| 5 | A workshop makes its own crew; the home crew stays | Cards, tables and repositories already hang on a crew |
| 6 | Three places instead of five: המסלול, מי כאן, מה שיצרתי | One thing now, the people, and what I made |
| 7 | Sprints, the crew goal and the week's four steps leave the student's view | The workshop has an end, and the path shows the steps better |
| 8 | Built on a branch, switched once, in phase 24, with the owner's yes | Real people are testing `main` |
| 9 | The six open questions have defaults in `PATH.md` section 14 | No session waits for an answer |

## Phase 17 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | Finished means the member's חיבור for that course is published, not that the cohort ended | Never claim what is not so: the record says what this person did |
| 2 | The public shelf is its own choice, apart from the course's library | Showing a work to cohorts is not showing it to the world |
| 3 | Members' lines on a lesson are read by guides and the owner only, as a plain list with a yes/partly/no count, no charts | SCOPE.md keeps analytics dashboards out; the point is to fix the lesson |
| 4 | "לשפר את השיעור" carries the lines in the link into the workbench's "what to change" | One press from what members said to the AI change, the loop no other program closes (`COMPETITIVE.md` change 11) |

## Phase 16 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | The pair, before the finish line | `atlas/COMPETITIVE.md`: the chavruta is Bonim's heart and left no trace; every strong program makes the pair's work visible |
| 2 | One line per pair per discussion question, kept with the lesson, written by either; a member reads only their own pairs' lines, a guide reads all | Small enough to write in a minute; private between the pair and the guide |
| 3 | Lines are read by the server only (lesson page and its stream); no Firestore rule opens them | Rule 2: closed by default |
| 4 | The pair clock ends by itself on every page; the guide's open page also calls everyone back once | Nobody waits for a guide who forgot; the session is never stuck "at tables" |
| 5 | A pair's current or next round counts as "my pair" | Before the cohort starts, the first round is already the pair |
| 6 | The weekly pair time has no notice yet | A scheduled notice needs a worker; Today shows it on the day |
| 7 | The pair clock is the "go to your tables" button with minutes and the pair's Hall table, not breakout rooms in the session | SCOPE.md keeps breakout rooms out |

## The core, around the Path (owner, 2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | A small work goes only between two partners: one question, heard, and a yes. No marks, and it does not wait for the guide | Building and explaining every week must not depend on the guide's evenings |
| 2 | It comes only when I have a partner, waits for nothing once handed on, and can be skipped | The path never gets stuck on someone else |
| 3 | Its text is the lesson's `ship`; only the last lesson of a workshop gives the workshop's work | Nothing new for whoever writes courses |
| 4 | The page in an evening shows the lesson's words only: no guide's notes and no pieces | A piece is told, not shown |

| 5 | Every press answers at once, in one place (`src/lib/app/press.ts` and the end of `layout.css`): it sinks and darkens, a circle turns in place of its words while the server works, and a second press does nothing until it is over. A page that takes more than a moment shows a stop travelling along a piece of path (`Loading.svelte`) | The owner pressed several times because nothing answered, then asked for a sign that moves |
| 7 | The board opens with what waits for me: sent back, explain, hear, read, then what I am building. The stages are stops on a line, a finished work wears its field. A small work shows to the crew that it is there, not its words | The board is reached from the path's goal now, so it answers the same question: what now |
| 6 | The full lesson page wears its field's colour and shows its tries as circles; each portion leads into its try | It is the same stop as on the path, read whole |

| 8 | Lessons are kept in the server's memory (`kept-lessons.ts`): dropped at once when a command writes the course, checked after a minute for anything written elsewhere | Measured on the demo, the path took 3 to 4 seconds: it read every lesson of every course, twice |
| 9 | Every form uses `enhance` from `src/lib/app/enhance.ts`, never `$app/forms` | So its button shows it is working and sends once |

| 10 | In a workshop evening the pairs are made of who came, new each time, and everyone comes back by themselves | Rehearsed 2026-12-22: the fortnight's partner is often not in the workshop, so people sat alone |

**For the owner:** should a small work pay points to either partner? Today it pays none.

## The demo is where we work (owner, 2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | While we build, the one place to use is `bonim-demo`. Staging waits until real people need accounts that last | One place, no key to look after |
| 2 | The browser reaches the demo's database through the app (`src/lib/server/through.ts`): only signing in and Firestore's own live calls, never the emulators' "owner" pass. Off everywhere but the demo | Chat, who is here and hands need a live connection, and the emulators answer inside the container only |
| 3 | Files go to the demo server's disk, up to 300 MB, oldest first out | No room for the Storage emulator in 512 MB |
| 4 | Without LiveKit keys the demo says there is no sound, instead of trying | It is true |

Everything in the demo is made up, anyone can be anyone there, and it starts over at each restart: nothing private goes in.

## Phase 24 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | A guest has no account: a random number for the browser, a first name they type, and a scrambled mark of their address for the limit | One press from a link to the works |
| 2 | A work stands in a night only by its maker's yes, given for that night, and can be taken off at any moment | A night is not the public shelf |
| 3 | Before a night opens and after it ends a guest sees only when it is | "רק בזמן הערב" has to be true |
| 4 | Questions reach the maker as a notice; lines do not | A phone should not ring for each kind word |
| 5 | Not planned for cohorts under 18 | `IN_YOUR_CORNER.md` says what must be true first |
| 6 | The front page shows works from the public shelf; with none, what the courses make, drawn as what is ahead | Nothing is claimed that is not so |
| 7 | Guests are counted in the server's memory, and one night is followed once for everyone; limits are for each guest, wider for an address, and room is kept for each work | One person should not be able to fill or stop a night. With more than one server running, the count would be each server's own |
| 8 | No link to GitHub in a night | It shows more than "the work and your first name" |
| 9 | The older screens took the new colours, type and shapes through the shared names, and kept their layout | One look now; a new layout for the board or the reading page is work of its own |

**To check before a real night:** that the address the live site sees is really the visitor's (`cf-connecting-ip`, as already noted for applications). If not, the limit for an address does not hold.

## Phase 23 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | The hand is a tab on the edge of the page only while a guide is walking around; on Who is here it is always there | A hand nobody is there to see helps no one |
| 2 | A hand carries its table: the stop's, or an open one | The guide sits where the person is |
| 3 | The guide opens an evening to listeners, per evening; the team is told on their screen. A listener publishes nothing, gets no chat, no pieces, no points | "אם המנחה אישר", and nobody should be heard without knowing |
| 4 | Usual hours are counted when someone opens Who is here, once an hour, with no names | No timer to run; the count needs only that someone was in |
| 5 | With no voice server, "לשבת" still opens the same try | Being at the same thing is most of it |
| 6 | The stop to fix is where two or more stand now, with what members wrote about its lesson | Nothing is measured about time |
| 7 | Reports and applications also show as rows in "מחכים לך" | Behind a button they could be missed |

**For the owner:** someone who listens to an open evening also sees the draft on the table and its notes, as in `people.png` ("חי עכשיו, העבודה של טל"). Its writer showed it to the team. Is that right, or should a listener only hear?

**Before under 18 opens:** a live evening still needs the rule that no adult is alone with one member; opening it to listeners is refused there already.

## Phase 22 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | Built before the real evening was held | The owner said to keep building; what breaks in the evening is fixed when it is known |
| 2 | A voice stands at the last try of the work's lesson | A work belongs to a lesson, and a voice needs one stop |
| 3 | The speaker sees how many a voice helped, never who | A thank you should not be a list of listeners |
| 4 | A voice is asked for anew each time and never kept by the browser | Taking it down has to work at once |
| 5 | Explain names everyone who can hear: who asked, the reader, guides, and members at the level that hears explanations | The picture says "גל והמנחה", which is not the whole truth (rule 12) |
| 6 | A work's small picture is drawn from the work: its table's numbers, or its lines | Nothing invented, and no upload to ask for |
| 7 | `/me` leads to `/made`; its settings are at `/made/more` | One place for what is mine |

**For the owner:** should "זה עזר לי" pay the speaker a point for helping? Today it pays none.

**Audit of phase 21, fixed here:** a guide's note on a piece is refused and never sent; leaving a seat also leaves the room; a hidden draft leaves the table; a removed member's seat and pieces are freed; evenings no longer reach people outside the team through the path, a supporter's page, catching up or an old recording link. **Left as it was:** a card given back keeps its text for whoever takes it next. **Before under 18 opens:** an evening needs the rule that no adult is alone with one member.

## Phase 21 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | The pieces are written in the workshop's lesson (`::: part`), and lifted out of every lesson view, print and stream | One file per lesson; a piece must not be found by reading around it |
| 2 | A workshop's team is a crew of its own (`w-…`), and a member's workshops are on `Member.seats` | Cards, talk and tables already hang on a crew; the home crew stays |
| 3 | A workshop's evening is its team's: others are not told it began, do not see it on the lesson, and cannot enter or hear it | "כל מי שבסדנה יכול לשמוע" has to be true |
| 4 | Leaving: an untouched card disappears, one with work in it stays the writer's; the team gets the line as a notice | Nothing made is lost |
| 5 | A draft is the writer's until they press "להראות את הטיוטה לצוות" or hand it in; only then can it be noted on or put on the table | As on the board, where a draft is its writer's |
| 6 | "Everyone sees the same place" is a line the guide or the writer points at | Works on a phone and a computer of different sizes |
| 7 | Approving and explaining open today's card on the board | `prompts/21`: "as they are"; the new Explain screen is phase 22 |
| 8 | "Who is in the room" counts whoever has the evening's page open, with or without sound | An evening can be followed on a weak connection |

## Phase 20 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | Finishing a try does **not** write the pair's shared line, though `prompts/20` asked for it | The old lesson page shows that line to the partner at once, and the screen promises "only after yours". The sentence is kept in `Reading.tries` |
| 2 | Only the one who wrote a pair's line on the lesson page has finished that try | Replaces phase 19, choice 3 |
| 3 | A `guess` sends neither the right answer nor `still` before a person answers | Someone who commits should not find the answer in the page |
| 4 | `curve` takes a formula, read by a small parser and never run as code | One tool serves every subject without a program for each |
| 5 | "Who is here" at a try uses the lesson's own address with its portion | The hall and the path already read it; no new rule |
| 6 | The rest of the portion is read under the button, as in `try.png` | One idea first |
| 7 | The wheel of letters stays beside its own lesson, outside the five tools | It is one course's tool (`prompts/20`, step 8) |
| 8 | Physics, programming and history are one-lesson sample courses, written with AI | Each tool needs a real try in another subject. The owner reads them before anyone is taught from them |

## Phase 19 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | A workshop lists lesson **numbers**, not ids | A lesson not written yet has no id |
| 2 | `field` is required in an outline; a course published before this has none and shows in the blue of numbers | The checker can say it; nothing published breaks |
| 3 | A try is done when the pair's line under its question exists, whoever of the two wrote it, or when its lesson is finished | Today a pair keeps one line. Phase 20 gives each person their own sentence (`Reading.tries`) |
| 4 | In Bend, a field pressed comes **first**, so its try becomes "now" (owner: yes, keep it, 2026-12-22). `bend.png` keeps the old "now" and mixes two workshops' stops | `PathChoice` holds an order of whole workshops (section 5), and the path must look the same after saving |
| 5 | Bend says "נדחה: X", never "by a week" | Nothing in the data knows weeks before a workshop has evenings |
| 6 | Three workshops ahead, then one lab as the end of the line | Section 5, rule 3 |
| 7 | The field's name stands beside the minutes on the sheet | Section 7: a colour is never alone. `home.png` does not show it |
| 8 | The third card on a computer is my newest notice; with none, there are two cards | "Who used something of mine" has no data until voices (phase 22) |
| 9 | My partner sees where my path runs and the stops we share: no titles, and nothing that waits for me | Section 6.10 asks for the line; found by the rules-auditor |
| 10 | Lessons still open by week or by the guide; the path shows the titles of those ahead | Default 1 (all open on day one) would change who may read a lesson |
| 11 | Pausing keeps the sheet Today had (from when, whose cards). Without script, one press pauses | "As today" |
| 12 | The week's four steps are gone and the crew goal is only on the board; the pair's time, the ask for phone notices and the quiet list moved to the path | Section 8 |

## Phase 15 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | Sources come from Sefaria, asked by the server only, filled into the text at the desk and stored with the lesson | Reads offline and stays the same; the browser never talks to another site |
| 2 | The block shows the library's own Hebrew name for the reference after filling | The owner sees what was matched; the link then always resolves |
| 3 | In a piece the block word is Hebrew (`::: מקור`); a lesson keeps `::: source` like its other blocks | Members write in Hebrew; the lesson format is the owner's |
| 4 | The parser and the library code read the library's answer field by field, with the older API as a fallback; any odd answer is "not found", and the words can always be pasted | The API could not be checked from here |
| 5 | Sefaria is the text library, not a competitor; competitors are programs that run their own learning (`atlas/COMPETITIVE.md`) | Owner, 2026-12-22 |

## Phase 14 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | Claude Opus 5.6, adaptive thinking, high effort, streamed, with server-side fallbacks on a refusal | The most capable default; a lesson is worth a minute's wait; streaming avoids timeouts on long lessons |
| 2 | The key is `ANTHROPIC_API_KEY` on the server only; the system check shows only whether it is set | Rule 8; the owner sees it from the screen |
| 3 | One press, one answer, checked at once and never published by itself; the source is not stored | The owner reads before members do (PROMPTS.md); storing books is not needed for one cohort |
| 4 | The copy-the-prompt path stays under "or in another AI tool" | Works without a key, and with any AI tool |
| 5 | The change prompt is the fix prompt with the owner's line added, and always carries the checker's problems | One prompt to keep in step with STRUCTURE.md |

## Phase 13 (2026-12-22)

| # | Choice | Why |
|---|---|---|
| 1 | The system check shows names and error codes only; `/api/health` says ok and the release, nothing more, and asks the server at most twice a minute | The owner can diagnose staging from the screen; nothing useful leaks to a stranger |
| 1b | When not ok, `/api/health` also names the core parts that fail (`database:permissionDenied`, `keyFile:missing`) | Staging failed and the owner could not sign in to read Desk → מערכת; codes say nothing a stranger can use |
| 2 | Testing stays light: check, unit tests, one click-through of what changed | Owner, 2026-12-22: no users yet; put the time into functionality |
| 2026-12-22 | **Real courses replace the samples, starting with the owner's Decentralized Investment Banking book.** The book's text is the lesson, whole and in English, with conversation, joint answers and written work around it (owner). A part is a workshop, a chapter a lesson, a section a stop. |
| 2026-12-22 | So: no upper limit of words, a page for reading (`Reading.svelte`), sub-headings, call-outs and closed solutions in the format, answers of up to 4,000 letters for a pair and works of up to 60,000. The five sample courses moved to `courses/samples`: examples of the tools, in no cohort and not at the desk. |
| 2026-12-22 | **All the owner's books except Playwright** (owner): derivatives law, market making, statistical arbitrage, options, buy-side foundations. The way in is kept as tools: `scripts/book/` and the `course-from-book` skill (owner: "we will be doing this a lot"). |
| 2026-12-22 | Formulas are drawn by the browser (MathML, made on the server with KaTeX) and diagrams are pictures made ahead of time: a page sends no script for either. A formula page fetches one font of 270 KB, after its text. |
| 2026-12-22 | Law is a field of its own (`law`, משפט), since a book of regulation is neither economics nor history. |
| 2026-12-22 | One chapter a week, 20 weeks: my reading of the book's own times (2 to 6 hours a chapter, plus exercises). The owner may change it in `course.yaml`. |
| 2026-12-22 | **The courses are shown as posters** (owner): a question and a drawing in thick lines, from the course's own outline. The front page is the shelf |
| 2026-12-22 | Choosing a course puts it on the path, and the path holds only courses chosen or begun. Before, it mixed all of the group's courses |
| 2026-12-22 | A course stands on the shelf only when all of its lessons are written: nobody is asked to join half a course |
| 2026-12-22 | **A group is a cohort with one course, an evening, seats and a door** (owner: "build step 2, joining the groups"). No new kind of thing beside the cohort: everything that works in one works in a group |
| 2026-12-22 | Opening a group plans all of its evenings, so the evening it promises is one that exists |
| 2026-12-23 | **Anyone can sit in the first groups** (owner). A new group's door starts at "כל מי שבא"; the guide can choose another for each group |
| 2026-12-22 | The first letter of a name is shown to strangers only when its owner ticked it. Everyone else is a taken seat |
| 2026-12-22 | Waiting for a course needs an address and no account. It is erased once a letter was written, or when they ask |
| 2026-12-22 | In the line of a full group everyone is told at once and the first to sit has the seat. Holding it for one person would need a clock that runs by itself; the guide can give the seat by hand |
| 2026-12-22 | A calendar follows a secret address, one for each person, because a calendar cannot sign in |
| 2026-12-22 | **What is typed before the app's script arrives is given back, in one place for every form** (`src/app.html` remembers it, `src/lib/app/typed.ts` returns it). On a slow phone the script came after the words and wiped them: 82 of 248 fields across the app lost what was entered. A new form needs nothing of its own |

## Open

| # | Question | Who |
|---|---|---|
| 1 | Settled 2026-12-20: 18 and over, and under 18 with a parent. Left to do: a lawyer's reading of the consent text and staff clearance, and a second cleared guide | Owner |
| 2 | Domain, and a trademark check on the name | Owner |
| 3 | Price and refunds, if any | Owner |
| 4 | Second reviewer once there are more than about 24 members | Owner |
| 5 | Who reads the Hebrew, and who checks the finance and law books | Owner |
| 6 | Hebrew words for two places: Build is "בונים", which is also the network's name (and the course "בונים עם AI"), and Hall is "זאל", a word that belongs to one background | Owner |
| 7 | How long recordings are kept (the privacy draft says: until the guide deletes them, a fixed time before opening to the public) | Owner |
