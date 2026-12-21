---
id: one-word-many-numbers
course: chochmat-hatzeruf
n: 5
week: 3
title: One word many numbers
locale: en
minutes: 30
status: draft
home: Type a word into your crew's page. What numbers does it show, and which other word shares one of them?
sources:
  - sefer-forge/discourses/009-chochmat-hatzeruf/course/chapters/tz-05-reckonings.md
---

Lesson 4 closed the alphabet into a circle of numbers. Now the book turns to a single word and gives nine ways of turning it into a number. Each way gives a different number, and each number leads to other words with that number. Then the manuscript breaks off: "עד כאן מכתב היד", here the manuscript ends. {#nine-ways}

## The ranks {#p-ranks}

First the book sets out the ranks. Every unit stands for its ten and its hundred: א with י and ק, ב with כ and ר, and so on. With the return from lesson 4, the thousands come back to the units, so each group closes on itself. These groups are the letters that are one number in different ranks. {#ranks}

::: guide {on=ranks}
Write the nine groups on the board in a column: איק בכר גלש דמת הנך וסם זען חפף טצץ. Ask what the five final letters are doing there. They are the hundreds from 500 to 900, as the book wrote them in lesson 4.
:::

::: discuss {#d-ranks}
Explain to each other, in your own words, why a group like א י ק closes once you add the return from the fourth lesson.
:::

## The ways {#p-ways}

The ways are short to state. The plain number adds the letters as they stand. The orders multiply the number by how many orders the word has. The names add up the letters' own names: אלף, בית, גימל. The numbers add up the numbers' names, אחד, שנים, שלשה. The added counts the number, plus its letters, plus its words. {#first-five}

The last ways are arithmetic. The preceding replaces each letter by itself and every letter before it: ג becomes 1 + 2 + 3. The squared multiplies each letter by itself, and returns each square that passes a thousand. The small kind goes the other way, from a number back to the fewest letters that write it. {#last-ways}

::: guide {on=last-ways}
Do the preceding for חיים by hand, slowly, before the program does it. It is long, and people lose their place. That is the point: the book's examples are hard to check by hand, and the program makes them easy.
:::

![One word, many numbers: חיים through the book's reckonings](img/reckon.svg) {#figure}

::: discuss {#d-ways}
Which of the ways seems most arbitrary to you, and which most natural? Each of you picks one and defends it.
:::

## The book's own example: אחד {#p-achad}

Take the book's own example, אחד. Plain, it is 13. With its three letters and its one word it is 17. By the preceding it is 47. Squared, it is 81. By the names of its letters, אלף חת דלת, it is 953. Five ways, five numbers, and the book reads a word in each of them. 17 is the number of וה"ו, the first Name drawn from the three verses. 47 is אהיה and יהוה together. 81 is כסא, a throne. And 953 is שמע ישראל, 951, with its two words. {#achad}

::: show {#achad-live}
Work through אחד on the shared screen, one reckoning at a time. Write the number, then ask the room before you show the book's reading. Keep a column for what the book says and a column for what the room finds, and never mix them.
:::

What are the numbers for? The book says it plainly. First combine the word as far as it bears, by parts if it is too heavy, as in lesson 3. Then reckon the whole, "ולעשות ממנו מה שתצטרך", and make of it what you need. Every word becomes a set of numbers, and every number opens the words that share it. The reckonings are tools of search, as the combinations were. {#what-for}

::: discuss {#d-achad}
Work out the word אחד together in two ways, by hand, and get the book's numbers. Where is it easiest to go wrong?
:::

## Checking it in code {#p-code}

Here is the program for five of the ways. Each is a line or two. The return from lesson 4 is used in all of them. {#program-intro}

```python {#reckon-program}
LETTERS = "אבגדהוזחטיכלמנסעפצקרשת"
VALUE = dict(zip(LETTERS, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400]))
FINALS = dict(zip("ךםןףץ", "כמנפצ"))
NAMES = dict(zip(LETTERS, "אלף בית גימל דלת הא וו זין חת טת יוד כף למד מם נון סמך עין פה צדי קוף רש שין תו".split()))

def base(word):
    return "".join(FINALS.get(c, c) for c in word)

def back(n):
    while n >= 1000:
        n = n // 1000 + n % 1000
    return n

def plain(word):
    return back(sum(VALUE[c] for c in base(word)))

def names(word):
    return back(sum(plain(NAMES[c]) for c in base(word)))

def added(word, words=1):
    return plain(word) + len(word) + words

def preceding(word):
    return back(sum(sum(VALUE[x] for x in LETTERS[:LETTERS.index(c) + 1]) for c in base(word)))

def squared(word):
    return back(sum(back(VALUE[c] ** 2) for c in base(word)))

print("אחד", plain("אחד"), names("אחד"), added("אחד"), preceding("אחד"), squared("אחד"))
print("חיים", preceding("חיים"), squared("חיים"))
print("יהוה", added("יהוה", words=2), squared("יהוה"))
```

It prints this. {#run-it}

```text {#reckon-output}
אחד 13 953 17 47 81
חיים 291 865
יהוה 32 186
```

Every number is one the book gives. אחד as 13, 953, 17, 47 and 81. חיים as 291 by the preceding and 865 squared. And יהוה as 32 added, counted as two words, and 186 squared, the number of מקום. {#what-it-checks}

::: guide {on=what-it-checks}
The names of letters can be spelled more than one way: ו as וו or as ואו. The book uses different spellings in different places, and the numbers change with them. Have the crews write down which spelling their program uses, and why.
:::

::: discuss {#d-code}
Run the program on a word you chose. In which way does its number equal the number of another word you know?
:::

## What is left {#p-end}

A reckoning that does not depend on the order of the letters gives the same number for every house of a word. Most of the book's reckonings are like that, which is why lesson 2's houses and this lesson's numbers fit together. In computing, running one key through several hash functions at once is the idea behind a Bloom filter. {#beyond}

This is the end of what survives, and the end of the course. The crews' last piece of work brings the five lessons together on one page. {#the-end}

::: discuss {#d-end}
Look back over the five lessons. What from the book would you show someone at home in five minutes, and how?
:::

::: ship {#ship}
Your crew's page, live: type a word and it shows the word's houses, its numbers by at least four reckonings, and the words in your crew's list that share each number. It draws the 231 gates. Every table on it is checked by a program in your repository. Put the link on your card, with one word the page taught you something about.
:::

::: explain
- Choose one reckoning on your page. Show by hand that it gives the number your page shows for one word.
- Which spelling of the letters' names does your page use? What changes if you use the other?
- One number on your page leads to two words. Is that a finding about the book, or a collision of a hash? How do you tell?
:::
