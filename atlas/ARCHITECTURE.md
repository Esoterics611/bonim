# Architecture

## Stack

Start from the major versions in `reference/chayolei/package.json` and check for newer stable ones once, in phase 1.

| Part | Choice | Why |
|---|---|---|
| App | SvelteKit 2, Svelte 5, TypeScript strict, Tailwind 4 | Small and fast on phones. Chayolei and Vanguard already use it |
| Server | The same app, `adapter-node`, on Cloud Run behind Firebase Hosting | One thing to deploy. Chayolei's scripts already do it |
| Data and live updates | Firestore. Browsers read with listeners | No socket server to run |
| Files | Cloud Storage for Firebase | |
| Sign-in | Firebase Auth: GitHub, or a link by email. No passwords | Every member has GitHub anyway |
| Live video | LiveKit, open source | Runs on your laptop, its cloud, or your own server with the same code |
| Recording work | A worker with ffmpeg. A local script first, a Cloud Run job later | |
| Print | Headless Chrome, as in sefer-forge | |
| Tests | Vitest, rules tests on the emulator, Playwright | |

## Shape

```
phone or computer
  |  reads: Firestore listeners (rules decide)
  |  writes: POST /api/command  ->  domain function  ->  Firestore transaction
  |  chat, presence, drafts: straight to Firestore under strict rules
  |  files: upload ticket from the server, then straight to Storage
  |  video: token from the server, then straight to LiveKit
GitHub  ->  /api/hooks/github   (signed)  ->  Command as "system"
LiveKit ->  /api/hooks/livekit  (signed)  ->  attendance, room state
```

Firebase Hosting cuts any request at 60 seconds. Uploads and long work never go through the app server.

## Folders

```
src/lib/domain     pure rules: types, commands, engine, points, scores, pause clock, partners
src/lib/server     Firebase Admin, command runner, tokens, hooks, mail
src/lib/i18n       en, he
src/lib/ui         parts that only draw
src/lib/app        parts that read stores
src/lib/config     brand, points, course order
src/routes         today, learn, build, hall, me, teach, join, r (public record), api
courses            lesson sources
worker             recordings, print
```

## Three stages

| Stage | App and data | Video | Use |
|---|---|---|---|
| **Laptop** | Vite and the Firebase emulators, demo cohort | `livekit-server --dev` | Building and testing |
| **Staging** | A second Firebase project, `*.web.app` | LiveKit Cloud free plan | Rehearsals, and the site the Playwright course tests |
| **Production** | The main Firebase project, then your own domain | LiveKit Cloud or your own server | Members |

**Do not run real members on the laptop stage.** Phones refuse the camera on a page without HTTPS, the sign-in emulator has no security, and everything stops when the laptop sleeps. The staging address costs about nothing, works from any phone and takes one command. Phase 2 puts it up.

## Video: why it is separate

Firebase and Cloud Run do not carry live video. LiveKit needs its own server with open UDP ports. The app knows only an address and a key, so moving is a settings change.

Sizes to plan with, checked December 2026. Check again before paying.

- One live session of 13 people for 90 minutes uses 1,170 participant minutes.
- LiveKit Cloud's free plan has 5,000 a month: about four live sessions, with nothing left for study rooms. It stops at the limit.
- The $50 plan has 150,000 a month.
- Your own server: LiveKit on a small compute-optimized machine near Israel. You then also own updates, certificates and bandwidth. Do this when the monthly bill bothers you, not before.

## Storage sizes

A 90-minute recording at 720p is roughly 1 GB, and sound only about 30 MB. Twice a week for eight weeks is about 16 GB. Reading costs more than keeping: 12 members each watching both live sessions in full is about 100 GB a month. Offer sound only first, and 480p by default on phones.

## Region

`me-west1` (Tel Aviv) for Cloud Run, Firestore and Storage. Firestore's region is permanent, so confirm in the console that all three are offered there before creating anything. The free Storage allowance covers only three US regions, so expect a few dollars a month.

## Privacy and safety

- Data kept on a member: name, email, GitHub name, language, agreement to the network rules, payment yes or no, work, scores, attendance. whether they are 18 or over, and their supporters. For under 18 also the month they turn 18, a parent's contact and each consent. Nothing more about who they are: no full date of birth, ID number, address, occupation or background.
- Photos lose their location data on the phone before upload, and again on the server.
- Links to private files expire within the hour. Print files carry the member's name. This discourages sharing. It does not stop a screenshot, so do not promise that it does.
- A removed member loses the room, the files and the pages at once.
- A member can ask for a copy or deletion. `npm run person:export` and `person:delete` do it.
- Nightly Firestore export, kept 30 days. Restore is rehearsed once before cohort 1.
