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

## Assumed by the kit, until the owner says otherwise

| # | Assumption | Change it by |
|---|---|---|
| 1 | The first cohort uses the web address from phase 2, not a laptop | `ARCHITECTURE.md` |
| 2 | LiveKit for video: its cloud first, own server later | Two settings |
| 3 | Recording happens in the guide's browser, without members' cameras | `LIVE_SESSION.md` |
| 4 | No leaderboard of people and no streaks | `POINTS_AND_SCORES.md` |
| 5 | Cohort 1 takes Build with AI, then Playwright. Blockchain follows | `courses/` |
| 6 | Lessons are written in English first, then Hebrew. The interface has both from day one | `course.yaml` |
| 7 | Live sessions are recorded in full, and a member may keep their voice out | `LIVE_SESSION.md` |
| 8 | Words: member, guide, live session, course, lesson, cohort, crew | `DESIGN.md` |
| 9 | Adults and under 18 are in separate cohorts, youngest 13 | `IN_YOUR_CORNER.md` |
| 10 | An 18-and-over cohort may open before the under-18 part is finished | `prompts/09b-in-your-corner.md` |
| 11 | Sizes for planning only: about 12 people in 3 crews | Cohort settings |

## Open

| # | Question | Who |
|---|---|---|
| 1 | Settled 2026-12-20: 18 and over, and under 18 with a parent. Left to do: a lawyer's reading of the consent text and staff clearance, and a second cleared guide | Owner |
| 2 | Domain, and a trademark check on the name | Owner |
| 3 | Price and refunds, if any | Owner |
| 4 | Second reviewer once there are more than about 24 members | Owner |
| 5 | Who reads the Hebrew, and who checks the finance and law books | Owner |
| 6 | Hebrew words for two places: Build is "בונים", which is also the network's name (and the course "בונים עם AI"), and Hall is "זאל", a word that belongs to one background | Owner |
