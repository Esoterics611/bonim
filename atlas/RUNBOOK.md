# Runbook

When something goes wrong, five steps each. Run each page once on staging before a cohort depends on it (phase 11's "done when"). Screens first; the terminal only where no screen can do it.

The server log is Render → the service → Logs. A broken screen leaves one line there: `{"error":true,"side":"server" or "browser","release":"…","screen":"/hall/[room]",…}`. It names the release and the screen, never a person or what they wrote.

## A live session will not start

1. Desk → מפגשים חיים: is the session there, and did "עולים לשידור" answer? If it refused, the words say why (another session is live, or it is not yours).
2. Open the session yourself on a second device. If video stays black, check LiveKit Cloud's dashboard for the project: over the free minutes, or down.
3. Render → Logs: look for `"screen":"/hall/[room]"` lines from the last minutes. Note the release.
4. Plan B (`GATE_2.md`): tell the cohort in the Hall's cohort channel, and meet on the link you prepared. Record it on your phone and attach it later (step 5 of the next page).
5. After: write in `PROGRESS.md` → Known problems what happened, the release and the time.

## A recording is missing

1. Desk → הקלטות: find the session. "בהכנה" with the note about ffmpeg means the server cannot make it: run `npm run worker` on the laptop against that stage, or move the server where ffmpeg is (`DEPLOY.md`).
2. "לא הצליחה": press "לנסות שוב", or "להכין ממה שהגיע". It makes what it can from the parts that arrived.
3. Parts never arrived (the guide's browser closed early): Desk → הקלטות → לצרף הקלטה, with any file from a phone or other recorder.
4. Line it up: "איפה עליתם לשידור, בתוך הקובץ": play the file, stop where you went live, press "המקום הזה". The marks fall in place.
5. Write the session's "מה פספסתם" lines either way (Desk → הקלטות → מה פספסתם): two lines help more than a missing hour.

## A member is locked out

1. Ask what they see. "The link expired": Desk → הזמנה → a new link for their email, sent by you.
2. They signed in with another email: the invite was for one email only. Make a new one for the email they use.
3. They are in, but see nothing: Desk → אנשים → their row. Not active means they were removed: add them back from the list of people already in the network on the desk (owner).
4. Sign-in emails do not arrive: Firebase console → Authentication → Templates and the authorised domains list; check spam with them.
5. Still stuck: Render → Logs for `"screen":"/sign-in"` or `"/join/[code]"` lines at the time they tried.

## A wrong deploy

1. Render → the service → Events: find the deploy before the bad one.
2. Press "Rollback" on it. The site is back on the old release in about a minute.
3. If the bad release changed Firestore rules or indexes, deploy the old ones from that commit (`DEPLOY.md`, "Firestore rules and indexes").
4. Check the three things that matter: sign-in, a lesson page, the Hall. Then tell the cohort in one line if they saw errors.
5. Fix forward on a branch; write what broke in `PROGRESS.md` → Known problems.

## Restore

1. Firebase console → Firestore → Disaster recovery: daily backups must already be on (Blaze plan; `GATE_2.md`).
2. Restore the backup from before the damage into a **new** database, never over the live one.
3. Open the new database in the console: check the cohort, its members and a few cards.
4. Copy back only what was lost (one cohort, one collection) with the console or a short script; do not swap the whole database while people are using it.
5. Write down how long it took and what was lost between the backup and the damage.

## A worrying report

1. Desk → דיווחים: read the report and what was reported, as it was when sent (kept even if edited or hidden later).
2. If someone may be in danger, act outside the app first: call them, or the people whose job it is.
3. Hide the message or remove the person now if it is clearly needed: Desk → אנשים → לשנות → להוציא. Access closes at once on every device.
4. Answer the reporter on the desk ("התשובה שלך למי שדיווח"): they see it on Me.
5. Talk to the person reported before they come back, and write what you decided in your guide notes.

## Someone asks to delete their data

1. Ask them to download a copy first: Me → עותק של המידע שלי.
2. Desk → אנשים → לשנות → להוציא, in each cohort they are in.
3. Firebase console → Authentication: delete their account. Firestore: delete `users/{uid}` and its notices and push devices, their `private` and `reading` documents, and any `supports` of theirs.
4. Their questions a guide kept stay, without their name; their messages stay for the others in the conversation unless they ask: then delete those too.
5. Tell them it is done, and the date. (A button for this is post-MVP.)

## A parent takes back consent

Post-MVP with everything for under 18 (`SCOPE.md`). No cohort under 18 opens until it is built.

## Is the server set up? (Desk → מערכת)

1. Open Desk → מערכת as the owner. Each line says works, not set, or fails, and what to do.
2. **Database fails**: start with the line under it, the key file. Most often the secret file is gone or from another project.
3. Change the setting in Render (the service → Environment), save, and wait for the restart (about a minute).
4. Press לבדוק שוב. The page asks the server again (it remembers an answer for 30 seconds).
5. For an uptime monitor, point it at `/api/health`: 200 and `"ok":true` when the database answers, 503 when not.
6. **Without signing in**, `/api/health` names what fails. `keyFile:missing` with `database:ENOENT` (staging, 2026-12-22) means the server's key file is not there. Fix: Firebase console → the staging project → Project settings → Service accounts → Generate new private key (or the key of the `bonim-server` account you already have). Then Render → `bonim-staging` → Environment → **Secret Files** → add a file named exactly `firebase-admin.json` with the key's contents → Save. `GOOGLE_APPLICATION_CREDENTIALS` already points at `/etc/secrets/firebase-admin.json`. After the restart, `/api/health` says `"ok":true`.

## Phone notices (התראות בטלפון)

1. On your computer, in the `bonim` folder: `npx web-push generate-vapid-keys`. It prints a public and a private key.
2. In Render → bonim-staging → Environment, add `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` with those values. Never put them in the repo.
3. Save; the server restarts.
4. Desk → מערכת: "התראות בטלפון" says עובד.
5. On your phone: Today → turn on notices when asked, then have someone answer one of your questions. The notice should reach the lock screen. On an iPhone it works only after Share → Add to Home Screen.

## Writing courses with AI (the Claude key)

The desk's Courses page can plan a course and write and change lessons with Claude, on the server. It needs one setting.

1. Get a key from the Claude Console (console.anthropic.com → API keys). Set a monthly spend limit there.
2. Render → bonim-staging → Environment → add `ANTHROPIC_API_KEY` with the key → Save. The service restarts.
3. Desk → מערכת: the line "AI לכתיבת קורסים" says עובד.

The server uses Claude Opus 5.6 at high effort, so a lesson takes a minute or two. Rough cost: a plan or a lesson is well under a dollar; a whole PDF book as the source costs more. That model needs the Console organization's 30-day data retention (the default); under zero data retention, ask for the code to switch to Opus 5.5. If a safety check declines a request, the API answers with another model in the same call. Without the key the buttons say it is not set, and "or in another AI tool" still copies the prompts.
