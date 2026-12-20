# Deploy

Two sites, both on Render's free plan, both deployed by Render itself on every push to `main` (`render.yaml`). No keys are stored in GitHub: Render pulls the code.

| Site | Address | What it is |
|---|---|---|
| Staging | https://bonim-staging.onrender.com | The real thing for rehearsals: Firebase project `bonim-staging`, real sign-in, real data |
| Demo | https://bonim-demo.onrender.com | The laptop stage in a container (`demo/Dockerfile`): emulators, the made-up cohort, the black Demo bar. Starts again from the demo cohort on every restart. Never put real people here |

Both sleep after 15 minutes with no visitors. The first visit after that takes about a minute. Open staging a few minutes before anyone joins.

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

## Limits while there is no card (Spark plan)

- Firebase sends **five sign-in emails a day**. Test with GitHub sign-in, or with few people.
- Request ids are not deleted after 7 days: the TTL policy on `ids` needs billing. Run once Blaze is on:
  ```bash
  gcloud firestore fields ttls update expireAt --collection-group=ids --enable-ttl --project bonim-staging
  ```
- No Storage (files, recordings): it needs Blaze.

## When there is a card

Staging moves to Firebase Hosting and Cloud Run (`atlas/DECISIONS.md`). Then a second project for production, a deploy script, and GitHub Actions that sign in to Google with Workload Identity Federation, so no key is stored.
