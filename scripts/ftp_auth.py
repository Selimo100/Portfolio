"""Shared FTP login for the deploy scripts: says when it logs in, asks when it must.

Credentials come from .env.deploy. Anything missing there (or a rejected
password) is asked for in the terminal — typed input is hidden and never saved.
"""
from __future__ import annotations

import sys
from ftplib import FTP_TLS, error_perm, all_errors
from getpass import getpass

MAX_TRIES = 3


def _ask(env: dict[str, str], key: str, label: str, secret: bool) -> None:
    if not sys.stdin.isatty():
        sys.exit(f"\nMissing {key} in .env.deploy and no terminal to ask in.")
    prompt = f"   {label}: "
    value = getpass(prompt) if secret else input(prompt)
    if not value.strip():
        sys.exit("\nNo value entered — aborting.")
    env[key] = value.strip()


def login(ftp: FTP_TLS, env: dict[str, str]) -> None:
    """Log in, announcing it first and prompting for whatever is missing."""
    print(f"\n🔐 Login — {env['FTP_HOST']}")
    if not env.get("FTP_USER"):
        print("   FTP_USER is not in .env.deploy — please enter it now.")
        _ask(env, "FTP_USER", "FTP username", secret=False)
    if not env.get("FTP_PASSWORD"):
        print(f"   FTP_PASSWORD is not in .env.deploy — please type it for '{env['FTP_USER']}'.")
        print("   (nothing shows while you type; it is not saved)")
        _ask(env, "FTP_PASSWORD", "FTP password", secret=True)
    else:
        print(f"   Using user '{env['FTP_USER']}' and the password from .env.deploy.")

    for attempt in range(1, MAX_TRIES + 1):
        try:
            ftp.login(env["FTP_USER"], env["FTP_PASSWORD"])
            print("   ✅ Logged in.\n")
            return
        except error_perm as error:
            print(f"   ❌ Login rejected by the server ({error}).")
            if attempt == MAX_TRIES:
                sys.exit("   Giving up. Fix FTP_USER / FTP_PASSWORD in .env.deploy and try again.")
            print(f"   Try again ({attempt}/{MAX_TRIES - 1} retries used) — wrong username or password?")
            _ask(env, "FTP_USER", "FTP username", secret=False)
            _ask(env, "FTP_PASSWORD", "FTP password", secret=True)
