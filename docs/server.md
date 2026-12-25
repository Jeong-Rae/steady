# 삼성전자 백테스트 서버

저장소 루트에서 Docker Compose로 두 서버를 실행합니다. 저장된 일봉을 사용하므로 API 키 없이 재현할 수 있습니다.

```sh
docker compose up --build -d
docker compose logs -f
```

두 서버에 시작 완료 로그가 표시되면 Ctrl+C로 로그 출력을 종료합니다. 다음 요청은 삼성전자에 1,000만 원을 투자했을 때 5일선과 20일선의 교차에 따른 성과를 계산합니다.

```sh
curl http://127.0.0.1:8080/api/backtests \
  -H 'Content-Type: application/json' \
  -d '{"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2024-01-01","end":"2024-12-31","initialCash":10000000,"shortPeriod":5,"longPeriod":20}'
```

## 배포와 앱 내부 모듈

Service App과 Trading Engine은 루트 Gradle 빌드의 독립 프로젝트와 Docker 이미지를 갖습니다. 저장소 루트에서 `docker compose build service` 또는 `docker compose build engine`으로 각 이미지를 빌드합니다. 앱은 `ENGINE_URL`로 지정한 엔진에 HTTP 요청을 보냅니다.

앱의 `:backtest` 모듈은 백테스트 요청 검증과 실행 조율, 엔진 연동을 담당합니다. 앱은 이 모듈을 하나의 실행용 JAR에 포함합니다. 엔진은 일봉과 거래 전략, 체결과 성과 계산을 소유합니다.

엔진 이미지에는 기본 일봉 CSV가 포함됩니다. Compose에서는 `apps/backend/engine/data`를 읽기 전용으로 연결하므로, CSV를 갱신한 뒤 엔진만 다시 시작할 수 있습니다.

## HTTP 계약

Service App은 `POST /api/backtests`로 요청을 받아 Trading Engine의 `POST /simulations`를 호출합니다. 두 API는 같은 JSON 형식을 사용하며 앱과 엔진은 각각 요청과 응답 모델을 관리합니다. Compose에서 엔진은 내부 네트워크로 접근합니다.

- `symbol`은 문자열 `005930`입니다. `initialCash`는 1원부터 1억 원까지 정수로 받습니다.
- `start`와 `end`는 CSV 범위 안의 날짜입니다. 양 끝을 포함하며 휴장일은 건너뜁니다.
- `BUY_AND_HOLD`는 첫 거래일 시가에 매수합니다. 두 기간 필드는 생략합니다.
- `SMA_CROSSOVER`는 거래일 수로 지정한 양의 정수 `shortPeriod < longPeriod`를 사용합니다. 첫날 직전까지 장기 기간만큼의 일봉이 필요합니다. 첫날 종가부터 단기선이 장기선을 상향 돌파하면 매수하고 하향 돌파하면 매도합니다. 신호 다음 거래일 시가에 체결하므로 마지막 날 신호는 체결하지 않습니다.

매수 시 현금으로 살 수 있는 최대 정수 수량을 매수하고 매도 시 전량을 팝니다. 공매도, 차입, 분할 체결은 없습니다. 수수료와 세금, 슬리피지는 0입니다. 공급처 가격을 그대로 사용하며 배당과 분할 등 기업행위를 별도로 반영하지 않습니다. 마지막 날에도 보유 주식은 종가로 평가합니다.

성공하면 HTTP 200으로 종목과 통화(`KRW`), 다음 결과를 반환합니다.

| 필드 | 의미 |
|---|---|
| finalEquity | 마지막 거래일의 현금과 보유 주식 평가액 합계(원) |
| cumulativeReturn | 최종 손익을 초기 투자금으로 나눈 비율 |
| maxDrawdown | 초기 투자금을 포함한 누적 최고 자산 대비 하락률의 최댓값(양수 또는 0) |
| series | 거래일별 candle(date, open, high, low, close, volume)과 종가 기준 equity |
| fills | 체결 순서별 date, side(BUY 또는 SELL), price(원), quantity(주) |

요청 오류는 400, 거래일 또는 선행 데이터 부족은 422, 엔진 통신 장애는 502입니다. 오류 응답의 `status`와 `detail`로 원인을 구분합니다.

## 매매 전략 추가

엔진에서 `TradingStrategy.signalAtOpen`을 구현합니다. 첫 거래일의 인덱스는 0입니다. 전략은 시가에 적용할 매수, 매도 또는 보유 신호를 반환합니다. 종가를 이용하는 전략은 직전 거래일까지 확정된 정보로 신호를 계산합니다.

엔진의 `Strategy`에 전략 코드를 추가하고 `StrategyConfiguration`에 생성 방법을 등록합니다. 앱에서도 선택할 전략이면 앱의 백테스트 모듈에 코드와 입력 검증을 추가합니다. `TradingWindow`가 거래일을 순서대로 재생하고 `Portfolio`가 체결과 종가 평가를 담당합니다. 원화 금액은 `Won`으로 계산하며 주식 수량은 정수입니다.

## 데이터 갱신과 검증

[금융위원회 주식시세정보](https://www.data.go.kr/data/15094808/openapi.do)의 `getStockPriceInfo_V3`에서 서울 기준 오늘까지 최근 5년을 조회합니다. 수집기는 `basDt, mkp, hipr, lopr, clpr, trqu`를 날짜와 시가, 고가, 저가, 종가, 거래량 순으로 저장합니다. 자체 수정주가 보정은 하지 않았습니다. 공급처의 과거 가격 소급 조정 여부는 확인하지 못했습니다.

저장소 루트의 `.env`에 `OPEN_DATA_STOCK_SERVICE_KEY`를 설정한 뒤 Python 3.9 이상으로 실행합니다. 수집이 끝나면 [CSV](../apps/backend/engine/data/005930.csv)가 교체됩니다. 엔진은 시작할 때 파일을 읽습니다.

```sh
(set -a && . ./.env && python3 apps/backend/collect.py)
docker compose restart engine
```

Java 25에서 `./mise run backend-build`를 실행하면 두 서버의 Gradle 빌드와 테스트를 각각 실행합니다. 로컬에서는 `./mise run backend-run`으로 서비스(8080)와 엔진(8081)을 함께 실행합니다.

| 대상 | 빌드 및 테스트 | 개발 실행 | JAR 실행 |
| --- | --- | --- | --- |
| Service App | `./mise run be-app:build` | `./mise run be-app:dev` | `./mise run be-app:serve` |
| Trading Engine | `./mise run be-engine:build` | `./mise run be-engine:dev` | `./mise run be-engine:serve` |

`serve` 명령은 실행용 JAR를 준비한 뒤 실행합니다. 두 서버가 실행 중일 때 Python 표준 라이브러리로 전체 체결, 일별 자산, 성과 지표와 반복 실행 결과를 대조합니다.

```sh
./mise run backend-build
python3 apps/backend/verify.py
docker compose down
```

## 라이브러리 선택

[ta4j 0.18](https://github.com/ta4j/ta4j/tree/0.18)은 MIT 라이선스의 Java 라이브러리로 일봉과 이동평균 지표, 교차 규칙을 조합할 수 있습니다. [Backtesting.py](https://github.com/kernc/backtesting.py)는 AGPL-3.0 라이선스로 OHLCV 데이터 프레임과 사용자 정의 전략, 주문 시뮬레이션을 지원합니다. Java 서버에서 직접 지표와 규칙을 확장할 수 있는 ta4j를 선택했습니다. 체결 수량과 원화 잔액, 자산 평가는 엔진의 Portfolio가 계산합니다.

## 2026년 12월 20일 검증 결과

2021년 12월 20일부터 2026년 12월 20일까지 조회한 삼성전자 일봉은 총 1,222건입니다. 마지막 거래일은 2026년 12월 17일입니다. 종목 코드와 날짜 범위, 주말과 중복 날짜, 고가와 저가 사이의 시가와 종가, 거래량을 검사했습니다. 같은 기간 SK하이닉스의 거래일과도 일치했습니다. 두 종목에 공통으로 누락된 거래일은 이 방법으로 확인할 수 없습니다.

초기 투자금은 1,000만 원입니다. SMA 두 사례는 선행 일봉 60개를 확보한 뒤 시작했습니다. 전략별 시작일이 다르므로 수익률을 직접 비교하기에는 적합하지 않습니다.

| 전략 | 시작일 | 체결 | 최종 자산 | 누적 수익률 | 최대 낙폭 |
|---|---|---:|---:|---:|---:|
| Buy and Hold | 2021-12-20 | 1건 | 22,979,200원 | 129.79% | 52.83% |
| SMA 5일·20일 | 2022-03-22 | 76건 | 18,299,300원 | 82.99% | 52.51% |
| SMA 10일·60일 | 2022-03-22 | 22건 | 32,174,900원 | 221.75% | 42.20% |

각 요청을 두 번 실행한 결과가 같았습니다. [독립 검증 코드](../apps/backend/verify.py)는 정수 합계로 이동평균의 대소를 비교하고 CSV에서 체결과 일별 평가액을 다시 계산합니다. 세 요청 모두 모든 거래일의 가격과 자산, 체결 내역, 성과 지표가 일치했습니다.
