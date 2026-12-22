---
name: phone-check
description: Look at changed screens the way a member sees them. Use before calling any screen finished.
---

1. Run the app with the demo cohort.
2. With `npm run look` (`scripts/look.mjs`: `npm run look -- noam phone home=/path`), save screenshots of each changed screen at 390x844, and 1440x900 where it matters, in Hebrew, to `shots/` (git-ignored). Sign in through the demo bar: `POST /dev/sign-in` with `uid`.
3. Open every image and compare it with the matching file in `design/`.
4. Look for: text cut off or overlapping, sideways scroll, mirrored numbers or code in Hebrew, an unreadable label, a button under 44 px, an empty state that says nothing, a spinner with no words.
5. Load the lesson page once with network throttling at slow 3G. The text must appear before anything else.
6. Fix what you find. Say which screens you looked at.
