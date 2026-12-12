"""
Print the Tree
---------------
The workshop's ASCII-art Christmas tree generator (yes, really) is
down, and the notice board needs one printed today.

Task:
1. Write `build_tree(height, ornament)`. Return a multi-line string:
   row `i` (starting at 1) has `(height - i)` leading spaces then
   `ornament` repeated `2*i - 1` times, for `i` from 1 up to `height`,
   finishing with one trunk row of `(height - 1)` spaces then a single
   `|`. Join the rows with `\\n`.
2. Run this file to print the tree for HEIGHT and ORNAMENT.
3. Submit how many characters the tree contains (not counting spaces or newlines) as your
   flag answer.
"""

HEIGHT = 7
ORNAMENT = 'o'


def build_tree(height, ornament):
    """A centred ASCII tree with a trunk.

    Args:
        height: number of ornament rows.
        ornament: the character to draw each row's ornaments with.

    Returns:
        A multi-line string, rows joined with '\\n'.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    tree = build_tree(HEIGHT, ORNAMENT)
    print(tree)
    print("Non-space characters:", sum(1 for ch in tree if ch not in (" ", "\n")))
