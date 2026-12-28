#!/usr/bin/env python3
"""Collect, publish and retrieve a single version of Steady's four KIS histories."""
import csv
from datetime import date
from decimal import Decimal, InvalidOperation
from hashlib import sha256
import json
import os
from pathlib import Path
import shutil
import subprocess
import sys
from tempfile import TemporaryDirectory

from storage import bucket, gcloud

MARKETS = {"005930": "KRX", "AAPL": "NAS", "SPY": "AMS", "QQQ": "NAS"}
MANIFEST = Path("infra/prices.json")
CACHE = Path(".prices")
CANDIDATES = CACHE / "candidates"


def metadata(symbol, path):
    rows = path.read_bytes()
    reader = csv.reader(rows.decode("ascii").splitlines())
    if next(reader, []) != "date,open,high,low,close,volume".split(","):
        sys.exit("일봉 헤더가 올바르지 않습니다.")
    dates = []
    domestic = symbol == "005930"
    for day, *values in reader:
        opened, high, low, close = map(int if domestic else Decimal, values[:-1])
        trade = date.fromisoformat(day)
        if (trade.weekday() >= 5 or (dates and day <= dates[-1]) or int(values[-1]) < 0
                or not 0 < low <= min(opened, close) <= max(opened, close) <= high):
            sys.exit(f"{symbol} 일봉 값이나 거래일 순서를 확인하세요. {day}")
        dates.append(day)
    if not dates:
        sys.exit("일봉이 비어 있습니다.")
    digest = sha256(rows).hexdigest()
    return {"object": f"prices/{MARKETS[symbol]}/{symbol}/{digest}.csv", "sha256": digest,
            "source": "KIS", "currency": "KRW" if domestic else "USD", "adjusted": False,
            "start": dates[0], "end": dates[-1], "rows": len(dates)}


def matches(path, expected):
    return path.is_file() and sha256(path.read_bytes()).hexdigest() == expected["sha256"]


def pull():
    expected = json.loads(MANIFEST.read_text())
    if expected.keys() != MARKETS.keys():
        sys.exit("기본 4종의 버전 목록을 확인하세요.")
    with TemporaryDirectory(dir=CACHE) as folder:
        for symbol, info in expected.items():
            if matches(CACHE / f"{symbol}.csv", info):
                continue
            temp = Path(folder) / f"{symbol}.csv"
            gcloud("cp", bucket() + "/" + info["object"], str(temp))
            if metadata(symbol, temp) != info:
                sys.exit(f"{symbol} 일봉이 지정 버전과 다릅니다. 기존 파일을 유지합니다.")
        for path in Path(folder).glob("*.csv"):
            path.replace(CACHE / path.name)


def collect():
    with TemporaryDirectory(dir=CACHE) as folder:
        subprocess.run(["gradle", ":price-sync:bootRun", "--args=--prices.cron=-"],
                       env={**os.environ, "PRICE_PROVIDER": "kis", "PRICES_DIRECTORY": str(Path(folder).resolve())},
                       check=True)
        CANDIDATES.mkdir(exist_ok=True)
        for symbol in MARKETS:
            path = Path(folder) / f"{symbol}.csv"
            path.replace(CANDIDATES / path.name)


def dates(path):
    return {line[:10] for line in path.read_bytes().splitlines()[1:]}


def publish():
    pull()
    previous = json.loads(MANIFEST.read_text())
    with TemporaryDirectory(dir=CACHE) as folder:
        version = {}
        for symbol in MARKETS:
            path = Path(folder) / f"{symbol}.csv"
            shutil.copyfile(CANDIDATES / path.name, path)
            info = metadata(symbol, path)
            history = dates(CACHE / path.name)
            # Dates outside the rolling ten-year window may expire.
            missing = {d for d in history if d >= info["start"].encode()} - dates(path)
            if missing or (date.fromisoformat(info["end"]) - date.fromisoformat(info["start"])).days < 3640:
                sys.exit(f"{symbol} 10년 일봉에 누락된 거래일이 있습니다.")
            version[symbol] = info

        us_dates = dates(Path(folder) / "AAPL.csv")
        if any(dates(Path(folder) / f"{symbol}.csv") != us_dates for symbol in ("SPY", "QQQ")):
            sys.exit("미국 3종의 거래일이 일치하지 않습니다.")

        for symbol, info in version.items():
            path = Path(folder) / f"{symbol}.csv"
            if previous.get(symbol) == info:
                continue
            remote = bucket() + "/" + info["object"]
            try:
                gcloud("cp", "--if-generation-match=0", str(path), remote)
            except subprocess.CalledProcessError:
                print("같은 경로의 기존 객체가 원본과 일치하는지 확인합니다.", file=sys.stderr)
            check = Path(folder) / "verify.csv"
            gcloud("cp", remote, str(check))
            if not matches(check, info):
                sys.exit(f"{symbol} 게시한 파일이 원본과 다릅니다.")
            check.unlink()

        temp = Path(folder) / "manifest.json"
        temp.write_text(json.dumps(version, indent=2) + "\n")
        temp.replace(MANIFEST)
        for path in Path(folder).glob("*.csv"):
            path.replace(CACHE / path.name)
        print(f"{MANIFEST} 변경 내용을 확인하세요.")


if __name__ == "__main__":
    os.chdir(Path(__file__).resolve().parents[2])
    CACHE.mkdir(exist_ok=True)
    commands = {"collect": collect, "publish": publish, "pull": pull}
    if len(sys.argv) != 2 or sys.argv[1] not in commands:
        sys.exit("prices.py collect|publish|pull")
    try:
        commands[sys.argv[1]]()
    except subprocess.CalledProcessError as error:
        sys.exit(error.returncode)
    except (ValueError, InvalidOperation, OSError, KeyError) as error:
        sys.exit(f"일봉 파일과 실행 설정을 확인하세요. {error}")
