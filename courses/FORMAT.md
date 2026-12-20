# Lesson format

One Markdown file per lesson, per language. `npm run course:check` refuses a file that breaks these rules.

````
---
id: branches
course: build-with-ai
n: 4
week: 2
title: Branches and pull requests
locale: en            # en or he
minutes: 25           # reading, without the work
status: draft         # draft, checked, taught
sources: []           # files in reference/, or web pages
---

A paragraph of main text. {#promise}

::: teacher {on=promise}
What the teacher adds beside that paragraph.
:::

```bash {#first-branch}
git switch -c AMUD-14-contact-form
```

::: show {#conflict}
What the teacher does on the shared screen, step by step.
:::

::: ship {#ship}
The one thing the student puts live.
:::

::: explain
- A question about his own change.
:::
````

- Every paragraph, code block, picture, `show` and `ship` has an id: small letters, digits and hyphens, unique in the lesson. **Never change an id after publishing.** Questions and recordings hang on it.
- One `ship` and one `explain` per lesson.
- The Hebrew file has the same ids as the English one.
- Pictures go in `lessons/img/`, with words that describe them.
- 400 to 900 words of main text. Notes and code are extra.
