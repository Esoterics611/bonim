# Phase 2: doors

**Goal.** The owner sends a link. Someone opens it on a phone and is in their cohort two minutes later, at a real web address.

Read: the privacy part of `atlas/ARCHITECTURE.md`, the sign-in and deploy rows of `atlas/REUSE.md`.

## Build

1. Sign in with GitHub or an email link, through Firebase Auth. No passwords. If the same person uses both, join the accounts safely: only after they prove they hold both. The email link must work when opened on a different device from the one that asked.
2. Invites: a guide makes a link for a cohort and role, with an end date, for one person or many. Store only the hash of the code. Show who used it. Revoke.
3. Joining, four short steps: sign in, name and language, agree to the network rules and choose whether their voice may be recorded in live sessions, and connect GitHub if they came by email. Ask nothing about who they are. The owner writes the rules in one file, in both languages.
4. A public page with what the network is and a short application: name, contact, a link to something they made, or 200 words on something they want to build. The guide accepts, and an invite goes out. Limit how often one visitor can send. Answer the same way whether or not an email is known.
5. **Guide desk**: people, crews, paid by hand, remove from cohort. Removing ends access at once, everywhere.
6. The first owner is set once by `npm run owner:grant` with an email, never by a form.
7. No email of our own yet (`atlas/DECISIONS.md`). The guide copies an invite link and sends it however they like. Firebase sends the sign-in emails, in the member's language.
8. Two cloud projects, staging and production, with a deploy script and GitHub Actions that sign in without stored keys. Write the owner's steps in `atlas/DEPLOY.md`, one click at a time.
9. Deploy to staging.

## Watch for

- Firebase's free plan sends only five sign-in emails a day. On Blaze it is far more. Check the plan before testing with people.
- Firebase Hosting passes only one cookie, named `__session`, to the server, and it is part of the cache key. Check the current docs and design the session around that.
- GitHub sign-in by redirect needs `authDomain` set to the stage's own address, with a GitHub OAuth app per stage. Try it on Safari on an iPhone first.
- Write our own `gcp-bootstrap.sh` with the region as a required argument. Chayolei's creates Firestore in `nam5`.
- Check that the region offers Cloud Run, Firestore and Storage, **and ask the owner to confirm**, before creating the database.

## Done when

- Two people on two phones join from one invite, one through GitHub and one by email, on staging.
- An expired, revoked or used invite explains itself kindly and lets nobody in.
- Rule tests prove a member cannot read another cohort, change their own role, or list users.
- The `rules-auditor` agent has no open findings.

**Stop before the first real invitation** until the owner has settled open question 1 in `atlas/DECISIONS.md`: who may join, and the rules that follow from it. Testing with the owner's own accounts is fine.

**Not now:** payment, public profiles, sign-in with Google.
