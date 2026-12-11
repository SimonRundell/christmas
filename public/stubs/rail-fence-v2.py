"""
Rail Fence Riddle
-------------------
The last readable instructions for de-icing the runway were written in
a rail fence cipher by whoever set up the backup system, and that
person left for the holidays three hours ago.

Task:
1. Write `rail_fence_decrypt(text, rails)`. A rail fence cipher writes
   the text in a zigzag across `rails` rows (down to the bottom row,
   back up to the top, repeat), then reads the rows off left to
   right, top to bottom, to make the ciphertext. Reverse that: work
   out which row each position in the original text belongs to, then
   place the ciphertext's characters back into those positions in
   order.
2. Run this file on CIPHERTEXT with RAILS.
3. Submit the plaintext as your flag answer.
"""

CIPHERTEXT = 'Tceokatcoehakgntrcs f eeo flnebu ea i ntrnsns ic prkie dse'

RAILS = 4


def rail_fence_decrypt(text, rails):
    """Decrypt a rail fence cipher.

    Args:
        text: the ciphertext.
        rails: how many rows the zigzag used.

    Returns:
        The decrypted plaintext.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    print(rail_fence_decrypt(CIPHERTEXT, RAILS))
