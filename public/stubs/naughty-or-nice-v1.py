"""
The Naughty-or-Nice Ledger
---------------------------
The naughty list server crashed overnight and nobody trusts the ledger
any more. Pixel needs a clean nice list before anything else can run.

Task:
1. Write `nice_list(records)`. Each record is a tuple
   `(name, good, mischief)`. Return the names whose good deeds beat
   their mischief, sorted alphabetically.
2. Run this file on the full ledger (LEDGER) to see the count of nice
   names and the nicest one (the biggest gap between good and
   mischief).
3. On the challenge page, submit `count:name` (e.g. `5:holly`) as your
   flag answer.
"""

LEDGER = [('Priya', 7, 5), ('Harry', 2, 2), ('Olive', 5, 9), ('Ben', 4, 0), ('Finn', 8, 3), ('Ruby', 10, 3), ('Chloe', 9, 6), ('Jack', 6, 0), ('Elsie', 7, 10), ('Alice', 1, 0), ('Ivy', 2, 5), ('Leo', 2, 5), ('Maya', 5, 10), ('Quinn', 8, 9)]


def nice_list(records):
    """Names whose good deeds beat their mischief, sorted alphabetically.

    Args:
        records: list of (name, good, mischief) tuples.

    Returns:
        A sorted list of qualifying names.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    nice = nice_list(LEDGER)
    best_name, best_gap = None, -999
    for name, good, mischief in LEDGER:
        if good > mischief and good - mischief > best_gap:
            best_name, best_gap = name, good - mischief
    print("Nice list:", nice)
    print("Count:", len(nice))
    print("Nicest:", best_name)
