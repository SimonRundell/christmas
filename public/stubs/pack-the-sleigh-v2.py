"""
Pack the Sleigh
-----------------
The sleigh has a hard weight limit and a yard full of crates, and
whoever packs it first keeps grabbing the heaviest-looking crates
without checking if that's actually the best use of the space.

Task:
1. Write `best_value(items, capacity)`. `items` is a list of
   `(weight, value)` tuples; take each item at most once, and the
   total weight must not exceed `capacity`. Return the highest total
   value achievable.
2. Run this file on ITEMS with CAPACITY.
3. Submit the best value as your flag answer.
"""

ITEMS = [(176, 184), (160, 187), (169, 58), (182, 127), (195, 123), (30, 180), (180, 168), (167, 199), (194, 36), (90, 360), (188, 188), (60, 300), (179, 164)]

CAPACITY = 150


def best_value(items, capacity):
    """Best total value from a 0/1 knapsack.

    Args:
        items: list of (weight, value) tuples.
        capacity: the maximum total weight allowed.

    Returns:
        The highest total value achievable without exceeding capacity.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    print("Best value:", best_value(ITEMS, CAPACITY))
