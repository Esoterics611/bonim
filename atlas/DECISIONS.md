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
| 2026-12-20 | Cohort 1 is open to people 18 and over. The guide checks it, and the app stores only "allowed". Replaces open question 1. |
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
| 9 | Sizes for planning only: about 12 people in 3 crews | Cohort settings |

## Open

| # | Question | Who |
|---|---|---|
| 1 | Who may join cohort 1. Settle it before the first invitation: if minors may join, recording, private rooms, parents' consent and the AI tools' own age limits all need rules first | Owner |
| 2 | Domain, and a trademark check on the name | Owner |
| 3 | Price and refunds, if any | Owner |
| 4 | Second reviewer once there are more than about 24 members | Owner |
| 5 | Who reads the Hebrew, and who checks the finance and law books | Owner |
| 6 | Hebrew words for two places: Build is "בונים", which is also the network's name (and the course "בונים עם AI"), and Hall is "זאל", a word that belongs to one background | Owner |
