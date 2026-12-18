#!/usr/bin/env python3
"""Validate Sentinel AI Service OpenAPI contracts.

Requires: pyyaml, openapi-spec-validator (installed via services/ai-runtime
requirements-dev.lock in CI/local verification).
"""

from __future__ import annotations

from pathlib import Path
import sys

import yaml
from openapi_spec_validator import validate

ROOT = Path(__file__).resolve().parents[1]
CONTRACT_DIR = ROOT / "packages" / "contracts" / "openapi"

EXPECTED = {
    "business-api.v1.yaml": "/api/v1/health",
    "ai-runtime.v1.yaml": "/api/v1/health",
}


def main() -> int:
    files = sorted(CONTRACT_DIR.glob("*.yaml"))
    if not files:
        print(f"ERROR: no contracts found in {CONTRACT_DIR}")
        return 1

    for path in files:
        spec = yaml.safe_load(path.read_text(encoding="utf-8"))
        if not isinstance(spec, dict):
            print(f"ERROR: {path.name} is not a YAML mapping")
            return 1
        validate(spec)
        paths = list((spec.get("paths") or {}).keys())
        print(f"OK {path.name}: {spec.get('info', {}).get('title')} {spec.get('info', {}).get('version')} paths={paths}")
        expected_path = EXPECTED.get(path.name)
        if expected_path and expected_path not in paths:
            print(f"ERROR: {path.name} is missing expected path {expected_path}")
            return 1

    print(f"Validated {len(files)} contract(s) in {CONTRACT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
