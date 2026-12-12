"""
Frequency Forensics
---------------------
Permafrost's last note is scrambled with a simple substitution: every
letter always stands in for the same other letter, but nobody knows
which maps to which.

Task:
1. `letter_frequencies` and `apply_key` below are already finished -
   you don't need to change them.
2. Use `letter_frequencies(CIPHERTEXT)` to see which cipher letters
   are most common. In English, `e` and `t` are usually the most
   common letters, and `the`, `and`, `to` are usually the most common
   short words.
3. Build up `KEY_MAP` (a dict of `{cipher_letter: plain_letter}`) a
   few pairs at a time, and check your progress with
   `apply_key(CIPHERTEXT, KEY_MAP)`. Letters you haven't mapped yet
   are left alone, so the message clears up gradually.
4. The finished message ends with a sentence about the secret. Submit
   the last word of that sentence as your answer.
"""

CIPHERTEXT = 'Dgw kzoivgzn gev bwwm oymmqmc bwgqms vhgwsyjw lzo vwawoej sepv mzk ems wawop wjl zm wawop vgqld gev bwwm eviws dz vdep jedwo dgem yvyej dz gwjn hedhg yn bwlzow dgw bqc mqcgd lqmejjp eooqawv. Vjwsv ems jqvdv ems oqbbzmv ems jebwjv eow nqjws wawopkgwow pzy jzzi, ems dgw kgzjw njehw vtwjjv zl nqmw mwwsjwv ems gzd hzhze lozt sekm ymdqj kwjj nevd tqsmqcgd. Dgw kzoivgzn cwmwoedzo owvdeodv kqdg dgw kzos vmzksoqld.'


def letter_frequencies(text):
    """How often each letter appears in text, case-insensitive.

    Args:
        text: the text to count letters in.

    Returns:
        A dict of {letter: count}, letters only.
    """
    counts = {}
    for ch in text.lower():
        if ch.isalpha():
            counts[ch] = counts.get(ch, 0) + 1
    return counts


def apply_key(text, key_map):
    """Apply a substitution key to text, case-preserved.

    Args:
        text: the ciphertext.
        key_map: dict of {cipher_letter: plain_letter}, lowercase keys
            and values. A cipher letter missing from key_map is left
            unchanged.

    Returns:
        The text with every mapped letter substituted.
    """
    result = []
    for ch in text:
        if ch.isalpha():
            replacement = key_map.get(ch.lower(), ch.lower())
            result.append(replacement.upper() if ch.isupper() else replacement)
        else:
            result.append(ch)
    return "".join(result)


# Build this up as you crack more letters, e.g. {"q": "e", "z": "t"}.
KEY_MAP = {}


if __name__ == "__main__":
    print("Letter frequencies:", sorted(letter_frequencies(CIPHERTEXT).items(), key=lambda item: -item[1]))
    print(apply_key(CIPHERTEXT, KEY_MAP))
