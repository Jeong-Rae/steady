"""실행 중인 두 서버의 결과를 CSV에서 독립적으로 다시 계산한다."""
import csv
import json
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen

URL = "http://127.0.0.1:8080/api/backtests"


def run(request):
    body = json.dumps(request).encode()
    with urlopen(Request(URL, body, {"Content-Type": "application/json"}), timeout=40) as response:
        return json.load(response)


def verify(days, first, cash, short=None, long=None):
    request = dict(symbol="005930", start=days[first]["date"], end=days[-1]["date"],
                   initialCash=cash, strategy="BUY_AND_HOLD")
    if short:
        request.update(strategy="SMA_CROSSOVER", shortPeriod=short, longPeriod=long)
    result = run(request)
    assert result == run(request)
    assert result["symbol"] == "005930" and result["currency"] == "KRW"
    assert len(result["series"]) == len(days) - first
    peak = cash
    shares = drawdown = 0
    fills = []
    closes = [day["close"] for day in days]

    def spread(end):
        return sum(closes[end-short:end]) * long - sum(closes[end-long:end]) * short

    previous = spread(first) if short else 0
    for i in range(first, len(days)):
        day = days[i]
        price = day["open"]
        signal = 0 if short else int(i == first)
        if short and i > first:
            current = spread(i)
            if previous * current < 0:
                signal = current
            previous = current or previous
        if signal > 0 and not shares and cash >= price:
            shares, cash = divmod(cash, price)
            fills.append(dict(date=day["date"], side="BUY", price=price, quantity=shares))
        elif signal < 0 and shares:
            fills.append(dict(date=day["date"], side="SELL", price=price, quantity=shares))
            cash += shares * price
            shares = 0
        equity = cash + shares * day["close"]
        peak = max(peak, equity)
        drawdown = max(drawdown, (peak - equity) / peak)
        assert result["series"][i-first] == dict(candle=day, equity=equity), day["date"]
    assert result["fills"] == fills
    assert result["finalEquity"] == equity
    assert result["maxDrawdown"] == drawdown
    assert result["cumulativeReturn"] == (equity - request["initialCash"]) / request["initialCash"]
    print(request, len(fills), equity, result["cumulativeReturn"], drawdown)


def rejected(request, status):
    try:
        run(request)
    except HTTPError as error:
        assert error.code == status and json.load(error)["status"] == status
        return
    raise AssertionError(request)


with (Path(__file__).parent / "engine/data/005930.csv").open() as file:
    candles = [{k: v if k == "date" else int(v) for k, v in row.items()} for row in csv.DictReader(file)]
verify(candles, 0, 10_000_000)
verify(candles, 60, 10_000_000, 5, 20)
verify(candles, 60, 10_000_000, 10, 60)
base = dict(start=candles[0]["date"], end=candles[-1]["date"], initialCash=100_000)
rejected(dict(base, strategy="BUY_AND_HOLD", symbol="AAPL"), 400)
rejected(dict(base, strategy="SMA_CROSSOVER", symbol="005930", shortPeriod=5, longPeriod=20), 422)
rejected(dict(base, strategy="BUY_AND_HOLD", symbol="005930", initialCash=1.5), 400)
