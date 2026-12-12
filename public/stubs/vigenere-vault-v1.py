"""
The Vigenere Vault
--------------------
The vault door's keypad takes a passphrase, but the only copy of it
was encrypted with a keyword nobody remembers writing down.

Task:
1. Write `decrypt_vigenere(text, key)`. A Vigenere cipher shifts each
   letter by a different amount, cycling through the letters of `key`
   (A=0, B=1, ... Z=25), skipping the key forward only on letters -
   spaces and punctuation pass through unchanged and don't consume a
   key letter. Keep the original case.
2. Run this file on CIPHERTEXT with KEY.
3. Submit the one code word the message tells you (not the whole
   sentence) as your answer.
"""

CIPHERTEXT = 'Swlv ewzbi ytmaw ewm tscs xxvntt qs fctlgv ipb ltcobw'

KEY = 'PIXEL'


def decrypt_vigenere(text, key):
    """Decrypt a Vigenere-ciphered text with the given key.

    Args:
        text: the ciphertext.
        key: the keyword used to encrypt it.

    Returns:
        The decrypted text, with case and non-letters preserved.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    print(decrypt_vigenere(CIPHERTEXT, KEY))
