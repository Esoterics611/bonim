# Phase 4: live session

**Goal.** A guide leads 12 people through a page, live, with no other tool.

Read: `atlas/LIVE_SESSION.md` up to "Recording". Look at `design/before/Main.png` and `LivePhone.png`. Check LiveKit's current docs for its server and browser kits before writing.

## Build in this order

1. **Prove it first.** A bare room with three browsers on the laptop, then two real phones on staging. Stop and report if this does not work well.
2. Room tokens from the server, as the room rules say. `livekit-server --dev` on the laptop, LiveKit Cloud on staging. Moving between them changes only settings.
3. Planned live sessions at the Guide desk: lesson, time, length. Shown in each member's time, stored in Jerusalem time, and correct across the clock change.
4. The room around the page: guide's picture, who is here, who is speaking, chat, controls. The page stays usable if video fails.
5. "Now": the guide clicks a paragraph, and pages follow. Store marks with seconds from the start. Following can be turned off and on.
6. Raise a hand, the queue, giving the floor. Questions written on a paragraph during the session also reach the guide's queue.
7. Screen share by the guide. Allow a member to share.
8. Sound only, small picture limits on phones, and returning by itself after a lost connection.
9. Chat in the session, with pictures and links. Kept with the live session.
10. Attendance from LiveKit's signed webhooks.
11. Before joining: choose microphone and camera, see yourself, hear a test. Clear help when permission was refused, for iPhone and Android.

## Done when

- The browser test with fake devices passes: a guide and two members, one not following.
- By hand, on staging: a computer, an iPhone on mobile data and an Android, ten minutes. Lock the iPhone and come back. Write the results in `PROGRESS.md`, with what you could not test yourself.
- A member cannot enter another cohort's room, share a screen without permission, or keep a token after removal.
- With video blocked completely, the live session still works by sound.

**Not now:** recording, study rooms, blurred backgrounds, reactions.
