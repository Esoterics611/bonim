# Phase 22: the proof

**Goal.** I explain without notes, the workshop fills with colour, and everything I made stands behind me, ready to share and to print.

**Rails.** Say the goal in one line before each step. Look at the picture before drawing. No AI in anything a student meets. No new Playwright tests. `main` is not touched.

**First:** fix what broke in the real evening (the owner's message, and `atlas/GATE_PATH.md`).

Read: `atlas/PATH.md` sections 6.7, 6.8, 7, 11. Look at `design/path/explain.png`, `made.png`. In the code: `src/routes/build/Explain.svelte`, `src/routes/api/explain`, `src/routes/me/`, `src/lib/domain/record.ts`, `work.ts`, `src/routes/print/`, `src/lib/app/record/`.

## Workflows

| # | Who | What | Where |
|---|---|---|---|
| X-M1 | Member | See one question from a real person, press, and speak for up to 90 seconds with a ring | `/path/explain/…` |
| X-M2 | Member | Start again as often as I like, hear it, send it | the same |
| X-M3 | Member | Choose to explain live at a table instead, with a button of the same size | the same |
| X-G1 | Guide | Hear it, and pass it with four marks and a line, ask one more thing, or say "not yet" | Desk → מחכים לך |
| X-M4 | Member | See the capsule fill and my work hang on the path | `/path`, `/made` |
| X-M5 | Member | Leave my voice at the stop: for this cohort, or for later ones too. Take it down at any time | Explain, Made |
| X-M6 | Member | Hear others' voices at a stop, only after I have said my own sentence, and say "זה עזר לי" | the try |
| X-M7 | Member | Walk back along what I made; open a work with its reader, voice, marks and notes | `/made` |
| X-M8 | Member | Share: the public record, my book, the library, the shelf, who is in my corner, all from one place | `/made` → לשתף |
| X-M9 | Member | Print the folding strip, and the book | `/made` → להדפיס |
| X-M10 | Member | Find my level, my points and why, notices, my data and my hours | the bottom of `/made` |

## Steps

1. **Explain,** over the recorder and upload of phase 8. Match `explain.png`. Safari records audio/mp4: keep what phase 8 learned.
2. **Voices.** `leaveVoice`, `removeVoice`, `thankVoice`. The file is served only through the server, after it checks: same cohort, or `keep: 'course'` and the listener takes that course, and the listener has finished that stop. The default is not to leave it. The screen names exactly who can hear.
3. **What I made.** Match `made.png`. Everything comes from data that exists. **Stop and show the owner** with the demo works.
4. **A work's page,** and **לשתף** as one sheet over the existing record, חיבור, library, shelf and corner screens. Move, do not rebuild. Each of those screens gets the new look only if it is one step.
5. **The strip.** A print page: A5 pages in a row, the line running across every fold, each work with its one-line description and its address, the name on the first and the finish on the last. Proof it as a PDF and look at it.
6. The quiet page: level and what it opens, points, notices, my data, my name, my hours. `/me` sends people here.
7. "זה עזר לי" is counted for the speaker and shown on Home. It pays no points in this phase: write the question in `DECISIONS.md` for the owner.

## Not in this phase

Guests, open nights, text made from speech, video.

## Done when

X-M1 to X-M10 work with a real microphone in a real browser. One finished member's path has been printed to PDF, looked at, and the picture shown to the owner. The report says which phones were tried.
