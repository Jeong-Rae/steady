"""금융위원회 삼성전자 일봉을 검증한 뒤 CSV를 교체한다."""
import csv
import json
import os
from datetime import date, datetime
from pathlib import Path
from urllib.parse import unquote, urlencode
from urllib.request import urlopen
from zoneinfo import ZoneInfo

URL = "https://apis.data.go.kr/1160100/GetStockSecuritiesInfoService_V3/getStockPriceInfo_V3"
TARGET = Path(__file__).parent / "engine/data/005930.csv"


def collect(start, end):
    params = dict(serviceKey=unquote(os.environ["OPEN_DATA_STOCK_SERVICE_KEY"]),
                  resultType="json", srtnCd="005930", numOfRows=500,
                  beginBasDt=start.strftime("%Y%m%d"), endBasDt=end.strftime("%Y%m%d"))
    rows = {}
    page = 1
    total = None
    while total is None or len(rows) < total:
        with urlopen(URL + "?" + urlencode(dict(params, pageNo=page)), timeout=40) as response:
            result = json.load(response)["response"]
        if result["header"]["resultCode"] != "00":
            raise ValueError("시세 조회 실패")
        body = result["body"]
        count = int(body["totalCount"])
        if not count or total not in (None, count) or not body["items"]["item"]:
            raise ValueError("조회 건수 불일치")
        total = count
        for item in body["items"]["item"]:
            day = datetime.strptime(item["basDt"], "%Y%m%d").date()
            if (item["srtnCd"] != "005930" or day in rows or day.weekday() >= 5
                    or not start <= day <= end):
                raise ValueError(f"종목 또는 거래일 오류 {day}")
            op, high, low, close, volume = (int(item[k]) for k in ("mkp", "hipr", "lopr", "clpr", "trqu"))
            if not (0 < low <= min(op, close) <= max(op, close) <= high and volume >= 0):
                raise ValueError(f"시세 오류 {day}")
            rows[day] = op, high, low, close, volume
        page += 1
    if len(rows) != total:
        raise ValueError("전체 건수 불일치")
    temp = TARGET.with_suffix(".tmp")
    with temp.open("w", newline="") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(["date", "open", "high", "low", "close", "volume"])
        for day in sorted(rows):
            writer.writerow([day, *rows[day]])
    temp.replace(TARGET)
    print(min(rows), max(rows), total)


if __name__ == "__main__":
    today = datetime.now(ZoneInfo("Asia/Seoul")).date()
    try:
        first = today.replace(year=today.year - 5)
    except ValueError:
        first = date(today.year - 5, 2, 28)
    collect(first, today)
