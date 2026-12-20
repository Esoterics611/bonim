# Phase 2: doors

**Goal.** The owner sends a link. A student opens it on his phone and is in his cohort two minutes later, at a real web address.

Read: the privacy part of `atlas/ARCHITECTURE.md`, the sign-in and deploy rows of `atlas/REUSE.md`.

## Build

1. Sign in with GitHub or an email link, through Firebase Auth. No passwords. If the same person uses both, join the accounts safely: only after he proves he holds both. The email link must work when opened on a different device from the one that asked.
2. Invites: a teacher makes a link for a cohort and role, with an end date, for one person or many. Store only the hash of the code. Show who used it. Revoke.
3. Joining, four short steps: sign in, name and language, "I am 18 or over" with whether his voice may be recorded in class, and connect GitHub if he came by email. Store that he confirmed 18. Do not ask for a birth date.
4. A public page with what the program is and a short application: name, contact, a link to something he made or 200 words on something he changed his mind about. The teacher accepts, and an invite goes out. Limit how often one visitor can send. Answer the same way whether or not an email is known.
5. **Teach**: people, crews, paid by hand, remove from cohort. Removing ends access at once, everywhere.
6. The first owner is set once by `npm run owner:grant` with an email, never by a form.
7. Email through one small sender with a local version that writes to a folder. Invites and sign-in only.
8. Two cloud projects, staging and production, with a deploy script and GitHub Actions that sign in without stored keys. Write the owner's steps in `atlas/DEPLOY.md`, one click at a time.
9. Deploy to staging.

## Watch for

- Firebase's free plan sends only five sign-in emails a day. On Blaze it is far more. Check the plan before testing with people.
- Firebase Hosting passes only one cookie, named `__session`, to the server. Check the current docs and design the session around that.
- Check that the region offers Cloud Run, Firestore and Storage, **and ask the owner to confirm**, before creating the database.

## Done when

- Two people on two phones join from one invite, one through GitHub and one by email, on staging.
- An expired, revoked or used invite explains itself kindly and lets nobody in.
- Rule tests prove a student cannot read another cohort, change his role, or list users.
- The `rules-auditor` agent has no open findings.

**Not now:** payment, public profiles, sign-in with Google.
