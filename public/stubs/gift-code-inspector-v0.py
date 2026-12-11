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

BATCH = ['XMAS-4268-II-2', 'XMAS-4088-BU-1', 'XMAS-0188-GV-6', 'XMAS-6350-EZ-1', 'XMAS-2159-CG-9', 'GIFT-9919-IC-8', 'XMAS-213-BZ-0', 'GIFT-5304-TX-2', 'XMAS-5701-HT-8', 'XMAS-447-PL-8', 'XMAS-0516-PV-7', 'XMAS-792-MR-7', 'XMAS-8426-FW-5', 'GIFT-8125-LQ-9', 'XMAS-2922-IJ-0', 'XMAS-7902-AH-7', 'XMAS-1100-EX-3', 'XMAS-7991-NU-9', 'XMAS-7387-DA-8', 'GIFT-5840-VO-2']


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
