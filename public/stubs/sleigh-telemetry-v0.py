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

LOG_LINES = ['TUNDRA,499', ',454', 'ARCTIC,545', 'TUNDRA,315', 'AURORA,277', 'TUNDRA,419', 'ARCTIC,312', 'GLACIER,411', 'AURORA,337', 'AURORA,563', 'AURORA,377', 'ARCTIC,544', 'TUNDRA,', 'GLACIER,252', 'TUNDRA,399', 'GLACIER,fast', 'GLACIER,', 'ARCTIC,fast', 'GLACIER,573', 'AURORA520', 'FROSTLAND,583', 'ARCTIC,415', 'AURORA,212', 'FROSTLAND,', 'GLACIER,', 'ARCTIC,', 'AURORA,413', 'GLACIER,517', 'TUNDRA,447', 'ARCTIC,578', 'AURORA,599', 'TUNDRA,473', 'AURORA,374', 'AURORA,fast', 'TUNDRA,586', ',368', 'GLACIER,509', 'FROSTLAND,434', 'FROSTLAND,562', 'GLACIER,202', 'GLACIER402', 'FROSTLAND,272', 'TUNDRA,264', 'AURORA,355', 'TUNDRA,367', 'GLACIER,471', 'FROSTLAND,385', 'TUNDRA,404', 'AURORA,371', 'AURORA,465', 'FROSTLAND,287', 'ARCTIC,375']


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
