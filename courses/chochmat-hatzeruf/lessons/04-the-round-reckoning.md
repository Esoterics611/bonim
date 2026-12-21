---
id: the-round-reckoning
course: chochmat-hatzeruf
n: 4
week: 2
title: The round reckoning
locale: en
minutes: 25
status: draft
home: The alphabet stops at 400. How does your calculator write a number like 5040 with its letters?
sources:
  - sefer-forge/discourses/009-chochmat-hatzeruf/course/chapters/tz-04-round.md
---

The book's second way is reckoning: working with the numbers of letters instead of their order. Its first part does for numbers what the 231 gates did for letters. It sets the whole alphabet as one circle of numbers, closed so that the count, at its end, comes back to א. {#second-way}

## The return {#p-return}

Start with the problem. The letters reach 400 at ת. Larger numbers are written with several letters: 510 is תקי, 400 and 100 and 10. But what about a thousand? The book writes it with one letter, א, and gives the reason: "אלף א' בחזרת חלילה", a thousand is א by going round again. {#the-problem}

This is the rule of every reckoning in the book, and we will call it the return. When a number reaches the thousands, the thousands turn back into units and are added. 5040, the houses of seven letters, is five thousand and forty, so it returns to 5 + 40 = 45. Every number lands on a number from 1 to 999, a number the alphabet can write. {#the-return}

::: guide {on=the-return}
Do three on the board by hand before anyone codes: 1000 to 1, 5040 to 45, 5400 to 405. Then ask what 999,999 returns to. Let them find that it takes two rounds.
:::

People who know arithmetic will recognise it. Since 1000 is 999 + 1, the return gives the remainder after dividing by 999, except that it writes 999 where the remainder would be 0. The book reaches it by writing numbers out, not by dividing. {#modulo}

::: discuss {#d-return}
No calculator: what does the return give for 2026? And for 1000? Each of you works it out alone, then explain your way to each other.
:::

## Ten {#p-ten}

Next the book looks at ten. The units that face each other on the circle of nine make ten: א with ט, ב with ח, ג with ז, ד with ו, and ה with itself. Fill each pair with a ten in the middle and you get twenty: איט, ביח. Fill again and you get thirty, and so up to the hundreds and to the thousand, which is א again. {#pairs-of-ten}

Then it writes ten in every way that starts with a head letter and has one or two letters after it. In two parts there are 9 ways, from 1 + 9 to 9 + 1. In three parts there are 36. Together 45 ways, the sum of the units, 1 + 2 + … + 9. The book notices it and says what is left: "ונשאר י'", the ten itself, in one letter. {#ways-of-ten}

::: guide {on=ways-of-ten}
Ask why three parts give 36. Lay ten dots in a row. A way in three parts is a choice of two of the nine gaps between them. Nine gaps, choose two: 36. This is the same count as the gates in lesson 1, with smaller numbers.
:::

For every stretch of two or three letters, אב, אבג, and on round to שת and שתא, the book gives three things: its number, its orders, and the number of all its orders together. The third is the first times the count of orders, because each letter stands in each place equally often. אבג is 6, it has 6 orders, together 36. גדה is 12, together 72. {#stretches}

::: discuss {#d-ten}
Why are there exactly 9 ways to write ten in two parts? One of you explains, the other tries to find a tenth way.
:::

## The three chariots {#p-chariots}

Last come the three chariots. The book sets each rank of letters round a circle: four pairs facing each other and one letter in the middle, the mover. In the units the pairs are אט בח גז דו, each making 10, and ה is in the middle. In the tens the pairs make 100 and נ is in the middle. In the hundreds they make 1000, which returns to א. {#chariots}

![The three chariots: four pairs round the mover, in the units, the tens and the hundreds](img/chariots.svg) {#figure}

Each mover is half of what its pairs make: ה is half of ten, נ half of a hundred. And each chariot makes the unit of the next one, י, then ק, then א. The book's words for it: "הגלגל חוזר חלילה לעולם", the wheel goes round for ever. {#movers}

::: show {#chariot-draw}
Draw the units chariot on the shared screen: nine letters round a circle, the four pairs joined across, ה in the middle. Add the pairs aloud, then the whole: 45. Then draw the tens beside it and let the room predict the whole before you add it.
:::

::: discuss {#d-chariots}
Draw the chariot of the tens together, without looking at the picture. What is its mover, and why is it exactly half?
:::

## Checking it in code {#p-code}

Here is the program. It returns numbers, counts the ways of ten, finds the number of all the orders, and adds the first two chariots. {#program-intro}

```python {#round-program}
from math import factorial

LETTERS = "אבגדהוזחטיכלמנסעפצקרשת"
VALUE = dict(zip(LETTERS, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 20, 30, 40, 50, 60, 70, 80, 90, 100, 200, 300, 400]))

def back(n):
    """The return: thousands go back to units and are added, until the number is under 1000."""
    while n >= 1000:
        n = n // 1000 + n % 1000
    return n

def ways_of_ten():
    two = [(a, 10 - a) for a in range(1, 10)]
    three = [(a, b, 10 - a - b) for a in range(1, 9) for b in range(1, 10 - a)]
    return two + three

def all_orders(word):
    """The number of all the word's orders together: its number times how many orders."""
    return back(sum(VALUE[c] for c in word) * factorial(len(word)))

print(back(1000), back(5040), back(5400))
print(len(ways_of_ten()))
print(all_orders("אבג"), all_orders("גדה"))
for rank in ("אבגדהוזחט", "יכלמנסעפצ"):
    print(rank, sum(VALUE[c] for c in rank))
```

It prints this. {#run-it}

```text {#round-output}
1 45 405
45
36 72
אבגדהוזחט 45
יכלמנסעפצ 450
```

Every line is a number the book gives: the thousand as א, 5040 as 45, the 45 ways of ten, 36 and 72 for אבג and גדה, and the wholes of the first two chariots, 45 and 450. {#what-it-checks}

::: guide {on=what-it-checks}
Ask someone to change `back` so it divides by 999 instead of looping, and run it on 999 and 1998. They will find the one place the two differ, and why the book never writes 0.
:::

::: discuss {#d-code}
Which number in the output surprised you? Check it by hand, and say what that check proves and what it does not.
:::

## Far from the book {#p-beyond}

The return is what mathematicians call working modulo a number, here 999. Clocks work modulo 12, and the check digit on a bank card is a remainder too. The book closes the alphabet into a circle of numbers, as lesson 1 closed it into a circle of letters. {#beyond}

::: discuss {#d-beyond}
A clock counts in a circle of 12. Find another place where numbers come round in a circle, and say what number closes it.
:::

::: ship {#ship}
A small calculator in your repository: give it a number and it returns it the book's way and writes it in letters, with ת for 400 and repeated for more. Check it against three numbers from this lesson and say which in your README. Put the link and the letters for 5040 on your card.
:::

::: explain
- What does your calculator give for 999 and for 1998? Is that what the book would write, and how do you know?
- Show by hand why ten has 36 ways in three parts.
- Why is each mover half of what its pairs make?
:::
