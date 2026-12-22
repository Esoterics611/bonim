# Building the Path: how to run the sessions

The design is `atlas/PATH.md`; the pictures are in `design/path/`. Six sessions build it, one phase each, in order: `prompts/19` to `prompts/24`.

## For the owner

1. **Answer first, if you want to:** the six defaults in `atlas/PATH.md` section 14. Saying nothing means the defaults.
2. **Open a new session for each phase.** A fresh session has its whole attention for one goal. Do not join two phases in one.
3. **Paste the prompt below for that phase.** Put in the branch the last session ended on. For phase 19 it is already filled in.
4. **Look when it shows you something.** Each phase stops once in the middle with a screen for your yes, and once at the end.
5. **After phase 21, stop and teach.** Run one real workshop evening with two or three friends before phase 22. What breaks there is worth more than the next feature.
6. If a session drifts, write: **back to the goal.**
7. Nothing reaches the people testing now until phase 24 asks you for the switch.

## The prompts

### Phase 19: the line

```text
Get the latest work first:
git fetch origin claude/busy-knuth-u742g4 && git merge FETCH_HEAD
Then read the top of CLAUDE.md, atlas/PATH.md, and prompts/19-the-line.md.

Goal of this session, and nothing else: my own path, worked out from the real data, on the phone and on the computer, in the new look, and I can bend it.

Look at design/path/home.png, bend.png and desktop.png before you draw anything, and match them.
Show me Home on the phone running with the demo cohort before you go on to the rest.
Do not merge to main and do not deploy. When you finish, give me the prompt for phase 20 with the branch filled in.
```

### Phase 20: the try

```text
Get the latest work first:
git fetch origin claude/busy-knuth-u742g4 && git merge FETCH_HEAD
Then read the top of CLAUDE.md, atlas/PATH.md sections 2 to 6.3, and prompts/20-the-try.md.

Goal of this session, and nothing else: one idea on one screen, something in my hands, and it ends when I say it to my partner in one sentence.

Match design/path/try.png. Show me the first try running (the average that lies) before you build the other tools.
Keep the import.meta.env.DEV check on the hands-on tools: they stay off the live site until I approve this screen.
Do not merge to main and do not deploy. When you finish, give me the prompt for phase 21 with the branch filled in.
```

### Phase 21: the workshop

```text
Get the latest work first:
git fetch origin BRANCH-FROM-PHASE-20 && git merge FETCH_HEAD
Then read the top of CLAUDE.md, atlas/PATH.md sections 4, 5 and 6.4 to 6.6, and prompts/21-the-workshop.md.

Goal of this session, and nothing else: a real workshop I can open, seat, run for an evening and finish, where every seat holds a different piece.

Match design/path/workshop.png, piece.png and live.png. Show me the door and my piece before you build the evening.
Run the rules-auditor agent on the pieces: nobody may see a piece that is not theirs before it is told.
Do not merge to main and do not deploy. At the end, write me a one-page plan for one real evening with friends, and stop there.
```

### Phase 22: the proof

```text
Get the latest work first:
git fetch origin BRANCH-FROM-PHASE-21 && git merge FETCH_HEAD
Then read the top of CLAUDE.md, atlas/PATH.md sections 6.7 and 6.8, and prompts/22-the-proof.md.
First fix what broke in our real evening: [WRITE WHAT BROKE, OR "nothing"].

Goal of this session, and nothing else: I explain without notes, the workshop fills with colour, and everything I made stands behind me, ready to share and to print.

Match design/path/explain.png and made.png. Show me What I made with the demo works before the printing.
Do not merge to main and do not deploy. When you finish, give me the prompt for phase 23 with the branch filled in.
```

### Phase 23: the people

```text
Get the latest work first:
git fetch origin BRANCH-FROM-PHASE-22 && git merge FETCH_HEAD
Then read the top of CLAUDE.md, atlas/PATH.md sections 6.9, 6.11 and 9, and prompts/23-the-people.md.

Goal of this session, and nothing else: I always see who is here and can sit beside them, and the guide sees every path and who is waiting.

Match design/path/people.png and desk.png. Show me the guide's desk with the demo cohort before the course workbench.
Do not merge to main and do not deploy. When you finish, give me the prompt for phase 24 with the branch filled in.
```

### Phase 24: the open night, and the switch

```text
Get the latest work first:
git fetch origin BRANCH-FROM-PHASE-23 && git merge FETCH_HEAD
Then read the top of CLAUDE.md, atlas/PATH.md sections 6.12, 7 and 8, and prompts/24-the-open-night.md.

Goal of this session, and nothing else: guests can walk along what we made, a stranger can find us and join, and no old screen is left.

Match design/path/open.png. Show me the open night as a guest before the front page.
Walk every row of the table in atlas/PATH.md section 8 in the running app and tell me honestly which ones are not there yet. Then ask me about the switch to main. Do not switch by yourself.
```

## For the session

- `talmud/` is HaDaf, a separate product. Do not change it, import from it, or take Bonim's design from it.
- Read only what the phase names. `atlas/PATH.md` is long: read the sections in the prompt, and search the rest when you need it.
- **First step of every phase:** copy its workflow table into `atlas/WORKFLOWS.md`, and fill in the state as each row works in the running app.
- Follow the rules in `CLAUDE.md`: one writer, closed by default, the domain is pure, Hebrew only, phone first, the lesson is text.
- **The pictures are the target.** `design/path/*.html` holds the exact sizes, colours and words. Copy measures from there. Do not copy its inline styles into the app: use tokens and parts.
- New parts go in `src/lib/app/path/`, new rules in `src/lib/domain/`. Old screens stay reachable until phase 24.
- If the code disagrees with the design document, say so in one line, choose what keeps the principles in section 2, and write it in `atlas/DECISIONS.md`.
- **Look once, at 390 px and at 1280 px,** in the running app with the demo cohort. Compare side by side with the picture. Fix what is worse.
- End with: check and unit tests pass; WORKFLOWS, PROGRESS (with this branch's name in the first line) and DECISIONS updated; commit; push. Then the owner's report in plain words: what they can now do, how to try it, what was not tried, and the next prompt with the branch filled in.
