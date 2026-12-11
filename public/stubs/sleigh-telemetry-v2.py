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

LOG_LINES = ['GLACIER,441', 'TUNDRA,218', 'ARCTIC,354', 'TUNDRA,363', 'ARCTIC,430', 'GLACIER,542', 'GLACIER,', 'TUNDRA395', 'GLACIER,504', 'ARCTIC426', 'GLACIER,578', 'AURORA,570', 'GLACIER,228', 'ARCTIC,505', 'FROSTLAND,208', 'GLACIER,551', 'ARCTIC,229', 'ARCTIC,496', 'GLACIER,560', 'FROSTLAND,367', 'FROSTLAND,240', 'ARCTIC,372', 'FROSTLAND,295', 'AURORA,595', 'FROSTLAND,474', 'TUNDRA,381', 'GLACIER,299', 'TUNDRA,489', 'ARCTIC,437', 'ARCTIC,565', 'TUNDRA,484', 'AURORA,300', 'GLACIER,', 'TUNDRA570', 'ARCTIC,482', 'TUNDRA541', 'AURORA,496', 'AURORA,592', 'FROSTLAND,434', 'ARCTIC,452', 'AURORA,321', 'FROSTLAND,279', 'ARCTIC,405', 'FROSTLAND402', 'ARCTIC,355', 'ARCTIC,476', 'AURORA,278', 'FROSTLAND,fast', 'ARCTIC,fast']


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
