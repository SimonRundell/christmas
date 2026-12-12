#!/usr/bin/env python3
"""
Authoring pipeline for Operation Permafrost (DESIGN.md 7.7).

For every challenge folder under challenges-src/, and every variant
from 0 to config.variantCount - 1:
  1. Seed a generator deterministically from salt, challenge id, variant.
  2. Call generate(rng, variant) for variant data, cases(rng, variant,
     data) for test inputs.
  3. Render the stub into public/stubs/<id>-v<n>.py.
  4. Run solution.py against the data (via the real harness) to get
     flag answers and test-case hashes.
  5. Write visible-case plain values and hashes for everything else
     into src/data/challenges.generated.json.
  6. Self-check: the solution passes every checkpoint; the untouched
     stub passes none; stub and solution parse as Python 3.9; no
     hidden answer sits in the generated JSON as plain text.

Run with: python tools/build_challenges.py
"""

import ast
import hashlib
import importlib.util
import json
import random
import sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
CHALLENGES_SRC = ROOT / "challenges-src"
STUBS_DIR = ROOT / "public" / "stubs"
DATA_PATH = ROOT / "src" / "data" / "challenges.generated.json"
HARNESS_PATH = ROOT / "src" / "python" / "harness.py"
CONFIG_PATH = ROOT / ".config.json"
CONFIG_EXAMPLE_PATH = ROOT / ".config.example.json"

# Mirrors src/checking/normalise.js exactly. Keep both in sync.
NORMALISE_MODES = {
    "exact": lambda s: s,
    "trim": lambda s: s.strip(),
    "lower": lambda s: s.strip().lower(),
    "digits": lambda s: "".join(ch for ch in s if ch.isdigit()),
    "words": lambda s: " ".join(
        "".join(ch for ch in word if ch.isalnum()) for word in s.strip().lower().split()
    ).strip(),
}


def normalise_answer(raw, mode):
    try:
        return NORMALISE_MODES[mode](raw)
    except KeyError:
        raise ValueError(f"Unknown normalisation mode: {mode}") from None


def load_config():
    path = CONFIG_PATH if CONFIG_PATH.exists() else CONFIG_EXAMPLE_PATH
    return json.loads(path.read_text(encoding="utf-8"))


def load_module_from_path(path, name):
    spec = importlib.util.spec_from_file_location(name, path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    return module


def seed_for(salt, challenge_id, variant):
    """Deterministic seed: same inputs always produce the same data."""
    digest = hashlib.sha256(f"{salt}|{challenge_id}|{variant}".encode("utf-8")).hexdigest()
    return int(digest[:16], 16)


def render_stub(template_text, data):
    rendered = template_text
    for key, value in data.items():
        rendered = rendered.replace("{{" + key + "}}", str(value))
    return rendered


def _without_hashes(obj):
    """Deep-copy obj with every "expectedHash" key removed. Hex digests
    are long random strings of digits and a-f, so a short numeric
    answer (e.g. a flag of "6") is almost guaranteed to turn up inside
    one by coincidence; stripping them first keeps the leak check below
    meaningful instead of forever false-positiving on short answers."""
    if isinstance(obj, dict):
        return {k: _without_hashes(v) for k, v in obj.items() if k != "expectedHash"}
    if isinstance(obj, list):
        return [_without_hashes(item) for item in obj]
    return obj


def assert_no_plain_leak(variant_payload, hidden_values):
    """Self-check 6 (DESIGN.md 7.7): no hidden answer sits in the
    generated JSON as plain text anywhere other than a visible case.

    Compares the JSON-quoted form of each hidden value (not a raw
    substring: a raw search false-positives constantly, since a short
    numeric flag like "6" is near-guaranteed to appear inside some
    unrelated hex hash digest or weight field). Values under 3
    characters are skipped outright: too short to meaningfully leak,
    and the main source of spurious matches.
    """
    blob = json.dumps(_without_hashes(variant_payload))
    for value in hidden_values:
        already_quoted = isinstance(value, str) and value.startswith('"') and value.endswith('"')
        raw = value[1:-1] if already_quoted else value
        if not raw or len(str(raw)) < 3:
            continue
        quoted = value if already_quoted else json.dumps(value)
        if quoted in blob:
            raise AssertionError(f"Hidden answer '{raw}' leaked into generated JSON in plain text.")


def build_tests_checkpoint(checkpoint, data, case_specs, solution_text, stub_text, salt, harness):
    function_name = checkpoint["functionName"]
    eval_cases = [{"index": c["index"], "args": c["args"]} for c in case_specs]
    evaluated = harness.permafrost_eval(solution_text, function_name, eval_cases)
    values_by_index = {item["index"]: item["value"] for item in evaluated}

    cases_out = []
    hidden_values = []
    for case in case_specs:
        value = values_by_index[case["index"]]
        canonical = harness.canonical_json(value)
        expected_hash = harness.hash_value(salt, checkpoint["id"], case["index"], value)
        entry = {
            "index": case["index"],
            "args": case["args"],
            "visible": case["visible"],
            "expectedHash": expected_hash,
        }
        if case["visible"]:
            entry["expected"] = json.loads(canonical)
        else:
            hidden_values.append(canonical)
        cases_out.append(entry)

    checkpoint_out = {
        "id": checkpoint["id"],
        "kind": "tests",
        "weight": checkpoint["weight"],
        "functionName": function_name,
        "cases": cases_out,
    }

    # Self-check: the solution passes, through the real checking path.
    solution_result = harness.permafrost_check(solution_text, function_name, cases_out, salt, checkpoint["id"])
    if solution_result["error"] is not None:
        raise AssertionError(f"Solution raised on checkpoint {checkpoint['id']}: {solution_result['error']}")
    if not all(c["passed"] for c in solution_result["cases"]):
        raise AssertionError(f"Solution failed its own checkpoint {checkpoint['id']}")

    # Self-check: the untouched stub scores nothing.
    stub_result = harness.permafrost_check(stub_text, function_name, cases_out, salt, checkpoint["id"])
    if any(c["passed"] for c in stub_result["cases"]):
        raise AssertionError(f"Untouched stub scored points on checkpoint {checkpoint['id']}")

    return checkpoint_out, hidden_values


def build_flag_checkpoint(checkpoint, data, salt):
    answer = data["flags"][checkpoint["id"]]
    normalised = normalise_answer(answer, checkpoint["normalise"])
    expected_hash = hashlib.sha256(f"{salt}|{checkpoint['id']}|{normalised}".encode("utf-8")).hexdigest()
    checkpoint_out = {
        "id": checkpoint["id"],
        "kind": "flag",
        "prompt": checkpoint.get("prompt", ""),
        "example": checkpoint.get("example", ""),
        "weight": checkpoint["weight"],
        "normalise": checkpoint["normalise"],
        "expectedHash": expected_hash,
    }
    return checkpoint_out, [normalised]


def build_challenge(folder, config, harness):
    meta = json.loads((folder / "meta.json").read_text(encoding="utf-8"))
    challenge_id = meta["id"]
    generate_module = load_module_from_path(folder / "generate.py", f"{challenge_id}_generate")
    solution_text = (folder / "solution.py").read_text(encoding="utf-8")
    stub_template = (folder / "stub.py.tmpl").read_text(encoding="utf-8")

    ast.parse(solution_text, filename=f"{challenge_id}-solution.py", feature_version=(3, 9))

    salt = config["salt"]
    variant_count = config["variantCount"]
    variants_out = []

    for variant in range(variant_count):
        rng = random.Random(seed_for(salt, challenge_id, variant))
        data = generate_module.generate(rng, variant)
        case_specs = generate_module.cases(rng, variant, data)

        stub_text = render_stub(stub_template, data)
        ast.parse(stub_text, filename=f"{challenge_id}-v{variant}-stub.py", feature_version=(3, 9))

        checkpoints_out = []
        hidden_values = []
        for checkpoint in meta["checkpoints"]:
            if checkpoint["kind"] == "tests":
                checkpoint_out, hidden = build_tests_checkpoint(
                    checkpoint, data, case_specs, solution_text, stub_text, salt, harness
                )
            elif checkpoint["kind"] == "flag":
                checkpoint_out, hidden = build_flag_checkpoint(checkpoint, data, salt)
            else:
                raise ValueError(f"Unknown checkpoint kind: {checkpoint['kind']}")
            checkpoints_out.append(checkpoint_out)
            hidden_values.extend(hidden)

        variant_out = {"variant": variant, "checkpoints": checkpoints_out}
        assert_no_plain_leak(variant_out, hidden_values)

        stub_path = STUBS_DIR / f"{challenge_id}-v{variant}.py"
        stub_path.write_text(stub_text, encoding="utf-8")

        variants_out.append(variant_out)

    return {
        "id": challenge_id,
        "tier": meta["tier"],
        "title": meta["title"],
        "topics": meta["topics"],
        "estMinutes": meta["estMinutes"],
        "basePoints": meta["basePoints"],
        "story": meta["story"],
        "brief": meta["brief"],
        "hints": meta["hints"],
        "notes": meta["notes"],
        "checkpointMeta": [
            {"id": c["id"], "kind": c["kind"], "weight": c["weight"]} for c in meta["checkpoints"]
        ],
        "variants": variants_out,
    }


def main():
    config = load_config()
    harness = load_module_from_path(HARNESS_PATH, "permafrost_harness")
    STUBS_DIR.mkdir(parents=True, exist_ok=True)
    DATA_PATH.parent.mkdir(parents=True, exist_ok=True)

    challenges = []
    for folder in sorted(CHALLENGES_SRC.iterdir()):
        if not folder.is_dir() or not (folder / "meta.json").exists():
            continue
        print(f"Building {folder.name}...")
        challenges.append(build_challenge(folder, config, harness))

    core_points = sum(c["basePoints"] for c in challenges if c["tier"] != "bonus")
    core_challenge_count = sum(1 for c in challenges if c["tier"] != "bonus")
    if core_challenge_count >= 12 and core_points != config["coreMaxPoints"]:
        raise AssertionError(
            f"coreMaxPoints mismatch: config says {config['coreMaxPoints']}, challenges sum to {core_points}"
        )

    DATA_PATH.write_text(json.dumps({"challenges": challenges}, indent=2, sort_keys=True), encoding="utf-8")
    print(f"Built {len(challenges)} challenge(s), {sum(len(c['variants']) for c in challenges)} variant set(s).")
    return 0


if __name__ == "__main__":
    sys.exit(main())
