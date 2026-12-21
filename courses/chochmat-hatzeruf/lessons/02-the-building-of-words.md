---
id: the-building-of-words
course: chochmat-hatzeruf
n: 2
week: 1
title: The building of words
locale: en
minutes: 25
status: draft
home: Take the letters of a short word. In how many orders can you set them, and which order comes last in your list?
sources:
  - sefer-forge/discourses/009-chochmat-hatzeruf/course/chapters/tz-02-building.md
---

The first lesson put two letters together. Now the book takes a whole word and asks a new question: in how many orders can its letters stand? Each order is a "house", and making the houses is "building". {#houses}

One letter alone builds nothing. The book says so plainly: א is a foundation, and only when you join it to another letter does a word come. Two letters build two houses, אב and בא. That is the first building, and every other is made from it. {#one-and-two}

::: guide {on=one-and-two}
Start on paper with three letters. Let everyone find the six orders of אבג by hand before you say the number. Most people find five and miss one. Ask them how they would know they had them all.
:::

## How many houses {#p-count}

The book then gives the counts. Three letters build 6 houses. Four build 24. Five build 120, six build 720, seven build 5040. It also says how to get each count from the one before. {#counts}

Take four letters. Each of the four can stand at the head in turn. After it come the other three, and three letters build 6 houses. So four letters build 4 × 6 = 24. Five letters build 5 × 24 = 120. Each count is the number of letters times the count before. {#the-step}

::: guide {on=the-step}
Write the step on the board as a ladder: 1, 2, 6, 24, 120, 720, 5040. Point out that nobody needs to list 5040 houses to know there are 5040. The rule is the proof.
:::

When a letter repeats, there are fewer different houses. The four letters of יהוה build 24 orders, but its two ה can change places and nothing changes. So every word stands twice, and there are only 12 different ones. {#repeated}

::: discuss {#d-count}
Take a four-letter word in which one letter repeats, like אבבג. How many different houses does it have? Each of you works it out a different way, then compare the ways.
:::

## The order of the wheel {#p-wheel}

The book also fixes the order in which to list the houses. We will call it the order of the wheel. Each letter heads in turn, in the word's own order. After the letter just set, the letters left follow in the order they stand round the word's circle, starting from the one after it. The same rule then holds at every place. {#the-wheel}

For אבג this gives אבג, אגב, then בגא, באג, then גאב, גבא. Look at the second pair. After ב the letters left are ג and א, and round the circle of אבג the letter after ב is ג. So בגא comes before באג. {#wheel-example}

::: guide {on=wheel-example}
This is the step people get wrong: they list באג before בגא because that is the order of the alphabet. Draw the circle א ב ג, put a finger on ב, and move on round it. The next letter is ג, then א.
:::

![The 24 houses of אבגד in the order of the wheel, one row for each letter at the head](img/wheel.svg) {#figure}

Two things follow from the rule. The first house of each row turns the circle by one: אבגד, בגדא, גדאב, דאבג. And the last house of the whole list is the first written backwards. For six letters the list starts with אבגדהו and ends with והדגבא. The book reads that pair as straight and reversed, above and below. {#first-and-last}

::: show {#wheel-by-hand}
Write the 24 houses of אבגד on the shared screen, row by row, saying the rule out loud at each step: who heads, who is left, who comes next round the circle. Stop at the end and read the first and the last house together.
:::

::: discuss {#d-wheel}
Each of you writes the six houses of גדה in the order of the wheel, alone, without looking at the other. Compare. Where do they differ, and who is right by the rule?
:::

## Checking it in code {#p-code}

Now let the program build the houses. It does exactly what the rule says: set each letter at the head, then build the rest from the circle read on from the next letter. {#program-intro}

```python {#houses-program}
def houses(word):
    """Every order of the word's letters, in the order of the wheel."""
    if len(word) <= 1:
        return [word]
    out = []
    for i, letter in enumerate(word):
        rest = word[i + 1:] + word[:i]   # the circle, read on from the next letter
        out += [letter + h for h in houses(rest)]
    return out

print(" ".join(houses("אבג")))
print(len(houses("אבגדהו")), houses("אבגדהו")[-1])
print(len(houses("יהוה")), len(set(houses("יהוה"))))
```

It prints this. {#run-it}

```text {#houses-output}
אבג אגב בגא באג גאב גבא
720 והדגבא
24 12
```

Each line checks something the book says. The six houses of אבג in its order. Six letters build 720, and the last is the first reversed. And יהוה has 24 orders but only 12 different words. {#what-it-checks}

The printed book has a slip. In its list of 120 houses on page עג, one house, בגהאד, stands twice, and another, בגהדא, is missing. Nobody could see that by reading. A program that knows the rule finds it at once. {#a-slip}

::: guide {on=a-slip}
This is the reason the course writes programs at all. The program does not replace reading the book. It is a second reader that never gets tired, and it catches what the eye skips.
:::

::: discuss {#d-code}
The printed book got one house in 120 wrong, and a reader cannot see it. What else is hard to check by eye and easy to check with a program? Each of you suggests one example.
:::

## Far from the book {#p-beyond}

The same idea is everywhere in computing. Listing every order of a set is called generating permutations, and a program that sets the head and then builds the rest is the textbook way to do it. The number of orders, n × (n − 1) × … × 1, is written n! and called n factorial. {#beyond}

::: discuss {#d-beyond}
Find a situation where someone has to go through every order of a few things. How many orders are there, and from what number is it too many to go through one by one?
:::

::: ship {#ship}
Add `houses` to your repository from lesson 1. Make it print the 24 houses of a four-letter word you choose, and the count of different houses. Write one sentence in your README on how you checked the order by hand. Put the link and your word on your card.
:::

::: explain
- In your list, why does your second house come before your third? Say it with the circle, not the alphabet.
- Your word's count of different houses: why is it that number and not 24?
- Find the slip on page עג with your program. What did you have to change to find it?
:::
