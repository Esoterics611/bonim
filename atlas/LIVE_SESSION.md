# Live session and recording

## How a live session runs

1. Fifteen minutes before, the session page says "Opens at 20:00". Members can enter, test sound and read.
2. The guide presses **Go live**. Recording starts with it, and everyone sees "Live, recording".
3. The guide clicks a paragraph to make it "now". Every open page glides there, unless the member has turned following off. One tap turns it back on.
4. A member raises a hand, or writes on the paragraph. The guide sees a queue and gives the floor.
5. The guide may share a screen for code: one window, never the whole screen or the app's own tab, so members' pictures and chat stay out of the recording. While sharing, the guide's view hides members' pictures. It appears in place of the camera, with the page still under it.
6. "Go to your tables" sends crews to their rooms with a countdown, then calls them back.
7. **End session** stops the recording, saves attendance and posts what comes next.

## Room rules

- The server issues a room token after checking the member is active and allowed. Tokens last 10 minutes. LiveKit renews them by itself for people already connected; a page that loads again asks our server again. The server sets what each person may publish.
- Removing someone calls LiveKit's `RemoveParticipant` with `revoke_token_ts`, and the server issues them no new token. On LiveKit Cloud that cancels their tokens at once. On our own server it does not, so a removed member could rejoin for up to 10 minutes: say so if we move ([tokens](https://docs.livekit.io/frontends/reference/tokens-grants/), [participants](https://docs.livekit.io/intro/basics/rooms-participants-tracks/participants/)).
- Live session: members may speak and show a camera. The guide can mute and remove. Only a guide may share a screen, until they allow a member.
- Pair, crew and tables: everyone may do everything. These rooms are never recorded.
- Turn on LiveKit's adaptive stream, simulcast and dynacast. On a phone show at most one large and three small pictures.
- **Sound only** stops receiving all video. It is offered on its own when the connection is poor, and stays on until the member changes it.
- If the connection drops, rejoin without asking. Keep the page usable the whole time.

## Recording: the plan

Record **in the guide's browser**, not on a server. It costs nothing, works on a laptop, gives better quality and records only what we mean to keep.

- Recorded: the guide's camera or shared screen, the guide's microphone, and the voices of members who agreed. Never a member's camera.
- Each member chooses "my voice may be recorded" when joining and can change it in the room. Someone who said no can still speak. They are left out of the recording mix.
- The guide wears headphones. Through speakers, a member's voice can reach the guide's microphone, and echo cancellation is no guarantee. The copy says "left out of the recording mix" and never more than that (rule 12).
- The audio mix is a Web Audio graph. Add and remove members as consent and microphones change.

### Traps

1. **A recorder cannot swap its picture.** Starting or stopping a screen share ends one segment and starts the next. Store each with its start time. The player joins them.
2. **Do not draw onto a canvas to combine pictures.** Browsers slow it down when the guide switches tabs, and the recording freezes.
3. **MP4 from a browser breaks when a shared window is resized.** Record whatever the browser does best, then convert every segment to H.264 MP4 with ffmpeg.
4. **Save every 10 seconds** to the browser's own database first, then upload. After a crash, the page offers to finish the upload. At most 10 seconds are lost.
5. **Request a wake lock** and warn before closing the tab.
6. Supported for the guide: current Chrome or Edge on a computer. Say so on the start button elsewhere.
7. Keep an "Attach a recording" button. If the recorder fails, a file from any recorder still works, and the marks still line up after the guide sets the start.
8. **Remote voices in Web Audio.** Chrome has long been reported to give silence from a remote WebRTC track fed into Web Audio unless the same stream also plays in a (muted) audio element. Prove the mix with two remote voices before building anything on it.
9. Changing the set of tracks stops a recorder ([spec](https://www.w3.org/TR/mediastream-recording/)). That is why trap 1 makes segments.

### The worker

For each segment: 720p and 480p H.264 MP4 that can start before fully loaded, a mono sound-only file, true length. Then set `recording.state` to `ready`. Run it as `npm run worker` on the laptop and as a Cloud Run job later. A second run on the same file changes nothing.

## Replay

Marks turn the recording into an index. Tapping a paragraph plays from the first moment it was live. If it was live twice, offer both. As the sound plays, the page follows. Speeds 1, 1.25, 1.5 and 2. It remembers where the member stopped.

## Attendance

LiveKit's signed webhooks say when someone joined and left. `liveSeconds` adds the stretches, without counting two devices twice. LiveKit gives no delivery guarantee for webhooks ([webhooks](https://docs.livekit.io/intro/basics/rooms-participants-tracks/webhooks-events/)), so End session checks attendance against the room's participant list, and the guide can correct it. Present means 75% of the live session. **Caught up** means the replay was played to the end, sound or video, and one question or answer was written on the page, within seven days, not counting paused days. Both count the same.

## Test it

- Domain tests: marks to playback time, across segments and repeated paragraphs.
- Playwright with fake camera and microphone: a guide and two members, one with following off.
- By hand, on real phones: an iPhone on mobile data, an Android on Wi-Fi, the guide sharing a screen. Ten minutes. Lock the iPhone and come back.
