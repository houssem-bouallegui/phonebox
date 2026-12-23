#!/usr/bin/env python3
"""Merge upstream PhoneBox main into the fork's staging branch, onto a candidate branch.

Used by .github/workflows/hermes-sync.yml. Stdlib only.

Conflict rules (see docs/DEVELOPMENT.md "Fork sync"):
- OWNED files are fork-only (the Hermes widget). On conflict our side wins.
- STOP files (signing, USB key, manifest, Gradle identity, workflows) are never resolved
  automatically: the merge is aborted and the run is blocked for a human.
- Any other conflict takes upstream's side. The MARKERS check then confirms the fork's
  features are still there, so a lost hunk blocks the run instead of shipping.

Exit codes: 0 merged or already up to date, 2 blocked for a human, 3 git error.
"""
import argparse
import os
import subprocess
import sys
from pathlib import Path

OWNED = {
    "agent/PhoneBox.Agent/GatewayStatus.cs",
    "agent/PhoneBox.Agent.Tests/HermesStatusTests.cs",
    "agent/PhoneBox.Agent.Tests/Fixtures/hermes-health.json",
    "android/app/src/main/assets/www/widgets/gateway-status.js",
    "android/app/src/main/assets/www/locale-zz-hermes.js",
    "agent/PhoneBox.Agent/GatewaySessions.cs",
    "agent/PhoneBox.Agent.Tests/HermesSessionsTests.cs",
    "agent/PhoneBox.Agent/GatewayJobs.cs",
    "agent/PhoneBox.Agent.Tests/HermesJobsTests.cs",
    "android/app/src/main/assets/www/widgets/gateway-sessions.js",
    "android/app/src/main/assets/www/widgets/gateway-jobs.js",
    "android/app/src/main/assets/www/widgets/gateway-common.js",
}
STOP = {
    "android/app/src/main/AndroidManifest.xml",
    "android/app/build.gradle.kts",
    "android/app/src/main/java/net/oxog/phonebox/deskpanel/UsbKey.kt",
    "agent/PhoneBox.Agent/UsbLink.cs",
}
STOP_PREFIXES = (".github/workflows/",)

# Text that must still be present after the merge: (file, text).
MARKERS = [
    ("agent/PhoneBox.Agent/Program.cs", "/api/hermes-status"),
    ("agent/PhoneBox.Agent/Program.cs", "houssem-bouallegui/phonebox"),
    ("agent/PhoneBox.Agent/Config.cs", "houssem-bouallegui/phonebox"),
    ("agent/PhoneBox.Agent/widgets.json", '"hermes-status"'),
    ("agent/PhoneBox.Agent/Program.cs", "/api/hermes-jobs"),
    ("agent/PhoneBox.Agent/widgets.json", '"hermes-jobs"'),
    ("android/app/src/main/assets/www/main.js", "widgets/gateway-jobs.js"),
    ("agent/PhoneBox.Agent/UsbLink.cs", "deskpanel.hermes.usb"),
    ("android/app/build.gradle.kts", "net.oxog.phonebox.deskpanel.hermes"),
    ("android/app/src/main/assets/www/main.js", "widgets/gateway-status.js"),
    ("android/app/src/main/assets/www/style.css", ".w-hermes-status"),
]


def git(*args, check=True):
    return subprocess.run(["git", *args], capture_output=True, text=True, check=check)


def report(status):
    out = os.environ.get("GITHUB_OUTPUT")
    if out:
        with open(out, "a", encoding="utf-8") as f:
            f.write(f"status={status}\n")
    print(f"sync status: {status}")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--upstream", default="upstream", help="remote name of the official repo")
    ap.add_argument("--base", default="origin/staging", help="fork branch to build on")
    ap.add_argument("--candidate", default="sync-candidate", help="local branch for the merge")
    ap.add_argument("--push", action="store_true", help="push the candidate to origin (never staging)")
    args = ap.parse_args()

    try:
        git("fetch", "--quiet", args.upstream, "main:refs/remotes/upstream/main")
        git("fetch", "--quiet", "origin", "staging")
    except subprocess.CalledProcessError as e:
        print(e.stderr, file=sys.stderr)
        return 3

    if git("merge-base", "--is-ancestor", "upstream/main", args.base, check=False).returncode == 0:
        report("uptodate")
        return 0

    git("checkout", "-B", args.candidate, args.base)
    merge = git("merge", "--no-ff", "--no-edit", "upstream/main", check=False)
    if merge.returncode != 0:
        conflicts = git("diff", "--name-only", "--diff-filter=U").stdout.split()
        blocked = [f for f in conflicts if f in STOP or f.startswith(STOP_PREFIXES)]
        if blocked:
            git("merge", "--abort", check=False)
            print("blocked: conflicts in files that are never auto-resolved:", *blocked, sep="\n  ")
            report("blocked")
            return 2
        for f in conflicts:
            git("checkout", "--ours" if f in OWNED else "--theirs", "--", f)
            git("add", "--", f)
        git("commit", "--no-edit")
        print("resolved conflicts:", *conflicts, sep="\n  ")

    missing = [(f, t) for f, t in MARKERS if t not in Path(f).read_text(encoding="utf-8")]
    if missing:
        print("blocked: fork features missing after merge:", *[f"{f} lacks {t!r}" for f, t in missing], sep="\n  ")
        report("blocked")
        return 2

    if args.push:
        git("push", "--force", "origin", f"{args.candidate}:refs/heads/{args.candidate}")
    report("merged")
    return 0


if __name__ == "__main__":
    sys.exit(main())
