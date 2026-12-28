"""Pin the KIS Samsung Electronics CSV to its content hash."""
import csv
from datetime import date
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from storage import bucket, gcloud

MANIFEST = Path("infra/gcp/005930.json")
CACHE = Path(".prices")
LOCAL = CACHE / "005930.csv"
CANDIDATE = CACHE / "candidate.csv"
SEED = Path("apps/backend/engine/data/005930.csv")


def metadata(path):
    rows = path.read_bytes()
    reader = csv.reader(rows.decode("ascii").splitlines())
    if next(reader, []) != "date,open,high,low,close,volume".split(","):
        sys.exit("일봉 헤더가 올바르지 않습니다.")
    dates = []
    for day, *values in reader:
        opened, high, low, close, volume = map(int, values)
        trade = date.fromisoformat(day)
        if (trade.weekday() >= 5 or (dates and day <= dates[-1]) or volume < 0
                or not 0 < low <= min(opened, close) <= max(opened, close) <= high):
            sys.exit(f"일봉 값이나 거래일 순서를 확인하세요. {day}")
        dates.append(day)
    if not dates:
        sys.exit("일봉이 비어 있습니다.")
    digest = sha256(rows).hexdigest()
    return {"object": f"prices/KRX/005930/{digest}.csv", "sha256": digest,
            "source": "KIS", "currency": "KRW", "adjusted": False,
            "start": dates[0], "end": dates[-1], "rows": len(dates)}


def matches(path, expected):
    return path.is_file() and sha256(path.read_bytes()).hexdigest() == expected["sha256"]


def pull():
    if not MANIFEST.exists():
        sys.exit("게시된 데이터 목록이 없습니다.")
    expected = json.loads(MANIFEST.read_text())
    if matches(LOCAL, expected):
        return
    with TemporaryDirectory(dir=CACHE) as folder:
        temp = Path(folder) / "download.csv"
        gcloud("cp", bucket() + "/" + expected["object"], str(temp))
        if metadata(temp) != expected:
            sys.exit("내려받은 일봉이 지정 버전과 다릅니다. 기존 파일을 유지합니다.")
        temp.replace(LOCAL)


def collect():
    if MANIFEST.exists():
        pull()
    with TemporaryDirectory(dir=CACHE) as folder:
        temp = Path(folder).resolve() / "candidate.csv"
        shutil.copyfile(LOCAL if MANIFEST.exists() else SEED, temp)
        result = subprocess.run(["gradle", ":price-sync:bootRun", "--args=--prices.cron=-"],
                                env={**os.environ, "PRICE_PROVIDER": "kis", "PRICES_FILE": str(temp)})
        if result.returncode:
            sys.exit(result.returncode)
        print(metadata(temp))
        temp.replace(CANDIDATE)


def dates(path):
    return {line[:10] for line in path.read_bytes().splitlines()[1:]}


def publish():
    with TemporaryDirectory(dir=CACHE) as folder:
        snapshot = Path(folder) / "snapshot.csv"
        shutil.copyfile(CANDIDATE, snapshot)
        info = metadata(snapshot)
        if MANIFEST.exists():
            pull()
        baseline = LOCAL if MANIFEST.exists() else SEED

        if dates(baseline) - dates(snapshot):
            sys.exit("기존 거래일이 누락되었습니다.")
        remote = bucket() + "/" + info["object"]
        try:
            gcloud("cp", "--if-generation-match=0", str(snapshot), remote)
        except subprocess.CalledProcessError:
            # A prior attempt may have completed the upload but failed verification.
            print("업로드에 실패했습니다. 같은 경로에 원본과 일치하는 파일이 있는지 확인합니다.", file=sys.stderr)
        check = Path(folder) / "verify.csv"
        gcloud("cp", remote, str(check))
        if not matches(check, info):
            sys.exit("게시한 파일이 원본과 다릅니다.")
        snapshot.replace(LOCAL)
        temp = Path(folder) / "manifest.json"
        temp.write_text(json.dumps(info, indent=2) + "\n")
        temp.replace(MANIFEST)
        print(f"{MANIFEST} 변경 내용을 확인하세요.")


if __name__ == "__main__":
    CACHE.mkdir(exist_ok=True)
    try:
        {"collect": collect, "publish": publish, "pull": pull}[sys.argv[1]]()
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
    except (ValueError, OSError, KeyError) as error:
        sys.exit(f"일봉 파일과 실행 설정을 확인하세요. {error}")
