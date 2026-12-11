"""
Gift Code Inspector
---------------------
The gift-wrapping line prints a code on every parcel, but the
printer's been skipping validation checks and nobody's sure how many
of today's batch are actually readable by the scanner.

Task:
1. Write `is_valid(code)`. A valid code looks like "XMAS-1234-AB-7":
   the literal text "XMAS", a hyphen, exactly 4 digits, a hyphen,
   exactly 2 uppercase letters, a hyphen, and one checksum digit. The
   checksum is `(d1*1 + d2*2 + d3*3 + d4*4 + letterValue) % 10`, where
   `letterValue` is `(A-value of the first letter) + 2 * (A-value of
   the second letter)` and the A-value of a letter is its position
   from A=0. Anything that doesn't match this shape at all is invalid
   too.
2. Run this file on BATCH.
3. Submit `count:firstValidCode` as your flag answer.
"""

BATCH = ['XMAS-4027-ZH-7', 'XMAS-1846-GV-1', 'XMAS-8061-XJ-1', 'XMAS-6677-RD-7', 'XMAS-4176-BQ-4', 'XMAS-0553-MA-2', 'XMAS-636-KJ-8', 'XMAS-197-ZS-3', 'XMAS-748-US-3', 'XMAS-4741-RA-1', 'XMAS-974-BQ-8', 'XMAS-6339-GY-1', 'XMAS-0377-IN-9', 'XMAS-6379-AZ-4', 'GIFT-6721-QX-2', 'XMAS-6693-KE-5', 'GIFT-3251-NA-9', 'XMAS-876-IC-8', 'XMAS-4085-LB-1', 'XMAS-4589-XN-3']


def is_valid(code):
    """Check a gift code's shape and checksum.

    Args:
        code: the code string, e.g. "XMAS-1234-AB-7".

    Returns:
        True if the code matches the shape and its checksum is correct.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    valid = [code for code in BATCH if is_valid(code)]
    print("Valid codes:", valid)
    print(f"{len(valid)}:{valid[0] if valid else 'none'}")
