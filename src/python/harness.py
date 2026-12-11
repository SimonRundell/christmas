"""
Operation Permafrost: Python test harness (DESIGN.md 7.4, 7.5).

Shipped as text (bundled into pythonWorker.js via a `?raw` import) and
run once inside Pyodide after it loads. Also imported directly, as a
plain Python module, by tools/build_challenges.py, so the authoring
pipeline hashes answers with exactly the same code the browser runs at
checking time. There must be only one implementation of this logic.

No third-party imports: this file has to run unmodified both inside
Pyodide (core + stdlib only, DESIGN.md 7.4) and under a vanilla
CPython 3.9+ interpreter (the authoring pipeline).
"""

import contextlib
import copy
import hashlib
import io
import json
import traceback

OUTPUT_CAP = 20000


def _forbidden_input(*_args, **_kwargs):
    raise RuntimeError("This challenge does not need input().")


def canonical_json(value):
    """Serialise value the same way on every call, so two equal values
    always hash the same (DESIGN.md 7.4 step 4)."""
    return json.dumps(value, sort_keys=True, separators=(",", ":"))


def hash_value(salt, checkpoint_id, case_index, value):
    """sha256(salt|checkpointId|caseIndex|canonicalJSON) for a tests case."""
    canonical = canonical_json(value)
    payload = f"{salt}|{checkpoint_id}|{case_index}|{canonical}"
    return hashlib.sha256(payload.encode("utf-8")).hexdigest()


def _trim_traceback(exc):
    """Keep only the frames that belong to the student's own source
    (filename "<student>"), so harness frames never show up (DESIGN.md
    7.4: 'Tracebacks ... drop frames that belong to the harness')."""
    frames = traceback.extract_tb(exc.__traceback__)
    student_frames = [frame for frame in frames if frame.filename == "<student>"]
    formatted = traceback.format_list(student_frames)
    formatted.append(f"{type(exc).__name__}: {exc}\n")
    return "".join(formatted)


def permafrost_run(code):
    """Execute student code once (the "Run" button). Captures stdout and
    stderr; returns a plain dict, JSON-serialisable on the JS side.
    @returns {{stdout: str, stderr: str, error: str|None}}
    """
    namespace = {"__name__": "__main__", "input": _forbidden_input}
    stdout = io.StringIO()
    stderr = io.StringIO()
    error = None
    try:
        with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
            exec(compile(code, "<student>", "exec"), namespace)
    except Exception as exc:  # noqa: BLE001 - must not crash the worker
        error = _trim_traceback(exc)
    return {
        "stdout": stdout.getvalue()[:OUTPUT_CAP],
        "stderr": stderr.getvalue()[:OUTPUT_CAP],
        "error": error,
    }


def permafrost_check(code, function_name, cases, salt, checkpoint_id):
    """Run `function_name` from student code against each case and
    compare its hash against the stored `expectedHash` (DESIGN.md 7.4
    test harness behaviour, steps 1-6).

    cases: list of {"index": int, "args": [...], "visible": bool,
                     "expectedHash": str}
    @returns {{stdout: str, stderr: str, error: str|None, cases: list}}
    """
    namespace = {"__name__": "__main__", "input": _forbidden_input}
    stdout = io.StringIO()
    stderr = io.StringIO()
    import_error = None
    try:
        with contextlib.redirect_stdout(stdout), contextlib.redirect_stderr(stderr):
            exec(compile(code, "<student>", "exec"), namespace)
    except Exception as exc:  # noqa: BLE001
        import_error = _trim_traceback(exc)

    results = []
    if import_error is None:
        func = namespace.get(function_name)
        if func is None or not callable(func):
            import_error = f"Function `{function_name}` not found. Check the name and spelling."
        else:
            for case in cases:
                index = case["index"]
                try:
                    value = func(*copy.deepcopy(case["args"]))
                    try:
                        canonical = canonical_json(value)
                    except TypeError:
                        results.append({
                            "index": index,
                            "passed": False,
                            "error": "Your function returned something I cannot compare, such as a set.",
                            "actual": None,
                        })
                        continue
                    actual_hash = hashlib.sha256(
                        f"{salt}|{checkpoint_id}|{index}|{canonical}".encode("utf-8")
                    ).hexdigest()
                    results.append({
                        "index": index,
                        "passed": actual_hash == case["expectedHash"],
                        "error": None,
                        "actual": json.loads(canonical) if case.get("visible") else None,
                    })
                except Exception as exc:  # noqa: BLE001 - one bad case must not hide the rest
                    results.append({"index": index, "passed": False, "error": _trim_traceback(exc), "actual": None})

    return {
        "stdout": stdout.getvalue()[:OUTPUT_CAP],
        "stderr": stderr.getvalue()[:OUTPUT_CAP],
        "error": import_error,
        "cases": results,
    }


def permafrost_eval(code, function_name, cases):
    """Authoring-only: run function_name for each case and return the raw
    values, with no hashing or comparison. Used by
    tools/build_challenges.py to compute expected answers from the
    reference solution. Never shipped to the browser, and deliberately
    does not catch exceptions: a solution that errors should fail the
    build loudly (DESIGN.md 7.7, self-check).

    cases: list of {"index": int, "args": [...]}
    @returns list of {"index": int, "value": <python object>}
    """
    namespace = {"__name__": "__main__", "input": _forbidden_input}
    exec(compile(code, "<solution>", "exec"), namespace)
    func = namespace[function_name]
    return [{"index": case["index"], "value": func(*copy.deepcopy(case["args"]))} for case in cases]
