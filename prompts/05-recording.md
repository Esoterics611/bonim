# Phase 5: recording and replay

**Goal.** Every live session is kept. A member who missed it taps a paragraph and hears what was said about it.

Read: the rest of `atlas/LIVE_SESSION.md`. The traps listed there are real. Plan for each before you start.

## Build

1. The recorder in the guide's browser: segments, sound mix by consent, save every 10 seconds, upload in the background, recover after a crash.
2. "Attach a recording" as the fallback, with a control to line up the start.
3. The worker, run as `npm run worker`. Safe to run twice. Failure is shown to the guide with a retry.
4. The player on the page: tap a paragraph to play from it, the page follows, sound only or picture, speeds, remembered place, controls on the phone's lock screen.
5. Jump list for the live session: paragraphs, questions asked aloud, shared screens.
6. Private files: short-lived links from the server, renewed during play.
7. Caught up, as `LIVE_SESSION.md` defines it.
8. Keep sound for offline: one tap saves a lesson's sound and page on the phone.
9. Guide desk: delete a recording, or cut a stretch out. Cutting hides the original and makes new files.
10. The same worker as a Cloud Run job on staging.

## Done when

- A 30-minute test session, with two screen shares and one browser crash, plays from start to end with sound in step.
- Tapping each of five paragraphs starts within two seconds of where the guide was.
- With the guide on headphones, a member who refused recording cannot be heard in the result.
- Nobody outside the cohort can open a file link, and a copied link stops working within the hour.

**Not now:** transcripts, automatic summaries, member cameras in recordings.
