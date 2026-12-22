# The next generation (phase 18)

**The design is finished (2026-12-22), and nothing of it is built yet.** This page says why and what. The screens are in [`design/next/`](../design/next/README.md): open `index.html` there. How to build it, step by step: [`NEXT_GENERATION_BUILD.md`](NEXT_GENERATION_BUILD.md). The research as a report, with pictures and a mark of how sure we are of each finding: open [`research/index.html`](research/index.html).

![Today, the pair, my book and the shelf](../design/next/png/_front.png)

How to read the marks:

- **(unchecked)**: the source was found by search but its page could not be opened. Every other link was opened and read on 2026-12-22. All notes and links: `research/notes.md`.
- **Checked in code**: a claim about Bonim today, read in the code named beside it. No screenshot was taken yet: the owner moved running and photographing the app to after the design.

---

## 1. Learning in the AI age, here

**Anyone can now get an answer, and a finished-looking piece of work, from a machine.** So neither one proves that a person learned.

- "Written work no longer certifies that a student understands it: a polished analysis now says little about who did the thinking. Oral examinations restore that evidentiary link, but they have never scaled." [NYU study of oral exams held by a voice AI](https://arxiv.org/abs/2603.18221). A machine can now ask the questions and grade the answers for about a dollar an exam, plus a voice subscription. What they cannot do is care about the answer.
- AI risks "creating a gap between the edge of what you can produce and what you can understand." [Recurse Center on AI, July 2025](https://www.recurse.com/blog/191-developing-our-position-on-ai)
- **On average, having AI helps people learn a little.** Fifteen randomized trials gave learners AI and then tested them without it. In the newest, 211 students scored 7 points higher right away and 4 points higher a week later. Across the 14 others the average gain was 0.19 standard deviations; good human tutoring programs give about 0.29. [Contractor and Reyes, July 2026](https://arxiv.org/abs/2607.08849)
- **It depends on who does the thinking.** In that trial the gain lasted for students who asked AI to explain, and faded for those who let it write. In four of six other trials, steering people toward the first kind of use raised their later scores. And 52 engineers who learned a new library with AI scored 50% on the quiz, against 67% by hand. [Anthropic, January 2026](https://www.anthropic.com/research/AI-assistance-coding-skills)
- **AI also helped when it helped the human beside the learner.** With 900 tutors and 1,800 students, students of tutors with an AI helper mastered topics 4 points more often, and 9 points more where the tutor had been rated lower, because the tutors asked more and told less. It cost about $20 a tutor a year. [Tutor CoPilot](https://arxiv.org/abs/2410.03017)

So Bonim should not be afraid of AI, and should say one thing about it early: **let it explain; write your own line first.**

**What is scarce now**, and what Bonim makes:

1. a person who can read a source closely;
2. a partner who pushes back;
3. something real, made with any tool;
4. the ability to explain it without help;
5. people who care that it exists.

**The human check is the product.** AI is welcome in every tool around it. It may prepare, ask and point. It never certifies, and it never stands between two people.

### The limits in SCOPE.md, reviewed

| Limit | Verdict | Why |
|---|---|---|
| No AI tutor chat | **Stays out for cohort 1, with a rule for coming back** | Not because AI harms learning: on average it helps a little (above), and members may use any chat they like. Inside the lesson, a chat pulls the question away from the partner and the page, where it stays for the next cohort. After cohort 1, count the questions still unanswered after 24 hours. If more than a third, add one pencil line that points to where in the lesson or source to look. It points; it does not answer |
| No automatic AI grading | **Stays out** | Nobody wants to be proud in front of a machine. The check is the thing people come for |
| (new) AI as a pencil | **Comes in** | Section 4. It helps the guide and the pair, it is always visible as a machine's, and nothing it writes counts until a person makes it theirs |
| Breakout rooms inside the live session | **Already crossed by phase 16, and right** | The pair segment is the best part of the session. The design makes it the centre |
| Direct messages, leaderboards, streaks, certificates, plug-ins, themes, dashboards | **Stay out** | Nothing in the study gave a reason to bring them in |
| The word "academy" | **A better word: בית מלאכה** | Section 3 |

---

## 2. What we borrow, and from whom

| The move | From | What it becomes in Bonim |
|---|---|---|
| The common page in the middle, each voice in its own place around it | [The Vilna Shas](https://en.wikipedia.org/wiki/Vilna_Edition_Shas): Gemara in the centre, Rashi on the inner side, Tosafot on the outer | **הדף שלנו**: the lesson after the session, with the guide inside and the members outside |
| Sentences set line by line by their meaning, a page "that does not encourage habit and hurry" | [The Koren siddur](https://en.wikipedia.org/wiki/Koren_Siddur) | Sources are set in sense lines, larger than the lesson text |
| Commit alone, then argue | [Peer Instruction, a review](https://pmc.ncbi.nlm.nih.gov/articles/PMC4353089/). Committing first gives more time spent arguing. It reports no learning gain from that step alone, and we should not claim one | **שורה, ואז שתיים, ואז אחת** |
| Voice only for talking in twos | [Tomprou and others, 2021](https://pmc.ncbi.nlm.nih.gov/articles/PMC7971580): video did not help groups, and pairs without it took turns better | The pair's room opens with sound only. A picture is one tap away |
| AI that provokes and does not finish the work, "less like chat and more like notations" | [Sarkar, AI as a provocateur](https://arxiv.org/abs/2411.02263). It also warns that constant criticism wears people out | **קושיה**: one question, once, only after the pair has written its own line |
| One dissenting question in a group helps the quieter side | [AI as devil's advocate, 48 people](https://arxiv.org/html/2503.14263v1). It also says to keep it rare | The same קושיה, one for a discussion |
| Your words look normal, the machine's look different, and you say which is which | [iA Writer Authorship](https://ia.net/writer/support/editor/authorship) | The pencil: grey and dashed, never black. The colophon of each חיבור says what AI did |
| Follow the presenter, with a few seconds to say "not now", and no screen to share on a slow line | [Figma spotlight](https://help.figma.com/hc/en-us/articles/360040322673) | The page follows the guide, and a member can stay where they are. Bonim already follows; the design makes it quieter and easier to refuse |
| Hang the work up weeks before the defence | [KTH, spikning](https://www.kth.se/biblioteket/publicera-analysera/vagledning-for-publicering/spika-avhandling/om-att-spika-avhandling-1.854781): the thesis goes public at least three weeks before, and a copy hangs on the thesis tree | The works hang on **הקיר** for a week or more before the closing evening |
| Finishing means promising to come back | [Hadran](https://en.wikipedia.org/wiki/Hadran_(Talmud)): "we have returned to you… you won't forget us and we won't forget you" | **הסיום**, and the next cohort begins inside it |
| A knock ends the time, whoever is speaking | The Dutch defence, "hora est" (unchecked) | A wooden knock ends the pair's time and each three minutes at the closing evening |
| Letters by respected readers printed at the front of the book | Haskamot, in Hebrew books since the late 1400s (unchecked) | The partner and the guide sign each chapter at its head, in one sentence each |
| A chapter is a card with a title and one line; the order of the cards is the order of the book | Scrivener's corkboard (unchecked) | The card's face in Build: a chapter title and a one-line claim, never "BON-12" |
| The author holds the real book for the first time at the party | 826 Valencia (unchecked) | The printed חיבור is ready for the closing evening, if it can be printed in time |
| Make something every week, show it, and do not fall in love with the format | [Socratica](https://uwaterloo.ca/news/igniting-spark-inside-socraticas-creative-community): "We're not married to a format. We're married to what works." | The week, and a check after cohort 1 of what to drop |
| Shared texts are common ground for a culture; doing the real thing comes first | [Matuschak, How might we learn?](https://andymatuschak.org/hmwl/) | One page for the whole room, and a chapter each week, before any exercise |
| Four small rules that make pairing safe | [Recurse social rules](https://www.recurse.com/social-rules) | Already in the Hall, in our words (phase 16) |
| "Don't compete for attention you haven't earned." "Structure should be felt not seen." | [Linear, March 2026](https://linear.app/now/behind-the-latest-design-refresh) | The frame goes quiet. Only the page and "now" are strong |
| Technology that "informs but doesn't demand our focus" | [Calm technology](https://en.wikipedia.org/wiki/Calm_technology) | Presence and time live at the edge: a name, a tick on the tape |
| Flip progress in Hebrew, never the digits. Hebrew can look small beside Latin capitals | [Apple, right to left](https://developer.apple.com/design/human-interface-guidelines/right-to-left) | Days, weeks and the parts of a session run right to left; the time left is a tape in its case, with its digits left to right. Latin inside Hebrew is set a little smaller |
| No italics in Hebrew; bold for weight; niqqud may need a larger size | [W3C, Hebrew layout](https://www.w3.org/International/hlreq) | The type rules in section 5 |
| Letters drawn from the first Hebrew prints of Venice | [Frank-Rühl](https://en.wikipedia.org/wiki/Frank-R%C3%BChl) | It stays the page's face: it is already the right one |

---

## 3. The concept

### The idea in two sentences

> אל תקרי **בניך** אלא **בוניך**. ([ברכות סד ע"א](https://he.wikisource.org/wiki/ברכות_סד_א))

The name of the network is already a teaching about learning: read not "your children" but "your builders". The second half is the old name for work with a mind behind it, **מלאכת מחשבת**: work "accompanied by knowledge, intention and thought" ([Etzion](https://www.etzion.org.il/he/מלאכת-מחשבת-–-מבוא-ב-איכות-המעשה-במלאכת-מחשבת)). That is Bonim's rule for the AI age, said long ago: use any tool, and the work is yours when there is thought behind it. You show that by explaining it without help.

### The word for it, inside the product: בית מלאכה

A house of craft. "בונים: בית מלאכה למחשבה". It says making, it says a room with people and tools in it, and it is ordinary Hebrew that assumes nothing about who comes. Weighed and left: בית מדרש (belongs to one world, rule 11), בית היוצר, אקדמיה (says the thing we are replacing). It is not for marketing until the owner says so (rule 10).

### One page a stranger understands

> **דף אחד ביחד, ספר אחד משלך.**
>
> Twelve people take one course. Every week they read **one page** together: a source in the middle, the guide's notes on one side, their own questions on the other. They read it in **pairs**, out loud, and each pair leaves one line on it. Then each person makes something from it, with any tool they like, AI included, and explains it for ninety seconds without help. What they made becomes a chapter. After the last week every one of them has written **a book**, and one evening they stand up and show it to people who care.
>
> The page stays, with their names on it. The next twelve start from there.

### Four nouns, and nothing else

| Noun | It is | Its place |
|---|---|---|
| **שבוע** | what I do now | היום |
| **דף** | what we read together | לומדים |
| **זוג** | who I read it with | האולם |
| **ספר** | what I make, a chapter at a time | בנייה holds this week's chapter, אני holds the book |

Each place holds one object. A thing that is not a week, a page, a pair or a book is folded away or cut.

### The six signature moments

1. **הדף שהחדר קורא.** Everybody has the page open and it follows the guide. A highlighter sweeps right to left over the paragraph being read. The text is the stage and the guide's picture is small. A member marks the exact words and asks about them. On a weak line the page is the same page.
2. **שורה, ואז שתיים, ואז אחת.** At the discussion question each partner writes one line alone, sealed. When both are in, they open together. The two talk, sound only. Then they write one line for both: "אמרנו" and "נשאר פתוח". Only then, if they want, the pencil asks one קושיה.
3. **הדף שלנו.** After the session the lesson closes into a page like a page of Talmud: the source in the middle, the guide on the inner side, the members' questions and the pairs' lines on the outer side, with names. It prints. The course's pages are a volume the cohort wrote around the text.
4. **תשעים שניות.** Your own lines on the screen, a tape running out, your voice, no help. Every week.
5. **הספר שגדל.** The last step of joining is an empty book with your name on it. Each chapter binds in when it has been explained, with a sentence from each reader at its head, and the book gets thicker. The last page says who wrote it, who read it, and what AI did.
6. **הסיום.** The works hang on the wall for a week or more. Then one evening: three minutes each, on the page of their own book. A knock ends it, the partner asks first, supporters are in the room. It closes the way a tractate closes, by promising to come back, and the next cohort is announced there.

And one that is quiet: **the course that learns.** A paragraph that changed because of a member says so: "שונה בעקבות שאלה של עדן, מחזור 1".

---

## 4. AI in Bonim: the pencil (העיפרון)

Ink is people's. A machine writes in **pencil**: grey, dashed, always labelled in plain words as written by a computer. Pencil does not count, is not printed and is not quoted until a person goes over it in ink: accepts it, changes it, or answers it.

| # | What it does | For whom | Cohort 1? |
|---|---|---|---|
| 1 | **קושיה.** After the pair's joint line, one hard question on it. It must quote words from the page. The server checks that the quote is really there, word for word, and shows nothing if it is not. The pair answers or leaves it open. The guide sees both | The pair | Build |
| 2 | **Reading help.** Hard words, abbreviations, one plain line, niqqud. Drafted at the desk, approved by the guide, stored with the lesson, so it works offline and costs nothing per reader | Members | Build |
| 3 | **מה עלה השבוע.** Before the session, two or three real disagreements in what members wrote, each with names and a link to its paragraph | The guide | Build |
| 4 | **המראה.** Says back to a writer, in one sentence, what their piece claims. If it is wrong, the piece is not clear yet | The writer | Maybe |
| 5 | A private rehearsal of the ninety seconds | The writer | Later |
| 6 | Passages worth defending, suggested in written work. Today places are suggested only when there is a pull request (checked in code: `src/routes/build/Explain.svelte`) | The guide | Maybe |

**Why 1 to 3 first:** they put the machine behind the guide and after the pair. It asks or explains and never writes for anyone, which is the kind of use that lasted in the trials.

**What it needs, honestly:**

- **Members' words leave the building.** Roles 1, 3 and 4 send them to an AI company, which may keep them for up to 30 days. The privacy page must say so before the switch is on. It is one switch at the desk, off until the owner turns it on, and never on for members under 18 without both yeses (rules 12 and 13). Names are never sent: the server sends A and B and puts the names back.
- **It costs little.** With the model set in `src/lib/server/ai.ts` at its list price of 2026-12-10 ($4 per million tokens in, $20 out), a lesson for 12 members is about **$0.90**, and a five-lesson course about **$4.50**. This is an estimate from guessed text lengths, not a measurement:

  | | Calls a lesson | Tokens each, in and out | A lesson |
  |---|---|---|---|
  | קושיה | 24 (6 pairs, 4 questions) | 2,500 and 1,000 | $0.72 |
  | Reading help, once at the desk | 1 | 6,000 and 4,000 | $0.10 |
  | מה עלה השבוע | 1 | 10,000 and 2,000 | $0.08 |

- **It can fail quietly.** No key, an error, or a quote that is not in the text: nothing appears, and the pair goes on. A missing pencil line is not an error.
- **It has a way out.** Under every קושיה there is "לא לעניין". If a third of them get it, the owner turns role 1 off.

---

## 5. The design system, version 2

### What is wrong with today's look (checked in code)

- Everything is a white card with a shadow and round chips, so nothing stands out.
- Yellow is the rail, the hero, "now", the Explain stage and the points at once, so it stopped meaning anything.
- Every heading is weight 900.
- "לשאול" repeats under every paragraph on the phone.
- In the live session the video sits above the text on the phone.
- The book, the reason for the whole course, is a form that stays empty until the first card ships.
- The desk is twelve sections one under another.
- The front page tells, and does not show.

### The idea: tools on a desk

A page, and the few tools people use on it. Each tool has one owner and one meaning.

| Tool | Means | How it looks |
|---|---|---|
| **Print** (black) | The text, and what is final | The page itself |
| **Highlighter** (yellow) | The guide, and "now" | A stroke behind the words, not a box. It sweeps right to left |
| **Pen** (blue) | Members | A blue underline on quoted words, blue names, the pairs' lines |
| **Pencil** (graphite) | AI, provisional | Grey, dashed, labelled |
| **Red** | Live and recording only | A dot and a word |

Green goes. "Done" is a filled ink mark. Colour is never the only signal: a word always goes with it.

### Colour, computed

| | Day | Night |
|---|---|---|
| Ground: a cool plaster wall, so yellow reads as light and not as dirt | `#ECEEEE` | `#14161A` |
| Paper | `#FFFFFF` | `#1D2025` |
| Ink | `#14161A` | `#ECEAE4` |
| Muted | `#575D65` | `#A5AAB0` |
| Tape and short marks | `#FFCE1F` | `#FFCE1F` |
| Highlighter behind text | `#FFE37A` | `#4F4000` |
| Pen | `#2437D6` | `#A6B0FF` |
| Pencil | `#5A6068` | `#A9AEB5` |
| Red | `#C2221A` | `#FF8378` |

Every pair of text and surface is 4.5:1 or more and every edge is 3:1 or more, in both lights; the table is in `design/next/README.md`. An automatic scan (axe, WCAG 2.2 AA) of all 22 pages, phone and computer, day and night, finds no fault. **Yellow on white is only 1.5:1**, so it never stands alone: the tape has ink edges and ticks, and "now" always has the word.

Eight book cloths (night, pine, wine, earth, plum, olive, slate, clay) are the only other colours, and only on books.

### Type, Hebrew first

- **The page: Frank Ruhl Libre**, the variable font. Text at weight 430 by day and 400 by night, titles at 700. 20 px at line height 1.7 on a phone, 21 px at 1.75 on a computer.
- **The interface: IBM Plex Sans Hebrew**, 400 and 600. Chosen by setting the same Hebrew screen in five fonts: its letters are crisp and built like a tool, and its numbers are the clearest. Rubik, today's, looks soft beside it. IBM Plex Mono for code.
- **Lighter than today:** 30 KB of Hebrew letters instead of 36.
- **Scale:** 13, 15, 17, 20, 24, 30, 40. Nothing under 13. Fields are 17, so phones do not zoom.
- Sources in sense lines at 23 px. No italics. Real gershayim (רל״א) wherever the page is drawn, whatever the lesson file has.
- **A note opens with the words it is about**, in bold, then a full stop, as on a page of Talmud. It is a beautiful convention, and it does a job: on paper there is nothing to tap.

### Space and layout

- Flat paper, hairlines, no shadows except on sheets. Paper has corners (2 px); what you press is softer (8 px).
- **Phone:** one column, five places in the bottom bar, which becomes the controls in a live session.
- **Computer:** the rail stays on the right but takes the ground's colour. A short piece of yellow tape marks the place you are in, and your partner's presence sits at its foot.
- The page has margins on every width that can hold them: guide inside, members outside.

### The parts

| Part | What it is | Where |
|---|---|---|
| **`Page`** | One page component with two margins. A reader can mark exact words and ask on them | Lesson, written piece, חיבור, public work |
| **`Tape`** | A yellow tape with black ticks. All time is this one thing. Days, weeks and the parts of a session run right to left. Time left is a tape in its case: digits left to right, and its end moves left as time passes | The week on Today, the course's weeks, the pair's clock, the ninety seconds, the replay |
| **`Spine`** | A book's spine in a cloth colour, chosen when joining. On a shelf all spines have the same width, so it is never a ranking; only its writer sees the book grow thicker with each chapter | Me, the wall, the shelf, the front page |
| **`Sealed`** | A line that is written and closed, and opens with another | The line alone, the pair's opening, a guess before a portion |
| **`Pencil`** | Text by a machine, with accept, change and erase | The pair, the desk, the studio |

Each has its four states, with their words: `design/next/states.html`.

### Motion, sound, touch

Press them yourself in `design/next/moments.html`.

- The highlighter sweeps in 320 ms. Sealed lines open in 240 ms. A chapter binds into the spine in 400 ms. The tape reels back into its case. With reduced motion all of them are instant.
- **One sound:** a wooden double knock when the pairs go out and come back. Made in the browser, can be turned off, and never the only sign.
- Vibration where the phone allows it. It does not on an iPhone's browser (unchecked), so it is never the only sign.

---

## 6. Screen by screen

Every screen has one main action. Each name opens its mockup; the pictures are in `design/next/png/`, phone and computer, day and night.

| Screen | For | The one main action |
|---|---|---|
| [היום](../design/next/today.html) | What do I do now? | The next thing, itself |
| [לומדים](../design/next/learn.html) | Where are we in the course? | Go on reading |
| [The lesson, alone](../design/next/lesson.html) | Read the page before we meet | Mark words and ask |
| [The lesson, live](../design/next/live.html) | Read it together | Follow, or raise a hand |
| [The pair](../design/next/pair.html) | Argue about it | Write my line |
| [הדף שלנו](../design/next/daf.html) | What we made of it together | Read, print |
| [האולם](../design/next/hall.html) | Who is here? | Sit down with my partner |
| [בנייה](../design/next/build.html), [the chapter](../design/next/chapter.html) | This week's chapter | The next of its four steps |
| [מסבירים](../design/next/explain.html) | Show it is mine | Ninety seconds |
| [אני](../design/next/me.html) | My book | Open the book |
| [The published חיבור](../design/next/work.html) | Read what someone made | Read |
| [The desk](../design/next/desk.html), [the guide, live](../design/next/guide-live.html) | Run the cohort | Answer the first thing waiting |
| [The course studio](../design/next/studio.html) | Make a course | The next of its four steps |
| [The front page](../design/next/front.html), [joining](../design/next/join.html) | What is this? | Read a real page; put my name on a book |
| [המדף](../design/next/shelf.html) | What have people made? | Open a book |
| [לצידך](../design/next/corner.html) | How are they doing? | Ask one question at home |
| [הסיום](../design/next/siyum.html) | Show the books | Show my page |

### היום

<img src="../design/next/png/today-390-day.png" width="230" alt="Today on a phone"> <img src="../design/next/png/today-1280-day.png" width="560" alt="Today on a computer">

**Today it is** a yellow hero with a greeting, a weekly time, notices, four steps, a crew bar and Pause (checked in code: `src/routes/today/+page.svelte`).

**New:** the week is a tape, with a window over today and the week's events hanging under it. Below it is **the thing itself**: the page we are about to read, the partner at the table, the question to explain, the chapter that came back. One button. Then, quiet: what waits for me, what comes later, news from people. Points and the crew goal leave this screen, because they are never what to do now. Pause stays, one tap, at the end.

### לומדים

The course runs down the side as a tape, one unit a week. Each finished lesson is a small picture of the page the cohort made of it, with as many yellow and blue lines as there really are, so no two look the same. Tonight's lesson is the only white sheet. At the bottom stands the shelf with twelve places, and one of them already has your colour.

### The lesson, alone

<img src="../design/next/png/lesson-1280-day.png" width="600" alt="The lesson with its margins">

- **Questions hang on exact words**, underlined in blue. Today they hang on a whole paragraph (checked in code: `Question` in `src/lib/domain/types.ts` holds a block id only).
- **On a phone** the marked words and "לשאול" wait at the thumb, above the bar, because the phone's own menu covers the words themselves. The repeated "לשאול" row under every paragraph goes.
- **On a computer** the page has its margins: the guide on the inner side, the members on the outer, each beside its paragraph.
- **At the question for two**, "השורה שלי" is written alone and closed. A pair that cannot meet still argues. A question, or "what I don't understand", counts as a line.

### The lesson, live

<img src="../design/next/png/live-390-day.png" width="230" alt="The live lesson on a phone"> <img src="../design/next/png/live-390-night.png" width="230" alt="The live lesson at night">

The text is the stage. The paragraph being read is highlighted, line by line. The guide is a small round picture. The tape at the top is the run of the session: opening, reading, pairs, what came up, code, close. Phone controls: mic, hand, chat, more, leave. Today the video sits above the text on a phone.

### The pair

<img src="../design/next/png/pair-390-day.png" width="230" alt="The pair on a phone"> <img src="../design/next/png/pair-1280-day.png" width="560" alt="The pair on a computer">

Sealed, open, one line for both, קושיה, knock. The question stays in view all the time. The tape reels into its case as the minutes go. Today there is one shared text box and nobody writes alone first (checked in code: `src/lib/app/lesson/PairLine.svelte`, `src/lib/domain/pairs.ts`).

### הדף שלנו

<img src="../design/next/png/daf-1280-day.png" width="600" alt="The lesson closed as a page of Talmud">

After the session the lesson can be read as one page: the source in the middle, the guide on the inner side, and on the outer side everyone who learned it. On paper and on a wide screen the margins wrap around the text as in the Talmud. A phone shows the printed page in small, then the source large, then each voice on its own side. What a machine wrote is never on it.

A course without an old source works the same way: the middle holds the paragraph the guide marks as the heart of the lesson.

### האולם

First my pair: a table with two seats, seen from above. Then **הקיר**: the chapters the cohort finished this week, hung on nails. Read two and leave one question on each. Then the other tables, then the talk.

### בנייה, and the chapter

My chapter first: its title, its one-line claim, and a tape of four steps that ends in **נכרך** (bound). The crew is second and quieter. The chapter itself opens as a page with margins, the same part as the lesson, and the partner reads and asks there. GitHub appears only for code. A written piece never shows a key like "BON-12"; the key stays in the data.

### מסבירים

<img src="../design/next/png/explain-390-day.png" width="230" alt="Ninety seconds">

The question large, your own words under it, the tape, one round button. The bottom bar steps aside while recording.

### אני

<img src="../design/next/png/me-1280-day.png" width="600" alt="My book, open">

My book lies open from the first week, with blank lines for the chapters still to come. Then the record in three numbers. Points are one line. Settings are folded. Today the book is a link after the record, and it is empty until the first card ships (checked in code: `src/routes/me/+page.svelte`, `src/routes/me/work/+page.svelte`).

### The published חיבור

A cloth cover with a paper label, the one-sentence claim, the chapters. At the head of each chapter the readers sign, one sentence each. The last page says who wrote, who read and what AI did. `card.aiUse` is stored today and is not shown there (checked in code: `src/routes/w/[link]/+page.svelte`).

### The desk

<img src="../design/next/png/desk-1280-day.png" width="600" alt="The guide's desk">

Today it is twelve sections one under another (counted in code). **New:** three parts. **עכשיו**: what waits for an answer, one at a time, with everything needed to answer it. **המפגש הבא**: the run of the session and the pencil's "מה עלה השבוע". **המחזור**: twelve people by five chapters, one mark each, so whoever went quiet is visible at a glance. Everything else is folded under one heading.

**In the live room** the guide has one big button: what comes next in the plan. Moving everyone to another paragraph takes two taps, so a slip of the finger does not move twelve people.

### The course studio

Four steps: מקור, תכנון, שיעור, פרסום. The editor is the real page. What is wrong is said in Hebrew, in the place where it is wrong. What AI wrote stays in pencil until the owner accepts it. What the last cohort did not understand stands in blue beside its paragraph.

### The front page and joining

<img src="../design/next/png/front-1280-day.png" width="600" alt="The front page"> <img src="../design/next/png/join-390-day.png" width="230" alt="The last step of joining">

A visitor sees a page before any explanation, with "דוגמה" on it until a real cohort agrees to show one. Then one week, then "מותר להשתמש בכל AI. ואז מסבירים לבד", then the shelf, empty and honest until the first books. Dates, hours and who guides come from the open cohort, and a line with no data does not appear.

The last step of joining is a book with your name on it and nothing in it.

### המדף, לצידך, הסיום

<img src="../design/next/png/shelf-1280-day.png" width="420" alt="The shelf"> <img src="../design/next/png/siyum-1280-day.png" width="420" alt="The closing evening">

Books standing on a shelf. For someone at home: one chapter, one question, one invitation. And the closing evening: your cover fills the screen, you have three minutes, the knock comes, your partner asks first, and your book goes up beside the others.

---

## 7. Folded into the design

| Open issue | Where it goes |
|---|---|
| Staging cannot read its database | Not a design matter. `/api/health` names the failing part; the fix and the owner's steps go in `RUNBOOK.md`. Technical session |
| The lesson checker speaks English | Studio: Hebrew, beside the line. Messages are in `src/lib/domain/lesson.ts` (`fail(line, …)`) and `src/lib/server/authoring.ts` |
| "BON-12" on a written piece | Build: a chapter title and a one-line claim |
| The closing session on the works | הסיום |
| The week's shelf | הקיר, in the Hall |
| Sources have different licences | Sefer Yetzirah 2:4 comes as public domain; the Tanya text comes as CC-BY-NC. Keep and show version and licence with every source, and check before printing or selling. Checked: `src/lib/server/library.ts` keeps neither today |

---

## 8. Critique

Written after the screens were drawn, against my own work. What it changed is marked **→**.

### Is it true?

- **Other programs.** Every quotation in this document was checked word for word against the saved text of its page. What could not be opened is marked (unchecked) and nothing important rests on it.
- **Bonim today.** Every claim was checked in the code named beside it. No screenshot was taken yet; that comes with the technical work.
- **→ The evidence on AI was one-sided.** The first version quoted only a trial where AI hurt. Fifteen others, read later, show a small average gain. Section 1 now says both, and lesson 1 should tell members how to use AI well.
- **What the evidence does not say.** Committing alone first makes people argue more. No study we opened shows that this step alone makes them learn more. Voice without video helped partners take turns in one study of 99 newly formed pairs in a lab; a chavruta, which goes on for weeks, may be different. We should not sell either as proven.
- **→ The front page** showed a finished page as if a cohort had made it. It now says "דוגמה".
- **→ The desk's pencil** said "one in seven wrote nothing". That is a machine telling on people. It now only says which paragraph got no questions.

### From each person's week

| Who | Better | Worse, or longer | What we did about it |
|---|---|---|---|
| **The owner** | One thing at a time at the desk. Problems in a lesson are said in Hebrew, in place | Printing, invites and reports are one tap further away. Accepting AI text paragraph by paragraph is a new editor to build | → The studio is built in two steps: the page and its problems first, accepting by paragraph later |
| **A guide who joins next year** | One big button says what comes next. The plan of the session makes itself from the lesson | A single tap could move twelve people by mistake | → Tap a paragraph, then "לכאן, כולם" |
| **A new member, cheap phone, weak line** | Text first, lighter letters than today, plain meanings of hard words, pairs by voice only | Writing an opinion before understanding is frightening. Two lines and a joint line on a phone keyboard eat the six minutes | → "אפשר גם שאלה, או מה לא ברור". → The guide sees how many lines are missing and is offered ten minutes |
| **A strong, impatient member** | Can read ahead, seal lines ahead, and gets a hard question back | Waits for a partner to write before seeing anything | A sealed line opens at the latest when the session starts. Two works a week wait on the wall |
| **A supporter** | A real chapter to read and a date to come | Joining a live evening needs a new kind of guest | Guests only listen, only that evening, and the number of guests is always on the screen |
| **A visitor** | Sees the thing itself | A page that looks like Talmud may say "not for me" | The page shown is from the course that is open now. With a course on code, the middle holds code |

### Can everyone use it?

- **Checked by machine:** no fault in contrast, names or roles on 22 pages in 4 versions (axe, WCAG 2.2 AA). **→** Ten small links and buttons were under 44 px and are not any more.
- **→ Right to left.** The first drawings ran every tape right to left, digits too, as Apple's rule for progress suggests. Then we found [a survey of 234 people, nearly all native Hebrew speakers](https://arxiv.org/abs/2101.08070) (Ben-Gurion University, CHI 2021). For anything with digits they wanted left to right: 90% for a slider, 91% for a graph, 87% for a range of years, 69% for a timeline. Only a calendar with Hebrew weekday letters leaned the other way, 54%, which is no clear preference. On the other hand, Hebrew speakers asked to lay out events in order put the earliest on the right ([review](https://pmc.ncbi.nlm.nih.gov/articles/PMC8009816)). So the week keeps its direction, and **the tape in its case was turned around**: 1, 2, 3 from left to right, like any tape measure. **Try both on three people before building everything on them.**
- **Screen readers:** a note comes right after its paragraph. The tape is a picture with a sentence. A countdown speaks at one minute and at ten seconds, not every second. The paragraph being read is announced once, politely.
- **Less motion:** everything happens at once. **→** Found a trap: today's `layout.css` answers "less motion" with a transition of 0.01 ms, which makes anything measured right after a change come out wrong.
- **Drawings:** the lesson's figure has letters about 6 px high on a phone. **→** It comes apart into two halves there, and the studio should warn about small letters in a figure.
- **Not checked:** a real screen reader, a real old phone, real sunlight.

### The language

**→ The first drawings gave one person a plural verb** ("עדן כתבו", "רוני שואלים"). It avoids gender and it sounds wrong. Today's app never does it. Every such line was rewritten around a noun: "שורה מעדן", "שאלה מרוני", "אצל עדן, לקריאה". Rule for the build: never a verb on a single name.

### The rules

| Rule | Verdict |
|---|---|
| 1 One writer, 2 closed by default, 3 pure domain | Hold. A sealed line never leaves the server until it is open. Not even "hidden in the page" |
| 6 The lesson is text | Holds, and is stronger: even live, the text is the stage |
| 8 No secrets | Holds |
| 10 Words | "בית מלאכה" only inside. Not on the front page |
| 11 No assumed member | Holds. The form comes from the Talmud; the words do not. "הדרן" and "הסכמות" are where ideas came from, not words on the screen |
| 12 Never claim what is not so | Two lines in the drawings broke it and were fixed (above). New honest lines: when the guide sees a sealed line, who hears a recording, how many guests are listening |
| 13 Under 18 | Pencil, guests and names on the page stay off for them |
| SCOPE: "Demo night invitations for supporters" was post-MVP | **We break it.** Finishing in front of people who care is one of the six moments. Cost: a listen-only guest pass and its tests |
| SCOPE: "Breakout rooms" | Already crossed by the pair segment, and right |

### Can one person run it, with twelve members?

- **Money:** the same servers. The pencil is about $5 a course (section 4). The closing evening is up to 29 people for 75 minutes, about 2,200 minutes of voice: check the voice plan's limit before that evening (unchecked).
- **What can break at night:** the AI (nothing appears), the voice server (the page goes on), a book's print (it waits for the letters to load). Nothing new runs on a schedule.
- **Cut, because it did not earn its place:** a private rehearsal of the ninety seconds; bands on the spine for each chapter (they crossed the title; the book simply gets thicker); a book that turns in space on the shelf.
- **Later, only if cohort 1 asks:** accepting AI text by paragraph; the mirror that says back what a chapter claims; a pencil line for questions nobody answered.

### Where it would still be behind

- **Proven live sound.** Minerva's Forum has run for years. Ours has not had twelve real phones in it.
- **A real page by a real cohort.** Until February the shelf is empty and the front page shows an example.
- **The first five minutes alone.** A member who joins on a Monday, with nobody there, sees a beautiful empty book. The Hall must have someone in it that day.

---

## 9. What to watch in cohort 1

Few numbers, all counted from what is already stored:

| Question | Sign that it works | If not |
|---|---|---|
| Do pairs argue? | Most pairs leave something under "נשאר פתוח" | Fewer, better questions; more minutes |
| Is the קושיה worth it? | Answered or left open, rarely "לא לעניין" | Turn it off |
| Do people read the wall? | Questions on chapters, not only "read" | Drop the "two a week" |
| Do they finish? | Books on the shelf | Ask those who stopped, and change the week |

---

## Where this stands

| Step | State |
|---|---|
| Research, concept, system, screens, critique | Done, 2026-12-22 |
| The research as a report: [`research/index.html`](research/index.html). Three pictures of other companies' products are only in the owner's private copy, because this repository is public | Done, 2026-12-22 |
| Build hand-off for a lower model: [`NEXT_GENERATION_BUILD.md`](NEXT_GENERATION_BUILD.md) | Done, 2026-12-22 |
| The owner looks at the screens and says yes, no or change | **Approved, 2026-12-22** |
| Photograph today's app, build place by place, staging's database, the guide | **Next**, on lower models |
