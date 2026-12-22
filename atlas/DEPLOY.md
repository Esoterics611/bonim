# Deploy

Two sites, both on Render's free plan, both deployed by Render itself on every push to `main` (`render.yaml`). No keys are stored in GitHub: Render pulls the code.

| Site | Address | What it is |
|---|---|---|
| Staging | https://bonim-staging.onrender.com | The real thing for rehearsals: Firebase project `bonim-staging`, real sign-in, real data |
| Demo | https://bonim-demo.onrender.com | The laptop stage in a container (`demo/Dockerfile`): emulators, the made-up cohort, the black Demo bar. Starts again from the demo cohort on every restart. Never put real people here |

Both sleep after 15 minutes with no visitors. The first visit after that takes about a minute. Open staging a few minutes before anyone joins.

## Day to day

**The mock site (demo)** needs nothing: https://bonim-demo.onrender.com. Every push to `main` rebuilds it (about 10 minutes). It sleeps after 15 minutes with no visitors, and waking it starts again from the made-up cohort: open it two minutes before a demo, and expect what you made to be gone after a quiet break. Everything in it is made up and anyone can be anyone: nothing private goes in.

**The demo's memory** (measured 2026-12-22, in a box of 512 MB like Render's): with one book the old settings peaked at 492 MB, and with six the database emulator was killed after four pages. `demo/start.sh` runs one process fewer and caps each of the others: six books, six people loading 22 pages each at once, no failures, peak 466 MB. That leaves room for a small book or two, not for another six. Past that: fewer courses in the demo's `BOOKS`, or a larger plan. Real members use staging and production, where the database is not in the container.

**Sound and video in the demo** (about 5 minutes, free):
1. https://cloud.livekit.io → sign up → create a project.
2. The project → Settings → Keys → create a key. It shows a URL (`wss://…`), an API key and a secret.
3. Render → `bonim-demo` → Environment → add `LIVEKIT_URL`, `LIVEKIT_API_KEY` and `LIVEKIT_API_SECRET` → Save. It restarts by itself. Never paste the secret in a chat or commit it.

**Deploy:** a change reaches staging and the demo when it is on `main`. A Claude session can fast-forward `main` when you ask it to deploy.

**Publish a course from the repo to staging:** Desk → קורסים → קורסים בקוד → פרסום מהקוד. The server uses its own key. It publishes the course as it is on `main`, pictures included, and keeps every id. Press it again after each change to the lessons is deployed.

Without the button (or for `owner:grant`), on your own computer, in the `bonim` folder, with `main` pulled:

1. The key, once: Render → `bonim-staging` → **Environment** → **Secret Files** → `firebase-admin.json` → copy its contents into a new file `staging-service-account.json` in the `bonim` folder. Git ignores that name. Never paste it into a chat or commit it.
2. Windows Command Prompt:

   ```bat
   set FIREBASE_PROJECT_ID=bonim-staging
   set GOOGLE_APPLICATION_CREDENTIALS=staging-service-account.json
   npm run course:publish -- chochmat-hatzeruf
   ```

   Mac or Linux:

   ```bash
   FIREBASE_PROJECT_ID=bonim-staging GOOGLE_APPLICATION_CREDENTIALS=staging-service-account.json npm run course:publish -- chochmat-hatzeruf
   ```

   The same two settings work for `npm run owner:grant -- <your email>` (after you sign in on staging once).

A course made at the desk (Courses) needs none of this: it is published on staging the moment you press פרסום.

**Firestore rules and indexes**, after a release that changes `firestore.rules` or `firestore.indexes.json`:

```bash
npx firebase login
npx firebase deploy --only firestore:rules,firestore:indexes --project staging
```

## Once, by hand

### 1. Sign-in on the Firebase project (5 minutes)

1. Open https://console.firebase.google.com/project/bonim-staging/authentication and click **Get started**.
2. **Sign-in method** → **Email/Password** → turn on **Email link (passwordless sign-in)**. Leave the password switch off. **Save**.
3. **Settings** → **Authorized domains** → **Add domain** → `bonim-staging.onrender.com` → **Add**.
4. **Templates** → the pencil → **Template language**: choose Hebrew or English as the default. The app asks Firebase for the member's own language each time.

### 2. GitHub sign-in (5 minutes)

1. Open https://github.com/settings/developers → **New OAuth App**.
2. Name `Bonim staging`. Homepage `https://bonim-staging.onrender.com`. Callback `https://bonim-staging.onrender.com/__/auth/handler`. **Register application**.
3. **Generate a new client secret**. Keep the page open.
4. In Firebase: **Authentication** → **Sign-in method** → **Add new provider** → **GitHub**. Paste the client ID and the secret. **Save**. Ignore the callback address Firebase shows: the app passes `/__/auth/` on to Firebase, so the Render address above is the right one.

### 2b. Google sign-in (3 minutes)

The page offers Google first, because most people have it. Until this is done the button says "הכניסה הזו עוד לא פועלת כאן", and the other two ways work.

1. In Firebase: **Authentication** → **Sign-in method** → **Add new provider** → **Google** → **Enable**. Choose a support email. **Save**.
2. Open https://console.cloud.google.com/apis/credentials (choose the same project) → **Web client (auto created by Google Service)** → **Authorized redirect URIs** → **Add URI** → `https://bonim-staging.onrender.com/__/auth/handler` → **Save**. The app passes `/__/auth/` on to Firebase, as for GitHub.
3. **OAuth consent screen**: name the app, and publish it, or only people on the test list can sign in.

### 3. The demo site

After the push that added `bonim-demo` to `render.yaml`: Render → **Blueprints** → `bonim` → **Sync** if the new service is not there yet. Nothing else: it needs no keys.

### 4. You become the owner

1. Sign in once at https://bonim-staging.onrender.com/sign-in.
2. In a Claude Code session signed in to Google (or on your computer with the key file of `bonim-server`):
   ```bash
   FIREBASE_PROJECT_ID=bonim-staging npm run owner:grant -- your@email
   ```
3. Reload. **Me** → **Guide desk** → **Make a cohort**. Then **Invite** → **Make a link**, and send it however you like.

The course listing is already published (`npm run course:publish -- build-with-ai`, 2026-12-20).

### 5. The board and GitHub (phase 7; 20 minutes, when the first crew starts building)

The board works without any of this: members paste their pull request link on the card, and the reader presses "read and approved". This step makes it move by itself.

1. **An organization for the members' work** (free): https://github.com/account/organizations/new. Call it what you like, e.g. `bonim-crews`.
2. **The crew template**: make a public repository in it called `crew-template`, copy in everything under `templates/crew/` of this repo (README, `CLAUDE.md`, `.github/`), then **Settings → Template repository** ✓.
3. **The GitHub App**: organization **Settings → Developer settings → GitHub Apps → New GitHub App**.
   - Homepage: the staging address. **Webhook URL**: `https://bonim-staging.onrender.com/api/github`. **Webhook secret**: a long random string (keep it for step 5).
   - **Repository permissions**: Administration *read and write* (to make repositories and invite), Contents *read*, Pull requests *read*, Issues *read*, Checks *read*, Metadata *read*. Nothing else.
   - **Subscribe to events**: Create, Push, Pull request, Pull request review, Check suite, Issues.
   - Where can it be installed: *Only on this account*. **Create**.
4. On the App's page: note the **App ID**, **Generate a private key** (a `.pem` file downloads), then **Install App** → your organization → *All repositories*.
5. Render → `bonim-staging` → **Environment**: add `GITHUB_APP_ID`, `GITHUB_APP_PRIVATE_KEY` (the whole `.pem`; newlines may be written as `\n`), `GITHUB_WEBHOOK_SECRET`, `GITHUB_ORG` (e.g. `bonim-crews`) and `GITHUB_TEMPLATE` (e.g. `bonim-crews/crew-template`). Save: Render restarts the site.
6. Desk → Crews → each crew → **ליצור מאגר מהתבנית**. Members who connected GitHub are invited. Or type an existing repository's name and **לקשר מאגר**: then add the webhook on that repository yourself (Settings → Webhooks, the same URL and secret, content type JSON, the events above).

Check: on the App's page, **Advanced → Recent Deliveries** shows each delivery and our answer (200, or 401 for a bad secret).

The branch protection rules of GitHub are not used: our board decides whether a card shipped.

## Limits while there is no card (Spark plan)

- Firebase sends **five sign-in emails a day**. Test with GitHub sign-in, or with few people.
- Request ids are not deleted after 7 days: the TTL policy on `ids` needs billing. Run once Blaze is on:
  ```bash
  gcloud firestore fields ttls update expireAt --collection-group=ids --enable-ttl --project bonim-staging
  ```
- No Storage (files, recordings): it needs Blaze.

## The recording worker (once Blaze is on)

Recordings are made by `npm run worker` on any computer with ffmpeg, or by a Cloud Run job in `me-west1`. In a Claude Code session signed in to Google:

1. Once: a place for the image, and an account for the job that may use Firestore and Storage and nothing else.
   ```bash
   gcloud artifacts repositories create bonim --repository-format=docker --location=me-west1 --project bonim-staging
   gcloud iam service-accounts create bonim-worker --project bonim-staging
   gcloud projects add-iam-policy-binding bonim-staging --member serviceAccount:bonim-worker@bonim-staging.iam.gserviceaccount.com --role roles/datastore.user
   gcloud projects add-iam-policy-binding bonim-staging --member serviceAccount:bonim-worker@bonim-staging.iam.gserviceaccount.com --role roles/storage.objectAdmin
   firebase deploy --only firestore:indexes --project staging
   ```
2. Each time the worker changes: build and deploy the job.
   ```bash
   gcloud builds submit --config worker/cloudbuild.yaml --project bonim-staging
   gcloud run jobs deploy bonim-worker --image me-west1-docker.pkg.dev/bonim-staging/bonim/worker --region me-west1 --project bonim-staging --service-account bonim-worker@bonim-staging.iam.gserviceaccount.com --set-env-vars FIREBASE_PROJECT_ID=bonim-staging --cpu 2 --memory 2Gi --task-timeout 3600 --max-retries 0
   ```
3. Once: run it every five minutes. A run with nothing waiting ends in seconds.
   ```bash
   gcloud scheduler jobs create http bonim-worker --location me-west1 --project bonim-staging --schedule "*/5 * * * *" --http-method POST --uri https://run.googleapis.com/v2/projects/bonim-staging/locations/me-west1/jobs/bonim-worker:run --oauth-service-account-email bonim-worker@bonim-staging.iam.gserviceaccount.com
   ```
   The scheduler's account needs `roles/run.invoker` on the job.
4. On the server (Render now, Cloud Run later), set `FILE_LINK_SECRET` to a long random value. With one server it can be left out; with more than one, every server needs the same.

## When there is a card

Staging moves to Firebase Hosting and Cloud Run (`atlas/DECISIONS.md`). Then a second project for production, a deploy script, and GitHub Actions that sign in to Google with Workload Identity Federation, so no key is stored.
