"""
Twelve Days, Many Gifts
------------------------
Pixel wants to know exactly how many gifts the song's pattern produces
if it runs for more (or fewer) than twelve days, before the print run
for the gift tags is confirmed.

Task:
1. Write `gifts_on_day(n)`: the number of gifts received on day n, if
   day 1 gives 1 gift, day 2 gives 1+2, day 3 gives 1+2+3, and so on.
2. Write `total_gifts(days)`: the running total of gifts across that
   many days.
3. Run this file. It prints the total for DAYS. Submit that number as
   your flag answer.
"""

DAYS = 13


def gifts_on_day(n):
    """Gifts received on day n: 1 + 2 + ... + n.

    Args:
        n: the day number (1 or more).

    Returns:
        The number of gifts received on that day.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


def total_gifts(days):
    """Running total of gifts across `days` days.

    Args:
        days: how many days to total.

    Returns:
        The total number of gifts received across all those days.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    print("Total gifts over", DAYS, "days:", total_gifts(DAYS))
