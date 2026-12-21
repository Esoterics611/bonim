---
id: a-part-and-two-joined
course: chochmat-hatzeruf
n: 3
week: 2
title: A part of a word and two words joined
locale: en
minutes: 25
status: draft
home: Two different words came out to the same number on your page. Which two, and how did you find them?
sources:
  - sefer-forge/discourses/009-chochmat-hatzeruf/course/chapters/tz-03-parts.md
---

The book's first way, combination, has five parts. You have done two: the whole alphabet, in the gates, and the whole word, in the houses. The last three work with less than a word, with more than a word, and with a word that is never written at all. {#five-parts}

Why work with less than a word? The book gives three reasons. The whole word may not be enough. It may be too heavy, with too many letters. Or a letter in it may repeat. Six letters already build 720 houses. Seven build 5040. At some point a person cuts. {#why-cut}

::: guide {on=why-cut}
Ask the room how long it would take to write 5040 houses by hand at one a second. About an hour and a half without a break. That is the book's "too heavy", in numbers.
:::

## The cut {#p-cut}

The book cuts in a fixed way. Set the six letters אבגדהו round a circle. Every cut is a stretch of that circle, so a cut is two choices: where the stretch begins, and how long it is. {#the-cut}

Where it begins: the six heads are the turnings of the circle, אבגדהו, בגדהוא, גדהואב and so on. How long: going down, each step drops the head, אבגדהו, בגדהו, גדהו, דהו, הו, ו. The houses fall with it: 720, 120, 24, 6, 2, and the last letter alone builds nothing. {#begin-and-length}

![The circle אבגדהו cut into stretches: a row for each length, a column for each head](img/circlecut.svg) {#figure}

The book insists on one thing: every cut keeps the circle's order. "ואין לו דרך לנטות ימין ושמאל", it has no way to turn right or left. A part is always a part of the same word, in the same order. {#keep-order}

::: guide {on=keep-order}
People want to cut freely, taking any letters they like. Let them try it once, then ask: is what you have still a part of this word? The book's answer is no. A part is a stretch of the circle, nothing else.
:::

::: discuss {#d-cut}
Why does the book insist that every cut keeps the order of the circle? What would be lost if you could take any letters you liked?
:::

## Two words into one {#p-joined}

The joined is the opposite. Instead of cutting one word into two, it makes two words one. There are two ways. Carry one letter from the second word into the first: the א of אחד carried into יהו gives אהוי. Or join the whole: write יהו אחד as one word, יהואחד, six letters, 720 houses. {#joined}

::: discuss {#d-joined}
Choose two short words and join them in both of the book's ways: copying one letter, and sharing everything. Show each other what came out.
:::

## Weighing words {#p-weigh}

The fifth part is the strangest. The book calls it the reckoned, because it happens in the mind. Weigh a word against another word of the same number. Let the first go, and combine the second. {#reckoned}

To weigh, give each letter its number: א is 1, ב is 2, up to י at 10, then the tens, כ 20 up to צ 90, then the hundreds, ק 100 up to ת 400. A word's number is the sum of its letters. {#numbers}

::: guide {on=numbers}
Put the 22 numbers on the board next to the places from lesson 1. Make clear that a place and a number are different things: ק has place 18 and number 100.
:::

So איק is 1 + 10 + 100 = 111, and so is אלף. צרוף, "combination", is 376, and so is שלום, "peace". The book reads that pair as a teaching: peace is made by combination. And אבגדהו is 21, like יהו. Let the 720 houses go, and combine the 6 houses of יהו instead. The number carries many letters to few. {#weights}

::: show {#weigh-live}
On the shared screen, ask the room for any short word, add its letters out loud, and then search a list of words for others with the same number. Read the matches together and ask which of them say something about the first.
:::

::: discuss {#d-weigh}
Each of you chooses a word and works out its number. Look together for another word with the same number. Does the meeting mean something, or is it chance? How would you decide?
:::

## Checking it in code {#p-code}

Here is a program for all three parts. It turns the circle, cuts it down, and weighs words. {#program-intro}

```python {#parts-program}
from math import factorial

LETTERS = "אבגדהוזחטיכלמנסעפצקרשת"
VALUE = dict(zip(LETTERS, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400]))
FINALS = dict(zip("ךםןףץ", "כמנפצ"))

def gematria(word):
    return sum(VALUE[FINALS.get(c, c)] for c in word)

def turnings(word):
    return [word[i:] + word[:i] for i in range(len(word))]

def down(word):
    return [word[i:] for i in range(len(word))]

print(" ".join(turnings("אבגדהו")))
for part in down("אבגדהו"):
    print(part, factorial(len(part)))
for word in ["צרוף", "שלום", "איק", "אלף", "אבגדהו", "יהו"]:
    print(word, gematria(word))
```

It prints this. {#run-it}

```text {#parts-output}
אבגדהו בגדהוא גדהואב דהואבג הואבגד ואבגדה
אבגדהו 720
בגדהו 120
גדהו 24
דהו 6
הו 2
ו 1
צרוף 376
שלום 376
איק 111
אלף 111
אבגדהו 21
יהו 21
```

Notice what the program does not do. It does not choose which words to weigh. Finding that צרוף and שלום meet is a search; reading something in the meeting is the book's work, not the computer's. {#search-and-reading}

::: guide {on=search-and-reading}
Keep the two apart all week. The program finds pairs. Whether a pair means anything is a claim about the book, and a claim needs the book's own words behind it.
:::

::: discuss {#d-code}
The program finds that צרוף and שלום weigh the same, but does not say what that means. Where is the line between what the computer does and what you do?
:::

## Far from the book {#p-beyond}

The reckoned is already counting, not combining. So the book's second way, the reckonings, begins exactly where this part ends. That is the next lesson. In computing, a function that sends many words to one number is called a hash, and two words with the same number are a collision. {#beyond}

::: discuss {#d-beyond}
A hash sends many words to one number. What goes wrong when you look something up by such a number, and how would you deal with it?
:::

::: ship {#ship}
Add `turnings`, `down` and `gematria` to your repository. Then add a small word list of your own, at least thirty words, and a function that, for any word, prints the others in your list with the same number. Put the link and one match you found on your card.
:::

::: explain
- Cut your own six-letter word down, as the book does. Why does the last letter build nothing?
- Show one pair from your list with the same number. How sure are you that your list has no mistake in it?
- Why must a part keep the circle's order? What would go wrong in your program if it did not?
:::
