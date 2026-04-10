#!/usr/bin/env python
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path
import tomllib

ROOT = Path(__file__).resolve().parents[1]
EXAMPLE_CFG = ROOT / "local.machine.example.toml"
LOCAL_CFG = ROOT / "local.machine.toml"


def _quote_toml(value: str) -> str:
    return '"' + value.replace('\\', '\\\\').replace('"', '\\"') + '"'


def _version(path_or_name: str) -> str:
    try:
        cp = subprocess.run([path_or_name, "--version"], capture_output=True, text=True, timeout=20)
        out = (cp.stdout or cp.stderr or "").strip()
        return out.splitlines()[0] if out else ""
    except Exception:
        return ""


def _find_tool(name: str, candidates: list[Path]) -> dict[str, str]:
    by_path = shutil.which(name)
    if by_path:
        return {
            "name": name,
            "status": "ok",
            "source": "PATH",
            "path": by_path,
            "version": _version(by_path),
        }

    if os.name == "nt":
        for c in candidates:
            if c.exists():
                return {
                    "name": name,
                    "status": "ok",
                    "source": "ABSOLUTE",
                    "path": str(c),
                    "version": _version(str(c)),
                }

    return {"name": name, "status": "missing", "source": "NONE", "path": "", "version": ""}


def _ensure_config() -> dict:
    if not LOCAL_CFG.exists():
        if not EXAMPLE_CFG.exists():
            raise FileNotFoundError(f"Missing {EXAMPLE_CFG}")
        shutil.copyfile(EXAMPLE_CFG, LOCAL_CFG)

    return tomllib.loads(LOCAL_CFG.read_text(encoding="utf-8"))


def _write_runtime_files(cfg: dict) -> list[str]:
    frontend = cfg["frontend"]
    backend = cfg["backend"]

    services = (
        "[http]\n"
        f"port = {int(backend['http_port'])}\n\n"
        "[jwt_verify]\n"
        f"url = {_quote_toml(str(backend['jwt_verify_url']))}\n"
        f"header = {_quote_toml(str(backend['jwt_verify_header']))}\n"
        f"token = {_quote_toml(str(backend['jwt_verify_token']))}\n\n"
        "[[db]]\n"
        "name = \"default\"\n"
        f"url = {_quote_toml(str(backend['db_url']))}\n"
        f"max_connections = {int(backend['db_max_connections'])}\n"
        f"min_connections = {int(backend['db_min_connections'])}\n"
        f"connect_timeout = {int(backend['db_connect_timeout'])}\n"
        f"idle_timeout = {int(backend['db_idle_timeout'])}\n"
        f"sql_logging = {'true' if bool(backend['db_sql_logging']) else 'false'}\n"
    )

    backend_env = f"DATABASE_URL={backend['db_url']}\n"

    frontend_env = (
        f"VITE_WEB_API_PROXY={frontend['web_api_proxy']}\n\n"
        f"VITE_ADMIN_API_PROXY={frontend['admin_api_proxy']}\n\n"
        f"VITE_AUTH_PROXY={frontend['auth_proxy']}\n\n"
        f"VITE_FILE_PROXY={frontend['file_proxy']}\n"
    )

    out_services = ROOT / "backend" / "config" / "services.toml"
    out_backend_env = ROOT / "backend" / ".env"
    out_front_dev = ROOT / "frontend" / ".env.development.local"
    out_front_prod = ROOT / "frontend" / ".env.production.local"

    out_services.parent.mkdir(parents=True, exist_ok=True)
    out_backend_env.parent.mkdir(parents=True, exist_ok=True)
    out_front_dev.parent.mkdir(parents=True, exist_ok=True)

    out_services.write_text(services, encoding="utf-8")
    out_backend_env.write_text(backend_env, encoding="utf-8")
    out_front_dev.write_text(frontend_env, encoding="utf-8")
    out_front_prod.write_text(frontend_env, encoding="utf-8")

    return [str(out_services), str(out_backend_env), str(out_front_dev), str(out_front_prod)]


def main() -> int:
    parser = argparse.ArgumentParser(description="Template auto-prepare: detect tools + generate local runtime config")
    parser.add_argument("--json", action="store_true")
    args = parser.parse_args()

    home = Path.home()
    program_files = Path(os.environ.get("ProgramFiles", r"C:\\Program Files"))

    checks = [
        _find_tool("rustc", [home / ".cargo" / "bin" / "rustc.exe"]),
        _find_tool("cargo", [home / ".cargo" / "bin" / "cargo.exe"]),
        _find_tool("cargo-generate", [home / ".cargo" / "bin" / "cargo-generate.exe"]),
        _find_tool("docker", [program_files / "Docker" / "Docker" / "resources" / "bin" / "docker.exe"]),
    ]

    missing = [c["name"] for c in checks if c["status"] != "ok"]

    cfg = _ensure_config()
    generated = _write_runtime_files(cfg)

    payload = {
        "success": len(missing) == 0,
        "missing": missing,
        "checks": checks,
        "generated": generated,
        "message": "Install only missing tools if any; do not reinstall tools already found by ABSOLUTE path.",
    }

    if args.json:
        print(json.dumps(payload, ensure_ascii=False, indent=2))
    else:
        if missing:
            print("[auto_prepare] missing tools:", ", ".join(missing))
        else:
            print("[auto_prepare] all required tools are available")
        print("[auto_prepare] runtime config generated")

    return 0 if len(missing) == 0 else 2


if __name__ == "__main__":
    raise SystemExit(main())
