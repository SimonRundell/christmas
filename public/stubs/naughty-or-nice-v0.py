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

LEDGER = [('Noah', 8, 6), ('Leo', 6, 1), ('Sam', 4, 6), ('Quinn', 3, 6), ('Alice', 0, 1), ('Jack', 7, 9), ('Olive', 0, 2), ('Grace', 6, 3), ('Finn', 1, 2), ('Daniel', 8, 1), ('Tara', 6, 0), ('Ruby', 1, 8), ('Ivy', 9, 0), ('Elsie', 2, 1)]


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
