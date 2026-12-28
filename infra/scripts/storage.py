#!/usr/bin/env python3
"""Manage the private development bucket through the Google Cloud CLI."""
import json
import os
import re
import subprocess
import sys


def setting(name, pattern):
    value = os.getenv(name, "")
    if not re.fullmatch(pattern, value):
        sys.exit(f"{name} 설정을 확인하세요.")
    return value


def bucket():
    return "gs://" + setting("STEADY_BUCKET", r"[a-z0-9][a-z0-9-]{1,61}[a-z0-9]")


def gcloud(*args, capture=False):
    try:
        result = subprocess.run(["gcloud", "storage", *args], check=True, stdout=subprocess.PIPE if capture else None)
        if capture:
            return json.loads(result.stdout)
    except FileNotFoundError:
        sys.exit("Google Cloud CLI를 설치하세요.")


def configure(apply):
    project = setting("STEADY_PROJECT", r"[a-z][a-z0-9-]{4,28}[a-z0-9]")
    url = bucket()
    principal = r"(user|group|serviceAccount):[\w.+-]+@[\w.-]+"
    reader = setting("STEADY_READER", principal) if os.getenv("STEADY_READER") else None
    publisher = setting("STEADY_PUBLISHER", principal)

    def query(*args):
        return gcloud("buckets", *args, "--project=" + project, "--format=json", capture=True)

    # List only buckets owned by this project. Never adopt a namesake in another project.
    def inspect():
        return next((b for b in query("list", "--raw") if b["name"] == url[5:]), None)

    print(f"{project} / {url}", flush=True)
    current = inspect()
    if current is None:
        if not apply:
            sys.exit("프로젝트에 버킷이 없습니다.")
        gcloud("buckets", "create", url, "--project=" + project, "--location=asia-northeast3",
               "--default-storage-class=STANDARD", "--public-access-prevention",
               "--uniform-bucket-level-access")
        current = inspect()

    access = (current or {}).get("iamConfiguration", {})
    if not (current and current["location"].lower() == "asia-northeast3"
            and current["storageClass"] == "STANDARD"
            and access.get("publicAccessPrevention") == "enforced"
            and access.get("uniformBucketLevelAccess", {}).get("enabled") is True):
        sys.exit("버킷 위치, 등급 또는 접근 설정이 다릅니다. 변경을 중단합니다.")

    expected = {("roles/storage.objectViewer", publisher),
                ("roles/storage.objectCreator", publisher)}

    if reader:
        expected.add(("roles/storage.objectViewer", reader))

    def missing():
        bindings = query("get-iam-policy", url).get("bindings", [])
        actual = set()
        for binding in bindings:
            role = binding["role"]
            for member in binding["members"]:
                if member.startswith(("projectOwner:", "projectEditor:", "projectViewer:")):
                    print("프로젝트 기본 권한 확인 필요", role, member)
                elif "condition" in binding or (role, member) not in expected:
                    sys.exit(f"예상 밖의 버킷 권한을 확인하세요. {role} {member}")
                else:
                    actual.add((role, member))
        return sorted(expected - actual)

    pending = missing()
    for role, member in pending:
        print("추가 필요", role, member)
        if apply:
            gcloud("buckets", "add-iam-policy-binding", url, "--project=" + project,
                   "--member=" + member, "--role=" + role, "--condition=None")
    if pending and (not apply or missing()):
        sys.exit("버킷 권한이 부족합니다.")
    print("버킷 설정과 지정한 권한을 확인했습니다. 상속 권한은 별도로 확인하세요.")


if __name__ == "__main__":
    if sys.argv[1:] not in (["check"], ["setup"]):
        sys.exit("storage.py check|setup")
    try:
        configure(sys.argv[1] == "setup")
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
