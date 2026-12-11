"""
Presents Within Presents
---------------------------
One box in the gift-wrapping hall has presents hidden inside presents,
arbitrarily deep, and somewhere in there is a golden ticket Pixel
needs located before the hall closes.

A box is a list where each item is either the string "present" (an
ordinary gift), the string "golden" (the golden ticket - there's
exactly one), or another box (a nested list).

Task:
1. Write `count_presents(boxes)`: how many items in total, at every
   depth.
2. Write `max_depth(boxes)`: how many levels deep the nesting goes,
   counting the top level as 1.
3. Write `find_path(boxes)`: the list of indices that lead to the
   golden ticket, e.g. [2, 0, 1] means boxes[2][0][1].
4. Run this file on BOXES.
5. Submit `depth:path` for the golden ticket, e.g. `3:2-0-1`, as your
   flag answer.
"""

BOXES = [['present', ['present', 'present', 'present', 'present']], 'present', [['present', 'present', 'present'], 'present', ['present', 'golden'], ['present', 'present', 'present', 'present']], 'present']


def count_presents(boxes):
    """Total number of items at every depth.

    Args:
        boxes: a (possibly nested) list of "present"/"golden" strings
            and further nested lists.

    Returns:
        The total item count.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


def max_depth(boxes):
    """How many levels deep the nesting goes, top level counted as 1.

    Args:
        boxes: a (possibly nested) list, as in count_presents.

    Returns:
        The maximum nesting depth.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


def find_path(boxes):
    """Index path to the "golden" item.

    Args:
        boxes: a (possibly nested) list, as in count_presents.

    Returns:
        A list of indices leading to "golden", or None if absent.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    path = find_path(BOXES)
    print("Presents:", count_presents(BOXES))
    print("Max depth:", max_depth(BOXES))
    print("Golden ticket path:", path)
    if path is not None:
        print(f"{len(path)}:{'-'.join(str(i) for i in path)}")
