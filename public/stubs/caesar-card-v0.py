"""
Caesar's Christmas Card
-----------------------
Someone in the North Pole encrypted a Christmas card with a Caesar
shift, then forgot which shift they used. Pixel needs you to write a
`decrypt` function, then use it to read the card by trying every
possible shift - there are only 25 to check.

Task:
1. Write `decrypt(text, shift)`. It should shift every letter in
   `text` backwards by `shift` places, wrapping from 'a' back round to
   'z' (and 'A' back round to 'Z'). Leave spaces, punctuation and
   digits alone. Keep the original case of each letter.
2. Run this file. It will try every shift from 1 to 25 on CIPHERTEXT
   and print each result, so you can spot the one that reads as a
   sensible Christmas message.
3. On the challenge page, submit the last word of that message
   (lowercase, no punctuation) as your flag answer.
"""

CIPHERTEXT = 'Mehaixef femuh yi rqsa ed qdt jxu seseq cqsxydu ikhlylut'


def decrypt(text, shift):
    """Shift every letter in text backwards by `shift` places.

    Args:
        text: the text to decrypt.
        shift: how many places to shift each letter back.

    Returns:
        The decrypted text, with case and non-letters preserved.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    for shift in range(1, 26):
        print(shift, decrypt(CIPHERTEXT, shift))
