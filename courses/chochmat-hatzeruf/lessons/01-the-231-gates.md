---
id: the-231-gates
course: chochmat-hatzeruf
n: 1
week: 1
title: The 231 gates
locale: en
minutes: 25
status: draft
home: Pick any two letters. Can you show me, on your page, which row they stand in and why?
sources:
  - sefer-forge/discourses/009-chochmat-hatzeruf/course/chapters/tz-00-intro.md
  - sefer-forge/discourses/009-chochmat-hatzeruf/course/chapters/tz-01-gates.md
  - sefer-forge/discourses/009-chochmat-hatzeruf/course/he/t02-shearim.md
---

ספר הצירוף, the Book of Combination, is a short medieval Hebrew text about one thing: taking the letters of the alphabet and putting them together in every way they can go. We read it in Amnon Gross's edition, Jerusalem 2003. It comes from the school of Abraham Abulafia, and it breaks off in the middle. What survives is enough for this course. {#the-book}

The book teaches three ways of working with letters: combining them, counting them, and exchanging them. Only the first two survive. We start where the book starts, with the simplest combination of all: two letters. {#three-ways}

::: guide {on=three-ways}
Nobody needs to read Hebrew for this course. Put the 22 letters on the board in order, with their places 0 to 21 under them, and leave them up for the whole week. Everything today is about places, not sounds.
:::

The book also says how to study it. From the easy to the hard, never the other way. And by hand: "ולצרף מעצמך צירופים הרבה", combine many yourself. So every step today is done twice. First with a pencil, then with a program that checks the pencil. {#by-hand}

::: guide {on=by-hand}
Hold them to the order. People who open the editor first copy the program and learn nothing. Ten minutes on paper before any laptop opens.
:::

## Two letters make a gate {#p-gates}

Two letters together are a gate. The alphabet has 22 letters, so each letter can meet 21 others. That makes 22 × 21 pairs, but every pair has been counted twice, once from each side. Halve it: 231 gates. An old book, ספר יצירה, already gives the number, "רל"א שערים". {#two-letters}

The Book of Combination does not list the 231 one by one. It sets them out in rows. Every row holds all 22 letters, each exactly once, in 11 pairs. Here is one row: אל בכ גי דט הח וז מת נש סר עק פצ. {#rows}

Give each letter its place, א = 0 up to ת = 21. Now add the places in each pair of that row. א and ל are 0 and 11. ב and כ are 1 and 10. Every pair adds up to 11. That is the rule of the whole table: in each row, every pair has the same sum. Counted round the alphabet, so 22 is 0 again and 23 is 1. {#the-rule}

::: guide {on=the-rule}
This is where people get stuck. "Round the alphabet" is a clock: after ת comes א. Do two pairs on the board where the sum passes 21, such as ש and ג, 20 and 2, which make 22, which is 0.
:::

::: discuss {#d-gates}
Pick one pair from the row above. Show each other, on paper, that its places add to 11. Then find a pair whose sum passes 21, and explain what happens to it.
:::

## The fold {#p-fold}

Why does the rule work? Set the 22 letters round a circle, like the hours on a clock. A fixed sum is a fold of that circle along one line. Each letter lands on the letter facing it across the fold, and those two are a pair. {#the-fold}

![The circle of 22 letters folded along each of its lines; every fold joins the letters that face each other](img/gates22.svg) {#figure}

::: show {#fold-paper}
Cut a paper circle, write the 22 letters round it, and fold it along the line between ת and א. Read out the pairs that touch: את בש גר and so on. That row is את"בש, the 22nd. Unfold and fold again one letter along.
:::

When the sum is odd, the fold passes between letters, and all 22 pair off. When the sum is even, the fold passes through two letters, and they have no partner. The book joins those two to each other to fill the row. In the row of the sum 0 they are א and ל. {#odd-even}

Every one of the 231 gates belongs to exactly one fold: the one with its sum. Eleven odd folds carry 11 pairs each, which is 121. Eleven even folds carry 10 each, which is 110. Together, 231. The book's table works. {#every-pair}

::: guide {on=every-pair}
Someone will notice that the joined pairs, such as אל, appear twice in the printed table. They are right. Ask them which row each copy belongs to by the rule, and let them find it.
:::

::: discuss {#d-fold}
Without looking at the text: why does a row with an even sum leave two letters with no pair? One of you explains, the other looks for a hole in it.
:::

## Checking it in code {#p-code}

Now check it with code. The program below knows nothing about the book. It only knows the rule, and from the rule it writes the rows. {#program-intro}

```python {#gates-program}
LETTERS = "אבגדהוזחטיכלמנסעפצקרשת"   # places 0 to 21

def row(k):
    """Row k of the gates: the letters whose places add to k - 1, round 22."""
    s = (k - 1) % 22
    pairs = [LETTERS[x] + LETTERS[(s - x) % 22] for x in range(22) if x < (s - x) % 22]
    axis = [LETTERS[x] for x in range(22) if (2 * x) % 22 == s]
    if axis:
        pairs.append(axis[0] + axis[1])
    return pairs

for k in (1, 12, 22):
    print(k, " ".join(row(k)))

gates = {frozenset(p) for k in range(1, 23) for p in row(k)}
print(len(gates), "gates")
```

Run it. It prints this. {#run-it}

```text {#gates-output}
1 בת גש דר הק וצ זפ חע טס ינ כמ אל
12 אל בכ גי דט הח וז מת נש סר עק פצ
22 את בש גר דק הצ ופ זע חס טנ ימ כל
231 gates
```

Compare each line with the book's table, pair by pair. The book prints אל first in row 1. The program puts it last. Same pairs, different order. Decide whether that matters, and write down why. {#compare}

::: guide {on=compare}
It does not matter for the count, and it does matter if you want to print the book's table exactly. Both answers are fine if they are argued. That is the habit we want: say what your check proves and what it does not.
:::

::: discuss {#d-code}
The program puts אל last, and the book first. Each of you says whether it matters, with one reason. Do you agree?
:::

## Far from the book {#p-beyond}

The same structure turns up far from this book. The 231 gates are every match in a tournament of 22 teams, where each team plays every other once, and each row is one round of games. Mathematicians call the folds and turns of a circle a dihedral group. The book wrote it out by hand, centuries before either name. {#beyond}

::: discuss {#d-beyond}
Where else have you seen a structure in which everyone meets everyone exactly once? Give one example of your own, and check whether it also splits into rounds.
:::

::: ship {#ship}
A public repository with your program. It writes all 22 rows, prints 231, and has one function you wrote yourself: which_row, which takes two letters and returns their row. Put the link and the row of your own two letters on your card.
:::

::: explain
- Take the two letters you chose. Show by hand which row they stand in, then show your program agrees.
- Your program puts אל last and the book puts it first. What does your check prove, and what does it not?
- Change the alphabet to 27 letters, with the five final forms. What does your program print, and is it right?
:::
