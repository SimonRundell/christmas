"""
Hidden in the Snow
--------------------
Someone hid a word in the snowdrift display grid as a joke before the
holidays and now nobody can find it to take it down.

Task:
1. Write `find_word(grid, word)`. `grid` is a list of equal-length
   strings. Search all eight directions (horizontally, vertically, and
   both diagonals, each forwards and backwards) from every cell.
   Return `[row, col, direction]` (a list) for where `word` starts, where
   `direction` is one of "N", "S", "E", "W", "NE", "NW", "SE", "SW" -
   or `None` if it isn't there.
2. Run this file on GRID with TARGET_WORD.
3. Submit `row,col,direction` (e.g. `3,5,SE`) as your flag answer.
"""

DIRECTIONS = {
    "N": (-1, 0), "S": (1, 0), "E": (0, 1), "W": (0, -1),
    "NE": (-1, 1), "NW": (-1, -1), "SE": (1, 1), "SW": (1, -1),
}

GRID = ['DBPDBVZHND', 'EXDYLVYIHA', 'FKJGPOHTIG', 'UJAXIJDQIA', 'RHALQJGEUX', 'RHHEFCAKYJ', 'FHWURWNLFN', 'XTLQZGOJRA', 'MLUBXDDNYU', 'OSTYICEMSY']

TARGET_WORD = 'SNOWFLAKE'


def find_word(grid, word):
    """Find `word` in `grid`, searching all 8 directions.

    Args:
        grid: list of equal-length strings.
        word: the word to search for.

    Returns:
        [row, col, direction] of the start of the word, or None.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    result = find_word(GRID, TARGET_WORD)
    print("Found at:", result)
