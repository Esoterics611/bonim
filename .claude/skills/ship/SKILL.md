---
name: ship
description: Deploy to staging or production. Use when the owner asks to deploy, release or put it live.
---

1. `npm run check && npm test && npm run e2e` must pass. If not, stop.
2. Ask which place: staging or production. Production always needs a clear yes from the owner for this release.
3. No production deploy within two hours before a live session on the calendar, or during one.
4. Deploy with the project's script. Order: rules and indexes, then the server, then Hosting.
5. Open the address. Sign in as the test member, open a lesson, join a test room. Say what you saw.
6. If it fails, roll back to the last Cloud Run revision first and investigate after.
7. Note the release in `atlas/PROGRESS.md`.
