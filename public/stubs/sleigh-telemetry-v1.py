"""
Sleigh Telemetry
------------------
The sleigh's flight recorder survived the storm, but some lines of its
log got corrupted on the way back.

Task:
1. Write `parse_telemetry(lines)`. Each line looks like
   "REGION,SPEED" (e.g. "ARCTIC,412"). Some lines are corrupted:
   missing a comma, a non-numeric speed, or an empty field. Skip
   those, but count them. Return a dict
   `{"region": ..., "maxSpeed": ..., "badLines": ...}` where `region`
   is whichever valid region reached the single highest speed
   overall, `maxSpeed` is that speed, and `badLines` is how many lines
   you skipped.
2. Run this file on LOG_LINES.
3. Submit `REGION:MAXSPEED:BADLINES` as your flag answer.
"""

LOG_LINES = ['FROSTLAND,291', 'TUNDRA,225', 'GLACIER,213', 'GLACIER,427', 'TUNDRA,216', 'GLACIER,', 'ARCTIC,285', 'FROSTLAND,375', 'AURORA,324', 'FROSTLAND,226', 'GLACIER,364', 'ARCTIC,494', 'FROSTLAND,504', 'FROSTLAND,388', 'GLACIER,249', 'AURORA,420', 'GLACIER,486', 'FROSTLAND,210', 'ARCTIC,505', 'GLACIER437', 'ARCTIC,305', 'ARCTIC,381', 'ARCTIC,296', 'AURORA,542', 'FROSTLAND,', 'ARCTIC,494', 'AURORA,568', 'AURORA398', 'FROSTLAND,234', 'GLACIER518', 'GLACIER,337', 'GLACIER,242', 'TUNDRA,490', 'AURORA,422', 'FROSTLAND,209', 'TUNDRA,479', 'FROSTLAND,fast', 'ARCTIC,470', 'GLACIER,435', 'AURORA,274', 'ARCTIC,559', 'ARCTIC,341', 'AURORA,562', 'AURORA,576', 'GLACIER,fast', 'GLACIER,372', 'AURORA,550', 'AURORA,']


def parse_telemetry(lines):
    """Parse REGION,SPEED log lines, skipping corrupted ones.

    Args:
        lines: list of log line strings.

    Returns:
        {"region": str, "maxSpeed": int, "badLines": int} for the
        region that reached the single highest valid speed.
    """
    # TODO: replace this with your own code.
    raise NotImplementedError


if __name__ == "__main__":
    result = parse_telemetry(LOG_LINES)
    print(result)
    print(f"{result['region']}:{result['maxSpeed']}:{result['badLines']}")
