# Design review (2026-12-21)

The owner said the screens look bad. I looked at Today, Learn, the lesson page, Build, the Hall, Me and the desk, as Eden (a member) and Ronnie (the owner), at 390 px and 1440 px, against `design/`. What I found, and what to do, worst first. "Fixed" marks what this session changed.

## What is wrong

1. **Today does not say what to do.** The design (`design/before/Today.png`) is one big sentence in yellow ("We go live at 20:00. After it, you explain BON-14."), one black button, the week's four steps with ticks, the crew goal with a bar, and Pause. The app shows a small title and a plain list. It is the first screen everyone sees. **Fixed** with phase 9: the next step in one sentence and one button, the four steps, the crew goal, Pause.
2. **The desk is a long form dump.** Every form is open at once, one under the other, in one narrow column: about 4,500 px on a phone. Twelve people each with four controls in a row. Nothing says what needs you now. **Fixed:** the desk opens on "needs you now" (waiting for me, who has gone quiet), and the rest is in sections with a bar of section links at the top; forms that make something new are closed behind a button until you need them; people are one tidy row each.
3. **On a computer the content hugs the rail.** Today, Learn, Me and the Hall use a column on the starting side and leave half the screen empty. **Fixed** for Today (two columns) and the desk (two columns: needs you, and the rest); Learn, Me and the Hall: a centred column (suggestion 4).
4. **No clear main action.** Most screens have several buttons of the same weight. The design gives one black button per screen (Join live, Take it) and outlined ones for the rest.
5. **The Demo bar's person picker** is a large white box that looks like part of the app. Laptop and demo only, but it is the first thing the owner sees in a demo. **Fixed:** small and dark, inside the bar.

## Suggestions (done in the design pass, 2026-12-21)

1. **The lesson page on a computer:** the first paragraph's questions run across the top in a narrow middle column, with a wide empty "question about this paragraph" button. The design puts Guide and Members side by side over the text (`design/before/Main.png`). Make that top band two columns, and make the ask button a small outlined one. **Done:** the bands are cards; with no opening note the members' band sits over the text.
2. **Build on a phone:** the stage tabs run off the screen and the next stage peeks in cut. Show the stage count in the tab ("Next 2") and snap the columns so none is cut in half. **Done:** one strip of five stages with the count over each name; the columns snap.
3. **Learn:** the status chips (open, opens on 10 Jan) sit far from the lesson title. Put the chip under the title, and make the whole row a link with a clear arrow. **Done:** chip under the title, the whole row a link with a chevron, weeks as cards.
4. **Centre the reading column** on Learn, Me and the Hall above 1180 px (`margin-inline: auto`, 44rem), as the lesson page does. **Done:** Learn 42rem, Me 46rem, the Hall and Today 64rem, the lesson 44rem.
5. **Empty states** should give the next action ("No session planned. Plan one" with the button), not only a sentence. **Partly:** empty states are cards now; the ones on Build and the desk already carry their button. Others say the sentence only.
6. **Me:** the points block is a list of facts. Put the level and the bar to the next level on top, the lines folded below. **Partly:** every part of Me is a card and the points mix is a clean bar; the level stays in the eyebrow and the points card.
7. **Buttons:** one main (black) per screen, outlined for the rest, quiet text links for "remove". Today some screens have three black ones side by side. **Done** where it showed: Today and the front page have one black button; outlined ones are soft (white, hairline), quiet ones are underlined text.
8. **Numbers and English in Hebrew lines** (BON-14, 30 נקודות) are right, but card keys should always be `dir="ltr"` in a small mono or tabular style, as on the board. **Done:** card keys are `dir="ltr"` and tabular on the board.

## How it is checked now

Each phase ends with screenshots at 390 and 1440 that I look at against `design/` (the `phone-check` skill), and a line in `PROGRESS.md` on what still looks wrong.
