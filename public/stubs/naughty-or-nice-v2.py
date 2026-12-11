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

LEDGER = [('Ben', 9, 1), ('Kara', 0, 3), ('Grace', 9, 0), ('Sam', 3, 9), ('Maya', 1, 5), ('Daniel', 2, 8), ('Harry', 5, 8), ('Leo', 8, 10), ('Olive', 7, 0), ('Finn', 6, 4), ('Jack', 3, 9), ('Tara', 3, 10), ('Alice', 2, 6), ('Chloe', 5, 4)]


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
