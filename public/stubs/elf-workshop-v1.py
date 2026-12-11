"""
The Elf Workshop
------------------
The shift roster survived, but the toy-counting spreadsheet that used
to total everyone's output didn't, and the night shift wants to know
their numbers before they go home.

Task:
1. Write a base class `Elf` with a method `toys_per_hour()`, and three
   subclasses overriding it: `DayElf` returns 5, `NightElf` returns 7,
   `SeniorElf` returns 10.
2. Write `class Workshop` with `__init__(self, elves)` storing a list
   of elf instances, and `run_shift(self, hours)` returning the total
   toys made by every elf in `hours` hours.
3. Write `total_toys(roster, hours)`: `roster` is a list of
   `(elf_type, count)` pairs, where `elf_type` is "day", "night" or
   "senior" - build a `Workshop` from it and return
   `workshop.run_shift(hours)`.
4. Run this file on ROSTER with HOURS.
5. Submit the total as your flag answer.
"""

ROSTER = [('day', 3), ('night', 4), ('senior', 5)]

HOURS = 5


class Elf:
    """Base class for every elf type."""

    def toys_per_hour(self):
        """Toys this elf makes in one hour. Overridden by subclasses."""
        # TODO: replace this with your own code.
        raise NotImplementedError


class DayElf(Elf):
    def toys_per_hour(self):
        # TODO: replace this with your own code.
        raise NotImplementedError


class NightElf(Elf):
    def toys_per_hour(self):
        # TODO: replace this with your own code.
        raise NotImplementedError


class SeniorElf(Elf):
    def toys_per_hour(self):
        # TODO: replace this with your own code.
        raise NotImplementedError


class Workshop:
    """A collection of elves working one shift together."""

    def __init__(self, elves):
        self.elves = elves

    def run_shift(self, hours):
        """Total toys made by every elf in `hours` hours."""
        # TODO: replace this with your own code.
        raise NotImplementedError


def total_toys(roster, hours):
    """Build a Workshop from roster and run it for `hours` hours.

    Args:
        roster: list of (elf_type, count) pairs, elf_type one of
            "day", "night", "senior".
        hours: how many hours the shift runs.

    Returns:
        The total number of toys made.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    print("Total toys:", total_toys(ROSTER, HOURS))
