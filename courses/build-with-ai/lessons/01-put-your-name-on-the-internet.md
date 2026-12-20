---
id: put-your-name-on-the-internet
course: build-with-ai
n: 1
week: 1
title: Put your name on the internet
locale: en
minutes: 20
status: draft
home: Show me your page on my phone. Which sentence did you write yourself, and why that one?
sources:
  - https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site
---

A website is a folder that someone else's computer is willing to hand out. That is the whole secret. Today you make the folder, and by the end of the hour a stranger can open it. {#folder}

::: guide {on=folder}
We deploy before we learn anything else. A page that only runs on your laptop is a rehearsal. The minute a stranger can open it, you start making better decisions.
:::

Three things are involved. Your laptop, where you write. GitHub, which keeps every version of what you wrote. And a host, the computer that hands the folder to anyone who asks. Today GitHub is also the host, so there is one account to think about instead of two. {#three-things}

::: guide {on=three-things}
Draw it on the board: laptop, GitHub, host, visitor. Leave it up for the whole lesson and point at it each time we move.
:::

Open a terminal and make the folder. {#open-terminal}

```bash {#make-folder}
mkdir my-page
cd my-page
git init -b main
```

Nothing seems to happen, and that is normal. The last line told Git to watch this folder. From now on, every version you choose to save can be brought back. {#git-watches}

::: guide {on=git-watches}
Run `ls -a` so they see the hidden `.git` folder. Delete it on a spare copy to show that the history lives there and nowhere else.
:::

Now start your AI coding agent in this folder and ask it for one page. Be exact about what you want, and be exact about what you do not want. {#ask-agent}

```text {#the-request}
Make one file, index.html. It shows my name, one sentence about what I want
to build, and a link to my GitHub. Plain HTML and CSS in the same file.
No frameworks, no scripts, no pictures. It must be easy to read on a phone.
```

::: guide {on=ask-agent}
Let two people send the same request and compare. The pages will differ. That is the first lesson about these tools: the request leaves gaps, and the tool fills them without telling you.
:::

Open the file in your browser. Then open it in your editor and read every line. You will not know all of it. For each line you do not know, ask the agent what it does, and then check the answer by deleting the line and looking at the page again. {#read-every-line}

::: guide {on=read-every-line}
The important habit is the second half. Asking gives you an answer. Deleting the line tells you whether it was true.
:::

Change one thing with your own hands. Your sentence is the best place to start, because the agent does not know what you want to build and you do. Save, and look again. {#your-hands}

Now keep this version. A commit is a saved version with a reason attached. The reason is for someone who reads it in a year, and that person is usually you. Say why, not what. {#commit-why}

```bash {#first-commit}
git add index.html
git commit -m "Say what I build, not who I am"
```

::: guide {on=commit-why}
If Git asks who you are, it wants a name and an email for the label on each version. Use the private address GitHub gives you under email settings, since the label is public.
:::

Create a public repository on GitHub called `my-page`, without any files in it. GitHub then shows you the lines that connect your folder to it. They look like this, with your name in place of mine. {#make-repo}

```bash {#push}
git remote add origin https://github.com/YOUR-NAME/my-page.git
git push -u origin main
```

::: guide {on=make-repo}
If push is refused, read the last line of the error first, then the first line. Most often the repository was created with a README, so it has a version you do not have. Create it again, empty.
:::

Everything in this repository can be read by anyone, and stays in the history even after you delete it. No phone number, no password, no photo you would not hand to a stranger. {#public}

Last step. In the repository on GitHub open Settings, then Pages. Choose to deploy from a branch, pick `main` and the root folder, and save. Wait a minute or two. GitHub shows the address of your page. {#turn-on}

::: show {#live-walk}
Do the whole path once on the shared screen with an empty folder, without stopping to explain. It takes about four minutes. Then close everything and let them do it.
:::

Open the address on your phone, with Wi-Fi off. That is how you know it is really out there, and not only on your laptop. {#check-phone}

::: guide {on=check-phone}
Someone will see an old version. The host and the browser both keep copies. Wait a minute and reload before you change anything.
:::

Now send the link to one person who is not in this room. Do not explain it. Write down the first thing they ask, word for word. That sentence is your next task. {#stranger}

::: ship {#ship}
Your page is live, opens on a phone, and has at least one sentence you wrote yourself. Put the link and the stranger's first question on your card.
:::

::: explain
- Choose one line the agent wrote. What happens to the page without it?
- What is the difference between saving the file, committing it and pushing it?
- A friend changes the page on GitHub itself. What do you have to do before your next push, and why?
:::
