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

BATCH = ['XMAS-3028-YT-3', 'XMAS-7044-FU-7', 'XMAS-903-LR-9', 'XMAS-370-CT-7', 'GIFT-9176-TZ-5', 'XMAS-379-AD-0', 'XMAS-8147-AE-8', 'XMAS-308-GY-1', 'GIFT-1355-TC-5', 'XMAS-2644-NL-6', 'XMAS-272-LS-3', 'XMAS-1951-BG-1', 'XMAS-836-HW-7', 'XMAS-7970-GE-0', 'XMAS-528-JC-2', 'XMAS-3341-GM-6', 'XMAS-8338-PA-0', 'XMAS-2405-LD-7', 'XMAS-3165-AJ-4', 'XMAS-7856-OY-1']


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
