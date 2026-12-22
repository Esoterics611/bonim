# Try it on your computer

A step-by-step guide to installing Bonim on your own computer and walking through phases 1 to 6, screen by screen. For phases 7 to 12 and the design pass, the steps for each workflow (screen and button) are in `atlas/WORKFLOWS.md`.

Everything runs on your machine. Sign-in, data and files use the Firebase emulators, so you need no cloud account and nothing goes online. The data is made up, and it starts fresh every time you start the app.

**On Windows with Command Prompt?** Follow section 0 and then go to section 5. **On Mac or Linux?** Start at section 1.

---

## 0. Windows, from Command Prompt, step by step

You do everything in Command Prompt (press the Windows key, type `cmd`, press Enter). Each grey box is one command: copy it, paste it into the window, press Enter, and wait until it finishes.

### 0.1 Install the tools (once)

```bat
winget install -e --id Git.Git
```

```bat
winget install -e --id OpenJS.NodeJS.LTS
```

```bat
winget install -e --id EclipseAdoptium.Temurin.25.JDK
```

If `winget` is not found, install these from their websites instead: Git from git-scm.com, Node 24 or newer from nodejs.org, and Java 25 from adoptium.net. In the Java installer, turn on "Add to PATH" and "Set JAVA_HOME".

**Close Command Prompt and open a new one.** Otherwise the new tools are not found. Then check them:

```bat
node -v
```

```bat
java -version
```

```bat
git --version
```

You need Node v24.12 or higher, and Java 25 or higher.

### 0.2 Get the code (once)

A new Command Prompt starts in your home folder, `C:\Users\<your name>`. Clone the repository there:

```bat
git clone https://github.com/Esoterics611/bonim.git
```

The repository is private, so a GitHub sign-in window opens. Sign in with the GitHub account that owns `Esoterics611/bonim`. This makes the folder `C:\Users\<your name>\bonim`.

**Already have a `bonim` folder?** For example, the one Claude Code desktop opened. Then don't clone again: use that folder in the next steps.

Go into the folder:

```bat
cd bonim
```

**This folder is where every `npm` command runs**: the one with `package.json` in it. Check with:

```bat
dir package.json
```

Switch to the branch with the latest work:

```bat
git checkout claude/jolly-knuth-biyldv
```

Install the app's packages (a few minutes the first time):

```bat
npm install
```

### 0.3 Sound for live sessions and tables (optional, once)

1. Download https://github.com/livekit/livekit/releases/download/v1.14.1/livekit_1.14.1_windows_amd64.zip
2. Unzip it to `C:\livekit`, so that you have `C:\livekit\livekit-server.exe`.

Without it, everything works except voice and pictures.

### 0.4 Start it (every time)

Open Command Prompt, then go into the folder:

```bat
cd bonim
```

If you set up sound in 0.3, tell the app where LiveKit is (in this same window, each time):

```bat
set LIVEKIT_SERVER=C:\livekit\livekit-server.exe
```

Start the app:

```bat
npm run dev
```

The first start downloads the emulators, which takes about a minute. If Windows asks whether Java or Node may use the network, either answer works, because everything stays on your computer.

When it prints an address, open **http://localhost:5173** in Chrome or Edge. **Leave the Command Prompt window open** while you use the app. To stop, click in that window and press `Ctrl+C`.

To get the newest work later, stop the app first, then run these in the `bonim` folder:

```bat
git pull
```

```bat
npm install
```

```bat
npm run dev
```

Now go to section 5.

Windows was not tested by the person who wrote this guide; the app was built and tested on Linux. If a step fails, copy the last lines of the Command Prompt window into Claude Code.

---

## 1. Install the tools (once, about 15 minutes)

### Ubuntu, including Ubuntu on Windows (WSL): exact commands

Run these in the Ubuntu terminal, one at a time. Commands with `sudo` ask for your Ubuntu password.

```bash
sudo apt update && sudo apt install -y git curl wget gpg gh
```

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.3/install.sh | bash
```

Close the terminal and open it again, then:

```bash
nvm install 24
```

```bash
wget -qO - https://packages.adoptium.net/artifactory/api/gpg/key/public | gpg --dearmor | sudo tee /etc/apt/trusted.gpg.d/adoptium.gpg > /dev/null
```

```bash
echo "deb https://packages.adoptium.net/artifactory/deb $(awk -F= '/^VERSION_CODENAME/{print$2}' /etc/os-release) main" | sudo tee /etc/apt/sources.list.d/adoptium.list
```

```bash
sudo apt update && sudo apt install -y temurin-25-jre
```

```bash
curl -sSL https://get.livekit.io | bash
```

Sign in to GitHub (the repository is private), then clone it into your home folder:

```bash
gh auth login
```

```bash
cd ~ && gh repo clone Esoterics611/bonim
```

The app is now in `~/bonim`, which is `/home/<your Ubuntu user>/bonim`. Continue at section 2 from `cd bonim`.

On Windows, open **http://localhost:5173** in Chrome or Edge on Windows; it reaches the app inside Ubuntu. Voice through WSL has not been tested. If tables or live sessions don't connect, everything else still works.


| Tool | Why | Mac | Linux |
|---|---|---|---|
| **Node 24.12 or newer** | Runs the app | `brew install node@24`, or from nodejs.org | `nvm install 24`, or from nodejs.org |
| **Java 25 or newer** | Runs the Firebase emulators | `brew install --cask temurin` (or adoptium.net) | adoptium.net, or your package manager |
| **git** | Gets the code | Comes with Xcode tools | `apt install git` |
| **livekit-server** | Voice and video: live sessions and hall tables | `brew install livekit` | `curl -sSL https://get.livekit.io \| bash` |
| **ffmpeg** (optional) | Only to turn a recorded session into a replay | `brew install ffmpeg` | `apt install ffmpeg` |
| **Chrome or Edge** | The guide's recorder works only there. Everything else works in any modern browser | | |

Windows: see section 0.

Without `livekit-server`, everything still works except sound and pictures in live sessions and at tables. Without `ffmpeg`, everything works except making a replay.

Check what you have:

```bash
bash scripts/doctor.sh
```

It also asks for the GitHub CLI (`gh`) and Claude Code. You need those to build the project with Claude, not to run the app.

## 2. Get the code

Open a terminal (on Mac: Terminal). It starts in your home folder.

The latest work (phase 6, and the course workshop) is on the branch `claude/jolly-knuth-biyldv`. It is not on `main` yet.

First time:

```bash
git clone https://github.com/Esoterics611/bonim.git
```

```bash
cd bonim
```

```bash
git checkout claude/jolly-knuth-biyldv
```

The repository is private, so git asks you to sign in to GitHub. **Every `npm` command in this guide runs inside this `bonim` folder**, the one with `package.json` in it.

If you already have the folder, go into it with `cd`, then:

```bash
git fetch origin
```

```bash
git checkout claude/jolly-knuth-biyldv
```

```bash
git pull
```

## 3. Configuration

**None is needed on your computer.** `npm run dev` sets everything itself: the emulator project `demo-bonim`, the stage `laptop`, and LiveKit's development keys. There is no `.env` to write.

The `.env.example` file and `render.yaml` are for staging and production only (see `atlas/DEPLOY.md`).

## 4. Start it

```bash
npm install
```

```bash
npm run dev
```

The first start downloads the emulators (about a minute). When it's ready, open **http://localhost:5173**.

What started:

| What | Where |
|---|---|
| The app | http://localhost:5173 |
| Firebase Auth emulator | 127.0.0.1:9099 |
| Firestore emulator | 127.0.0.1:8080 |
| Storage emulator | 127.0.0.1:9199 |
| LiveKit (if installed) | 127.0.0.1:7880 |

To stop everything, press `Ctrl+C` in that terminal. The next start is empty again, apart from the demo cohort, which is loaded again.

If it doesn't start:

- "Java is not installed" or "Java 21 is installed": install Java 25 and open a new terminal.
- An error about a port being taken (8080, 9099, 9199 or 5173): another program, or an earlier run that didn't stop, is using it. Close it, or restart the computer.
- "livekit-server is not installed": a warning, not an error. Install it to get sound.

## 5. The demo cohort and the Demo bar

The black **Demo** bar at the top lets you be anyone, with no password. Choose a name from the list and the page reloads as that person.

**Demo cohort.** It starts on 10 January 2027, in Jerusalem time.

| Person | Role | Crew |
|---|---|---|
| **Ronnie** | Guide and owner (sees the Guide desk) | |
| Noam, Eden, Yael, Alex | Members | Aleph |
| Dani, Maya, Sam, Tal | Members | Bet |
| Uri, Gal, Lior, Ben | Members | Gimel |

There are two courses: **Chochmat HaTzeruf**, all five lessons written in English and Hebrew, and the **Build with AI** sample. The first lesson of each is open early. The first lesson, *The 231 gates*, already has a few questions and guide's notes.

### Being two or three people at once

Each browser window keeps one sign-in. To be two people at the same time:

- **Window A:** a normal window, as Eden.
- **Window B:** a private (incognito) window, as Noam. It keeps its own sign-in.
- **Window C** (for a guide): a different browser, such as Firefox, Safari or a second Chrome profile, as Ronnie.

### Seeing the phone version

The app is built for phones first. In Chrome, press `F12` to open DevTools, then click the phone icon (device toolbar) and choose a width of about 390 px. A real phone on your Wi-Fi can open the pages, but browsers allow the microphone only on `localhost` or https, so use DevTools for sound.

### Hebrew

The app is in Hebrew only for now (2026-12-21), right to left, for everyone. Some of the walkthroughs below were written when English was offered: where they say "switch the language", skip that step.

---

## 6. The walkthroughs

Each walkthrough says who to be, where to click, and what you should see. They follow the order of the phases.

### Start here: make a course and bring someone in, about 15 minutes

Be **Ronnie**. Follow "Bottom line: how you add a course" in `atlas/WORKFLOWS.md`: Desk → קורסים → copy the planning prompt → paste an outline → create → write lesson 1 → check → publish → add to "Demo cohort". Then "Adding a member, step by step" in the same file: make an invite link at the desk, choose **אדם חדש** in the Demo bar (a brand-new person, no email needed), and open the link. Or add someone already in the network from Desk → People. A lesson you publish opens on the cohort's start date (10 January in the demo): press "Open now" on the lesson page to open it early.

### A. Look around (phase 1), about 3 minutes

Be **Eden**.

1. **Today** is the home place.
2. The places are on the yellow rail on a computer, or the bottom bar on a phone: **Today, Learn, Build, Hall, Me**. *Build* is empty until phase 7 and says so.
3. **Me**: change the language to Hebrew and back. Set **When you can meet**, then **Save hours**. Partners are matched by these hours.
4. Turn your computer to dark mode to see the night version.
5. **Offline:** open a lesson, then in DevTools set Network to *Offline* and reload. Pages you've opened still read, and a page you never opened says so. The automated tests check this in the built app; under `npm run dev` the browser may not keep pages.

### B. Doors: invite, join, apply (phase 2), about 10 minutes

Be **Ronnie** in window C.

1. Go to **Me**, then **Guide desk** (or `/desk`).
2. Under **Invite**, make a link for one member and enter any made-up email, for example `ari@example.com`. Copy the **Invite link**. It's shown only once.
3. In a private window, choose **Nobody** in the Demo bar, then open the link.
4. Sign in by email with the same address. No real email is sent. To find the sign-in link, open http://127.0.0.1:9099/emulator/v1/projects/demo-bonim/oobCodes and copy the last `oobLink` for that address into the window.
5. Joining has four steps: signing in; your name and language; the network rules, **18 or over?** and whether your voice may be recorded; then GitHub (you can do it later from Me).
6. Try **No** on "18 or over?" with another link. You get a kind page and nothing is kept.
7. **Apply:** as Nobody, open `/apply` and send a request. As Ronnie, accept or decline it at the desk.
8. **Remove:** at the desk, under **People**, remove someone. They are signed out on every device at once.

GitHub sign-in can't be tried locally (the emulator can't stand in for GitHub).

### C. The lesson page and questions (phase 3), about 10 minutes

Be **Eden** in window A and **Noam** in window B.

1. **Learn**, then **Chochmat HaTzeruf**, then **The 231 gates**. The text comes first; pictures and fonts arrive after it.
2. **On a computer:** the guide's notes are on the starting side, the text is in the middle, and questions are on the far side, each beside its paragraph. **On a phone:** tap the yellow tab under a paragraph for notes, or the blue tab for questions.
3. As Eden, ask a question on a paragraph. Within a second it appears in Noam's window, with no reload.
4. As Noam, answer it. As Eden, mark it answered.
5. Be **Ronnie**: add a guide's note to a paragraph, and **keep** a question for later cohorts. "Copy for the lesson file" gives the note as Markdown.
6. **Picture in a question:** attach a photo. It's shrunk, and its location data is removed.
7. Scroll halfway down, then open the lesson as Eden in another window. It returns to the same place.

### D. A live session (phase 4), about 15 minutes, needs livekit-server

1. **Plan it.** As **Ronnie**, go to the **Guide desk**, then **Live sessions**, then **Plan a live session**. Choose the lesson *The 231 gates*, a time **a few minutes from now in Jerusalem time** (the desk asks for Jerusalem time, whatever your own clock says), and 60 minutes. Click **Plan it**.
2. **Open the room.** As Ronnie, open the lesson. A line says the session is open: click **Come in**, choose a microphone and camera (or none), test the sound, then click **Go live**.
3. **Members come in.** Eden (window A) and Noam (window B) open the same lesson and click **Come in**. Members can enter from 15 minutes before the start.
4. **Now:** as Ronnie, click a paragraph. It turns yellow with "Now, 18:35", and the members' pages glide there. A member can turn **Following** off in the header.
5. **Hand up:** as Eden, click **Hand up**. Ronnie sees Eden in the queue and gives the floor.
6. **Share a window** (Ronnie, on a computer): pick one window, never this tab. A whole screen is stopped, with a word why.
7. **Sound only** stops all pictures. **Chat** takes text, links and pictures.
8. **Go to your tables** and **Call everyone back** are covered in walkthrough H.
9. **End session** closes the room for everyone.

### E. Recording and replay (phase 5), about 15 minutes, needs Chrome or Edge, and ffmpeg for step 4

1. Run walkthrough D with **Ronnie in Chrome or Edge on a computer**. **Go live** starts recording; the badge says **Live, recording**, and Ronnie sees "Wear headphones".
2. Talk for a minute and make two or three paragraphs "now". Then **End session**.
3. Only voices that may be recorded are in it: Ronnie's, and each member's who left **My voice may be recorded** on.
4. Make the replay. In a **second terminal**, while `npm run dev` keeps running:

   ```bash
   npm run worker
   ```

5. Open the lesson as **Eden**. A black bar under the title plays the session. Tap a paragraph to hear what was said about it. You also get speed from 1 to 2 times, sound only or picture, the jump list, and **Keep for offline**.
6. **Desk, then Recordings** (as Ronnie): cut out a stretch, delete the recording, or attach a recording from another device and line it up with the start.

### F. Partners (phase 6), about 5 minutes

Be **Ronnie**.

1. Go to the **Guide desk**, then **Partners**, then **Make pairs for 10 Jan to 23 Jan**. The proposal pairs everyone with the fewest repeats, matching meeting hours where it can. Nobody is paired with someone they blocked.
2. Swap any two people (**Swap … with …**, then **Swap them**).
3. Click **Announce the pairs**. They're fixed for two weeks.
4. Be **Eden** and open the **Hall**. The top band says "*Name* is your partner until 23 Jan". Note the name.

### G. Sit down together and follow each other (phase 6), about 10 minutes, needs livekit-server for sound

Be **Eden** in window A, and **Eden's partner** from walkthrough F in window B. If you skipped F, use a crew table (step 5) with **Noam** instead.

1. Both open the **Hall**. Each sees whether the other is here, and where: "Noam is on The 231 gates, paragraph 3."
2. Eden clicks **Sit down with *partner***. Allow the microphone. A room bar appears at the bottom and stays while you move between pages.
3. The partner clicks **Sit down with Eden**. Now you hear each other (with headphones, to avoid echo).
4. Eden clicks **Lead**: "You lead. The others follow your page." Open the lesson and scroll. The partner's page follows to the same lesson and paragraph. The partner can tap **Stop following**, and **Follow** to rejoin. Either one can lead.
5. **Tables:** in the Hall, under **Open tables**, you see your **Crew** table, the **Quiet table** (microphones off), and **Empty table** to start an open table. Each card shows who's sitting there before you go in. An open table disappears when the last person gets up.
6. **Office hours:** as **Ronnie**, in the Hall, click **Open office hours** for one or two hours. Members see **Ask Ronnie** among the tables.
7. **Get up** leaves. Closing the window also leaves; others see you gone within a minute.

### H. Go to your tables, from a live session (phase 6), about 5 minutes

1. Run walkthrough D up to step 3 (Ronnie live, Eden and Noam in the room).
2. As Ronnie, click **Go to your tables**. Eden and Noam see a banner and go to their crew's table (Crew Aleph).
3. As Ronnie, click **Call everyone back**. They return to the session.

### I. Talk (phase 6), about 10 minutes

Be **Eden** in window A and **Noam** in window B (both crew Aleph).

1. **Hall**, then **Talk**. The channels are the cohort, your crew, your pair (after F), and you with the guides.
2. In **cohort**, send a message. It appears in Noam's window at once.
3. **Code:** write a line with three backticks, then code, then a closing line with three backticks.
4. **Reply** to Noam's message. **Edit** your own message (allowed for 15 minutes; it then shows "edited").
5. **Add a picture** and **Add a file** (PDF, text, code, data or zip, up to 10 MB). Files always download; they never open inside the site.
6. **A link to a paragraph:** paste `http://localhost:5173/learn/chochmat-hatzeruf/the-231-gates#b-ship`. Clicking it opens that paragraph.
7. **Pace:** send several messages very fast. One message every 3 seconds goes through; the rest wait.
8. **Drafts** stay on the device: write without sending, leave, then come back.

### J. Report, hide and block (phase 6), about 10 minutes

1. As **Noam**, in a channel, open **⋯** on Eden's message, then **Report**. Write what happened and click **Send the report**.
2. As **Ronnie**, on the **Guide desk**, open **Reports**. The report keeps the words as they were. Answer it and click **Send the answer**. A report about Ronnie never reaches Ronnie.
3. As **Noam**, go to **Me**, then **Your reports**. The answer is there.
4. **Hide:** as **Ronnie**, open **⋯** on a message, then **Hide**. The words leave the channel for everyone; guides keep them, and the hiding is recorded.
5. **Block:** as **Noam**, open **⋯** on Eden's message, then **Block Eden**. You no longer see Eden's messages, and you won't be made partners. Undo it from **Me**, then **People you blocked**.

### K. Who may see what (phase 6), about 3 minutes

Be **Eden** (crew Aleph).

1. Open http://localhost:5173/hall/crew-bet (another crew's channel). It is refused.
2. Crew Bet's table isn't among Eden's tables. Guides see every crew's table.
3. Be **Dani** (crew Bet) and open `/hall/crew-bet`. It works.

### L. Members under 18

No under-18 cohort is open, and the demo doesn't have one. Its rules are checked by automated tests:

- No adult alone in a room with one member.
- The hall's hours apply.
- An unsafe room closes after two minutes.
- There are no private channels.

You can't try these in the demo.

---

## 7. Commands

| Command | What it does |
|---|---|
| `npm run dev` | Starts the app with the emulators, LiveKit and the demo cohort |
| `npm run worker` | Makes replays from recorded sessions (needs ffmpeg and `npm run dev` running) |
| `npm run check` | Types and Svelte |
| `npm test` | Unit tests, then the access rules and the command runner on the emulators (stop `npm run dev` first; both use the same ports) |
| `npm run e2e` | Short screen smoke tests with Playwright |
| `npm run course:check` | Checks every lesson file in `courses/` |
| `npm run course:publish -- <course>` | Publishes a course (staging and production) |

## 8. What you can't try locally

- **GitHub sign-in:** the emulator can't stand in for GitHub.
- **Real phones talking to each other:** the microphone needs https or `localhost`. That is what Gate 1 on staging is for (`atlas/GATE_1.md`).
- **Email:** the app sends none. Guides copy invite links.
- **Under-18 cohorts** (see L).
- **Card links** come in phase 7.

## 9. Where to read more

| For | Read |
|---|---|
| What it is and why | `atlas/PRODUCT.md` |
| What works and what doesn't, phase by phase | `atlas/PROGRESS.md` |
| The first real lesson with friends | `atlas/GATE_1.md` |
| Putting it online | `atlas/DEPLOY.md` |
| The designs the screens follow | `design/` |
