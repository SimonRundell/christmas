"""
Route to the Roof
-------------------
The rooftop routing system went down mid-flight-plan and the sleigh
needs the shortest safe route from the yard to the roof hatch, through
a grid full of chimneys it can't fly through.

Task:
1. Write `shortest_path(grid)`. `grid` is a list of equal-length
   strings using "#" for a wall, "." for open space, "S" for the
   start and "G" for the goal. Moving up, down, left or right (no
   diagonals) costs one step. Return the number of steps in the
   shortest route from S to G, or -1 if there isn't one.
2. Run this file on MAP.
3. Submit the step count as your flag answer.
"""

MAP = ['S.....##.', '.....#...', '.#.......', '#.##.##..', '...#.#..#', '....#....', '#........', '...##...#', '###...#.G']


def shortest_path(grid):
    """Shortest step count from 'S' to 'G' in grid, or -1.

    Args:
        grid: list of equal-length strings ('#' wall, '.' open,
            'S' start, 'G' goal).

    Returns:
        The number of steps in the shortest route, or -1 if unreachable.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    print("Shortest path:", shortest_path(MAP))
