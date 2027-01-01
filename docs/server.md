# 로컬 일봉으로 투자 결과를 계산하는 서버

저장소 루트의 `.prices/adjusted/`에 분할을 반영한 `005930.csv`, `AAPL.csv`, `SPY.csv`, `QQQ.csv`와 [원·달러 종가](/infra/README.md#환율)를 담은 `USDKRW.csv`를 준비합니다. 엔진은 시작할 때 모든 파일을 읽습니다.

`./mise run dev`와 `./mise run backend:serve`에서는 `PRICES_ADJUSTED_DIRECTORY`에 지정한 절대 경로를 우선합니다. 지정하지 않으면 현재 worktree의 `.prices/adjusted/`를 사용합니다. 이 디렉터리가 없을 때만 기본 worktree의 같은 경로를 사용합니다. 일부 파일만 누락되면 다른 디렉터리와 섞지 않고 시작을 중단합니다.

```sh
./mise trust
./mise install
./mise run backend:dev
```

두 서버에 시작 완료 로그가 표시되면 다른 터미널에서 요청을 실행합니다. 다음 요청은 삼성전자에 1,000만 원을 투자했을 때 5일선과 20일선의 교차에 따른 성과를 계산합니다.

```sh
curl http://127.0.0.1:8080/api/backtests \
  -H 'Content-Type: application/json' \
  -d '{"symbol":"005930","strategy":"SMA_CROSSOVER","start":"2024-01-01","end":"2024-12-31","initialCash":10000000,"shortPeriod":5,"longPeriod":20}'
```

## 로컬 실행과 앱 내부 모듈

Service App과 Trading Engine은 루트 Gradle 빌드의 독립 프로젝트입니다. `./mise run backend:build`로 빌드하며, 앱은 기본적으로 localhost:8081의 엔진에 HTTP 요청을 보냅니다.

앱의 `:backtest` 모듈은 투자 조건 검증과 계산 조율, 엔진 연동을 담당합니다. 앱은 이 모듈을 하나의 실행용 JAR에 포함합니다. 엔진은 일봉과 거래 전략, 체결과 성과 계산을 소유합니다.

엔진은 종목별 일봉을 메모리에 보관합니다. 파일이 누락되거나 거래일이 정렬되지 않은 경우 시작 로그에서 해당 경로를 확인합니다. 갱신한 파일은 엔진을 다시 시작하면 반영됩니다.

다음 요청은 2016년 12월 28일부터 2026년 12월 28일까지 AAPL을 1만 달러로 매수 후 보유합니다. 로컬 CSV의 첫 거래일과 마지막 거래일에 맞춰 기간을 지정합니다.

```sh
curl http://127.0.0.1:8080/api/backtests \
  -H 'Content-Type: application/json' \
  -d '{"symbol":"AAPL","strategy":"BUY_AND_HOLD","start":"2016-12-28","end":"2026-12-28","initialCash":10000}'
```

## HTTP 계약

Service App은 `POST /api/backtests`로 요청을 받아 Trading Engine의 `POST /simulations`를 호출합니다. 앱은 투자 통화를 전달하고 엔진이 마지막 거래일의 환율을 결정합니다.

- `GET /api/backtests/instruments`는 엔진에 등록된 종목의 코드(`symbol`), 이름(`name`), 통화(`currency`), 첫 거래일(`firstDate`)과 마지막 거래일(`lastDate`)을 배열로 반환합니다. 화면의 초기 종목은 배열의 첫 항목입니다.
- 계산 요청의 `symbol`은 목록의 종목 코드를 사용합니다. `initialCash`는 투자 통화 기준 정수로 받습니다. 화면에서는 1원부터 1억 원, 1달러부터 10만 달러까지 입력합니다. 정기 납입을 설정하면 0도 허용합니다.
- `currency`는 투자 통화(`KRW` 또는 `USD`)입니다. 생략하면 종목 통화로 계산합니다. 통화가 다르면 엔진은 원래 주가로 전략 신호를 구하고 투자 통화로 환산한 주가로 매매와 평가를 처리합니다. 환산 주가는 원 단위 또는 달러 소수점 이하 10자리까지 반올림합니다. 정확히 절반이면 짝수로 반올림합니다. 매수 가능 수량은 반올림한 체결가로 계산합니다.
- 엔진은 투자 기간의 마지막 거래일에 공시된 [한국은행 원·달러 종가(15:30)](https://ecos.bok.or.kr/api/StatisticItemList/sample/json/kr/1/10/731Y003)를 기간 전체에 적용합니다. 해당일 공시가 없으면 이전 14일 안에서 가장 최근 종가를 사용합니다. 이 기간에 기록이 없으면 HTTP 422를 반환합니다.
- 일반 응답과 스트리밍의 모든 단계에 같은 `closingRate`를 보냅니다. 화면은 투자 통화를 변경할 때 이 환율로 기존 결과를 환산합니다.
- `start`와 `end`는 CSV 범위 안의 날짜입니다. 양 끝을 포함하며 휴장일은 건너뜁니다.
- `BUY_AND_HOLD`는 시작 투자금으로 첫 거래일 시가에 매수합니다. 두 기간 필드는 생략합니다.
- `SMA_CROSSOVER`는 거래일 수로 지정한 양의 정수 `shortPeriod < longPeriod`를 사용합니다. 첫날 직전까지 장기 기간만큼의 일봉이 필요합니다. 첫날 종가부터 단기선이 장기선을 상향 돌파하면 매수하고 하향 돌파하면 매도합니다. 신호 다음 거래일 시가에 체결하므로 마지막 날 신호는 체결하지 않습니다.

[액면분할 처리 기준](/docs/stock-splits.md)에 따라 공유 일봉은 데이터 마지막 날의 주식 단위를 사용합니다. 각 거래일 이후 적용된 분할 배율의 곱을 `sharesPerOldShare`로 기록합니다. 시가·고가·저가·종가는 이 값으로 나누고 거래량은 곱합니다. 가격 모멘텀과 거래량 변화율은 환산값으로 비교합니다. 당시 거래 주식 수 기준의 제한에는 `volume / sharesPerOldShare`를 사용합니다.

매수 수량은 현금으로 살 수 있는 최대 수량을 `sharesPerOldShare`의 배수로 내립니다. 삼성전자는 2018년 4월 27일까지 환산 50주, 5월 4일부터 1주 단위입니다. 분할일에 보유 수량을 다시 늘리지 않습니다. 매도 시 전량을 팔고 마지막 날 보유분은 종가로 평가합니다. 공매도, 차입, 분할 체결은 없습니다. 배당, 수수료, 세금, 슬리피지는 반영하지 않습니다.

### 계좌 정기 납입

`POST /api/backtests`와 `POST /api/backtests/stream`에서 `recurringContribution`을 생략하면 시작 투자금만 사용합니다. 다음 요청은 시작 투자금 없이 매주 10만 원을 납입합니다.

```json
{
  "symbol": "005930",
  "strategy": "BUY_AND_HOLD",
  "start": "2024-01-01",
  "end": "2024-01-31",
  "initialCash": 0,
  "recurringContribution": { "amount": 100000, "frequency": "WEEKLY" }
}
```

회당 납입액(`amount`)은 시작 투자금과 같은 통화와 상한을 적용하며 1 이상의 정수입니다. 요청 기간 안에 예정일과 실제 납입일이 모두 들어오는 회차만 반영합니다. 종목의 일봉이 있는 날을 거래일로 봅니다.

| 주기(`frequency`) | 납입일 |
| --- | --- |
| `DAILY` | 매 거래일. 휴장일은 건너뜁니다. |
| `WEEKLY` | 매주 월요일. 휴장일이면 다음 거래일에 납입합니다. |
| `MONTHLY` | 매월 1일. 휴장일이면 다음 거래일에 납입합니다. |

`RecurringContribution`이 납입액을 계산하고 `Portfolio`가 장 마감 시 계좌에 더합니다. 매수 시점은 전략이 정합니다.

- `BUY_AND_HOLD`는 납입일 종가에 잔액과 납입금을 합쳐 매수합니다. 남은 현금은 다음 납입일에 다시 사용합니다.
- `SMA_CROSSOVER`는 매수 신호가 나올 때까지 현금을 쌓아 둡니다. 시가 주문에는 전 거래일까지 납입한 금액만 사용할 수 있습니다.

### 투자 결과

성공하면 HTTP 200으로 종목과 통화(`KRW` 또는 `USD`)를 포함한 결과를 반환합니다. 일반 응답과 NDJSON의 각 단계에 `currency`를 한 번씩 보냅니다.

`finalEquity`, `equity`, `cash`, `totalContributed`, `price`와 일봉의 `open`, `high`, `low`, `close`는 지수 표기 없는 십진 문자열입니다. 예를 들어 달러 체결가는 `"29.50415"`로 받습니다. 수량과 비율은 JSON 숫자입니다. 이전 숫자형 금액을 기대하는 클라이언트는 서비스 앱과 함께 갱신해야 합니다.

| 필드 | 의미 |
|---|---|
| closingRate.date | 적용한 환율의 공시일 |
| closingRate.wonPerDollar | 1달러당 원화 종가 |
| finalEquity | 마지막 거래일의 현금과 보유 주식 평가액 합계(투자 통화) |
| cumulativeReturn | 평가액에서 누적 원금을 뺀 손익을 누적 원금으로 나눈 비율. 원금이 0이면 0 |
| maxDrawdown | 납입 직전 평가액과 전일 마감 평가액으로 구한 일별 수익률을 누적해 계산한 최고점 대비 최대 하락률 |
| series | 거래일별 candle(date, open, high, low, close, volume, sharesPerOldShare), 마감 평가액(equity), 주문 가능 현금(cash), 시작 투자금을 포함한 누적 원금(totalContributed), 해당 일까지의 최고점 대비 최대 하락률(maxDrawdown) |
| fills | 체결 순서별 date, side(BUY 또는 SELL), 분할 반영 price(투자 통화), quantity(주) |

요청 오류는 400, 거래일 또는 선행 데이터 부족은 422, 엔진 통신 장애는 502입니다.

## 투자 결과 계산 오류와 복구 방법

두 서버는 요청을 거부할 때 `application/problem+json`으로 HTTP 상태(`status`), 오류 원인(`code`), 설명(`detail`)을 반환합니다. 앱은 사용자가 할 수 있는 조치(`action`)와 안내 문구(`suggestion`)를 추가합니다. 일반 실행과 스트림 시작 전 오류에 같은 규칙을 적용합니다.

| HTTP | 원인 코드 | 앱의 권장 행동 | 화면에서 할 수 있는 일 |
| --- | --- | --- | --- |
| 400 | `MALFORMED_REQUEST` | `CHECK_SETTINGS` | 입력 형식과 전략 설정 확인 |
| 400 | `UNSUPPORTED_SYMBOL` | `RELOAD` | 지원하는 종목 코드로 실행 |
| 400 | `MISSING_STRATEGY`, `UNEXPECTED_PERIODS` | `EDIT_STRATEGY` | 전략 선택과 이동평균 사용 여부 확인 |
| 400 | `MISSING_PERIODS`, `INVALID_PERIODS` | `EDIT_PERIODS` | 0 < 단기 < 장기 조건에 맞게 수정 |
| 400 | `MISSING_DATES`, `REVERSED_DATES` | `EDIT_DATES` | 시작일과 종료일 입력 순서 확인 |
| 400 | `INVALID_CASH` | `EDIT_CASH` | 시작 투자금 범위 확인. 정기 납입 시 0 허용 |
| 400 | `INVALID_CONTRIBUTION` | `CHECK_SETTINGS` | 회당 납입액과 주기 확인 |
| 422 | `OUTSIDE_HISTORY`, `NO_TRADING_DAYS` | `EDIT_DATES` | 수집 범위 안에서 거래일을 포함하는 기간 선택 |
| 422 | `INSUFFICIENT_WARMUP` | `DELAY_START` | 가능한 시작일과 장기 기간 상한 확인 |
| 422 | `UNAVAILABLE_PERIOD` | `EDIT_DATES` | 엔진이 세부 사유를 제공하지 않으면 기간 확인 |
| 502 | `ENGINE_UNAVAILABLE` | `RETRY` | 같은 조건으로 재시도 |

선행 일봉이 부족하면 `warmup.availableDays`에 현재 시작일 전 일봉 수를 반환합니다. 현재 종료일까지 계산할 수 있다면 `warmup.earliestStart`에 가장 이른 시작일을 반환합니다.

도메인의 `InvalidInvestmentConditionsException`과 `UnavailableTradingPeriodException`은 위반된 조건을 구분합니다. 엔진의 웹 핸들러는 사유를 코드로 변환합니다. 앱의 `HttpTradingEngine`은 엔진의 422 응답에서 아는 코드만 읽고, `Recovery`가 앱에서 안내할 행동을 결정합니다. 화면은 지원하는 행동만 실행합니다. 이전 응답이나 알 수 없는 행동은 HTTP 상태에 따라 설정 확인 또는 재시도로 안내합니다.

엔진이 시뮬레이션 중 실패하면 500과 `SIMULATION_FAILED`를 반환합니다. 앱은 엔진 장애와 통신 실패를 `BacktestEngineUnavailableException`으로 감싸 502로 전달합니다. 앱은 엔진 호출마다 `X-Request-Id`를 보냅니다. 장애 응답의 `requestId`로 두 서버의 로그에서 원인 예외와 호출 경로를 찾을 수 있습니다. 엔진에 요청이 도달하기 전에 연결이 실패한 경우에는 앱 로그를 확인합니다.

스트림 전송이 시작된 뒤에는 HTTP 상태를 바꿀 수 없습니다. 화면은 완료 표시가 없거나 구간 순서가 어긋나면 같은 조건으로 다시 계산하도록 안내합니다.

## 매매 전략 추가

엔진에서 `TradingStrategy.signalAtOpen`을 구현합니다. 첫 거래일의 인덱스는 0입니다. 전략은 시가에 적용할 매수, 매도 또는 보유 신호를 반환합니다. 종가를 이용하는 전략은 직전 거래일까지 확정된 정보로 신호를 계산합니다.

엔진의 `Strategy`에 전략 코드를 추가하고 `TradingStrategies.prepare`에 생성 방법을 추가합니다. 앱에서도 선택할 전략이면 앱의 `:backtest` 모듈에 코드와 입력 검증을 추가합니다. `TradingWindow`가 거래일을 순서대로 재생하고 `Portfolio`가 체결과 종가 평가를 담당합니다. 금액은 `Money`를 구현한 `Won`과 `Dollar`로 계산하며 주식 수량은 정수입니다.

## 데이터 갱신과 검증

독립 Java 앱 `:price-sync`가 삼성전자(005930) 일봉을 동기화합니다. 앱을 실행할 작업 공간 루트의 [.env.example](/.env.example)을 참고해 `.env`에 한 줄씩 `이름=값` 형식으로 입력합니다. 따옴표와 `export`는 생략합니다. [application.properties](/apps/backend/price-sync/src/main/resources/application.properties)가 이 파일을 읽습니다. 같은 이름의 환경 변수가 있으면 환경 변수를 우선합니다.

| PRICE_PROVIDER | 필요한 키 | 조회 방식 |
| --- | --- | --- |
| `kis` (기본값) | `KIS_APP_KEY`, `KIS_APP_SECRET` | [한투 국내주식기간별시세](https://github.com/koreainvestment/open-trading-api/blob/main/examples_llm/domestic_stock/inquire_daily_itemchartprice/inquire_daily_itemchartprice.py) 실전 API에서 KRX 원주가를 100일씩 조회 |
| `open-data` | `OPEN_DATA_STOCK_SERVICE_KEY` | [금융위원회 주식시세정보](https://www.data.go.kr/data/15094808/openapi.do)에서 페이지당 최대 500건 조회 |

기존 저장소 CSV를 한 번 갱신하려면 다음 명령을 실행합니다. 공유용 파일을 수집할 때는 `./infra/scripts/prices.ts collect`를 사용합니다. 장중에는 당일 일봉이 확정되지 않았을 수 있습니다.

```sh
./mise run prices:sync
```

정기 갱신은 별도 터미널에서 `./mise run prices:schedule`로 실행합니다. 프로세스가 실행 중이면 서울 시간 월요일부터 금요일까지 오후 6시에 갱신합니다. 실행 시각은 `.env`의 `PRICE_SYNC_CRON`에 초부터 시작하는 Spring cron 식으로 지정합니다. 설정을 바꾸면 동기화 앱을 다시 시작합니다.

서울 기준 오늘까지 최근 5년을 조회합니다. 그보다 오래된 일봉은 보존합니다. 종목, 날짜, 가격, 거래량을 검증하고 기존 거래일이 빠지지 않았는지 확인한 뒤 [CSV](/apps/backend/engine/data/005930.csv)를 한 번에 교체합니다. 실패하면 기존 파일을 유지합니다. 공급처를 자동으로 전환하지 않습니다. 공급처에 따라 가격 보정 방식과 최신 거래일이 다를 수 있습니다.

계산을 마칠 때까지 처음 읽은 일봉을 사용합니다. [최대]를 선택하면 마지막 거래일 기준 최대 10년을 설정합니다. 종목을 추가하려면 엔진의 [Instrument](/apps/backend/engine/src/main/java/dev/steady/engine/domain/shared/Instrument.java)에 코드, 표시 이름과 통화를 등록하고 해당 코드의 CSV를 준비한 뒤 엔진을 다시 시작합니다.

Java 25에서 `./mise run backend:build`를 실행하면 두 서버와 동기화 앱을 빌드합니다. JVM 테스트는 `./mise run backend:test`로 실행합니다. 로컬에서는 `./mise run backend:dev`로 서비스(8080)와 엔진(8081)을 함께 실행합니다.

개별 서비스는 `./mise run app:dev` 또는 `./mise run engine:dev`로 실행합니다.

검증을 마치면 서버 실행 터미널에서 Ctrl+C로 종료합니다.

## 라이브러리 선택

[ta4j 0.18](https://github.com/ta4j/ta4j/tree/0.18)은 MIT 라이선스의 Java 라이브러리로 일봉과 이동평균 지표, 교차 규칙을 조합할 수 있습니다. [Backtesting.py](https://github.com/kernc/backtesting.py)는 AGPL-3.0 라이선스로 OHLCV 데이터 프레임과 사용자 정의 전략, 주문 시뮬레이션을 지원합니다. Java 서버에서 직접 지표와 규칙을 확장할 수 있는 ta4j를 선택했습니다. 체결 수량과 현금 잔액, 자산 평가는 엔진의 Portfolio가 계산합니다.

## 2026년 12월 20일 검증 결과

2021년 12월 20일부터 2026년 12월 20일까지 조회한 삼성전자 일봉은 총 1,222건입니다. 마지막 거래일은 2026년 12월 17일입니다. 종목 코드와 날짜 범위, 주말과 중복 날짜, 고가와 저가 사이의 시가와 종가, 거래량을 검사했습니다. 같은 기간 SK하이닉스의 거래일과도 일치했습니다. 두 종목에 공통으로 누락된 거래일은 이 방법으로 확인할 수 없습니다.

시작 투자금은 1,000만 원입니다. SMA 두 사례는 선행 일봉 60개를 확보한 뒤 시작했습니다. 전략별 시작일이 다르므로 수익률을 직접 비교하기에는 적합하지 않습니다.

| 전략 | 시작일 | 체결 | 최종 자산 | 기간 수익률 | 최고점 대비 최대 하락률 |
|---|---|---:|---:|---:|---:|
| Buy and Hold | 2021-12-20 | 1건 | 22,979,200원 | 129.79% | 52.83% |
| SMA 5일·20일 | 2022-03-22 | 76건 | 18,299,300원 | 82.99% | 52.51% |
| SMA 10일·60일 | 2022-03-22 | 22건 | 32,174,900원 | 221.75% | 42.20% |

각 요청을 두 번 실행한 결과가 같았습니다. 검증 당시 정수 합계로 이동평균의 대소를 비교하고 CSV에서 체결과 일별 평가액을 다시 계산했습니다. 세 요청 모두 모든 거래일의 가격과 자산, 체결 내역, 성과 지표가 일치했습니다.
