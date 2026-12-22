# Gate 2: cohort 1 opens

The first real cohort (18 and over, about 12 people) starts. Everything here is done by hand, from the screen where there is one. Under 18 is post-MVP and stays closed (`UNDER_18_OPEN` off).

## Two weeks before

- [ ] What Gate 1 found is fixed (`PROGRESS.md`, Gate 1 row).
- [ ] **Rehearse restoring a backup.** Firestore: Firebase console → Firestore → Disaster recovery → turn on daily backups (needs Blaze). Restore yesterday's into a new database once, open it in the console, and check a cohort and a member are there. Write down how long it took.
- [ ] Staging settings for phase 9: `VAPID_PUBLIC_KEY` and `VAPID_PRIVATE_KEY` in Render (`PROGRESS.md`, "For the owner to do by hand").
- [ ] The course: every lesson of the first four weeks published (Desk → קורסים) and read once on your own phone.
- [ ] A crew repository for each crew (Desk → צוותים → לקשר מאגר), or the GitHub App if it is set up.
- [ ] The network rules (`src/lib/config/network-rules.ts`) are yours, not Claude's draft.

## One week before

- [ ] **Invite everyone**: Desk → הזמנה → one link per person. Send each yourself. Watch Desk → אנשים fill up.
- [ ] Mark who paid (Desk → אנשים → לשנות).
- [ ] Make crews and move people (Desk → צוותים, אנשים → לשנות).
- [ ] Make partners and announce them (Desk → שותפים).
- [ ] Plan the first two live sessions (Desk → מפגשים חיים).
- [ ] **Test each phone**: ask everyone to open Today on their own phone, add the site to the home screen (iPhone: Share → Add to Home Screen), and send you a screenshot of Today. Anyone whose Today is wrong or empty: fix it before day one.
- [ ] Each member turns on "When can you meet" on Me.

## Print week 1

- [ ] Print the first lesson from the page (the browser's print, until phase 10 adds the printed book). One copy for you, one for anyone who asked.

## Plan B if video fails

- [ ] Before the session, put a phone call or WhatsApp group link in the cohort channel (Hall → the cohort's channel), ready to paste.
- [ ] If LiveKit fails: say so in the cohort channel, move to the call, keep the lesson page open and make paragraphs "now" as usual (the page works without video). Record on your computer with any recorder; afterwards attach the file at Desk → הקלטות → לצרף הקלטה.
- [ ] If the site is down: the lesson text is also in `courses/` in the repo; send the link to the file on GitHub.

## Day one

- [ ] Ten minutes before: open the desk on the computer and Today on your phone as yourself.
- [ ] After: write two lines of "what you missed" (Desk → מפגשים שהסתיימו), check "נדמו" on the desk the next week.

## Phone check (two real phones, 10 minutes)

- [ ] One iPhone (Safari, then added to the home screen) and one Android (Chrome).
- [ ] Sign in, open Today, Learn, a lesson, Build, the Hall and a chat, Me. Nothing scrolls sideways; the bar at the bottom clears the home bar.
- [ ] Ask a question on a paragraph; send a chat message; open and close a card.
- [ ] Turn on dark mode on the phone and look at Today and a lesson.
- [ ] Desk → מערכת on staging says עובד for the database.
