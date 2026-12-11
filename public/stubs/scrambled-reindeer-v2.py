"""
Scrambled Reindeer
-------------------
The harness labels got knocked off the hooks and someone's jumbled
every name trying to put them back. Pixel needs to know which labels
are actually reindeer.

Task:
1. Write `find_reindeer(words)`. There are 8 reindeer names mixed in
   among decoy words, every word scrambled (its letters shuffled).
   Return the reindeer names (lowercase) found in `words`, in the
   order they appear, ignoring the decoys. A word is a reindeer if its
   letters, sorted, match a reindeer name's letters sorted.
2. Run this file on WORDS.
3. Submit the names you find, lowercase, separated by spaces, in
   order, as your flag answer.
"""

REINDEER = ["Dasher", "Dancer", "Prancer", "Vixen", "Comet", "Cupid", "Donner", "Blitzen"]

WORDS = ['ucpdi', 'drncae', 'ebztlni', 'dlagran', 'ljgine', 'cicile', 'ltanrne', 'kbnteal', 'nborbi', 'cadnle', 'omtce', 'clrpea', 'inevx', 'npacrer', 'ncoitgsk', 'noendr', 'shread', 'noelgu', 'trsyfo', 'kicooe']


def find_reindeer(words):
    """Reindeer names (lowercase) found among scrambled words, in order.

    Args:
        words: a list of scrambled words, some reindeer, some decoys.

    Returns:
        A list of reindeer names, lowercase, in the order they appear.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    found = find_reindeer(WORDS)
    print("Found:", found)
    print("Answer:", " ".join(found))
