# 백엔드 모듈 분리와 마이그레이션

현재 유스케이스가 보장하는 동작을 테스트에 고정한 뒤 클래스와 함수, 패키지의 책임을 정리합니다. 그 위에 서비스 앱과 트레이딩 엔진의 HTTP 계약, 마켓 데이터 동기화 앱과 엔진의 스냅샷 계약을 둡니다.

## 구조 확장 전 코드 정리

각 앱에서 공개 진입점 하나를 따라 요청, 업무 판단과 결과를 확인할 수 있게 정리합니다. 아래 세 경로는 현재 Gradle 프로젝트와 실행 경로에서 독립적으로 작업할 수 있습니다.

| 유스케이스 | 패키지와 클래스 | 함수와 업무 행동 |
| --- | --- | --- |
| 서비스 앱에서 백테스트 실행·재생 | `adapter.in.web`에 사용자 API 요청·응답과 `BacktestController`, `adapter.out.engine`에 `HttpTradingEngine`과 엔진 전송 타입. `application.replay`에 재생 계산을 맡는 `BacktestReplay`, 웹 어댑터에 NDJSON의 직렬화와 전송 책임을 맡는 `NdjsonStream` | 입력 포트 `RunBacktestUsecase`를 `RunBacktest`로 정리. `RemoteBacktest.run`은 엔진 호출을 조율. `BacktestReplay.next`는 구간 선택, 구간까지의 체결 소비, 구간 성과 계산 순서로 읽히도록 정리 |
| 엔진에서 거래일 시뮬레이션 | `application.simulation`에 `SimulateBacktest`와 전략 준비. `domain`에서 `PriceHistory`는 기간, `TradingWindow`는 거래일 진행, `Portfolio`는 체결·잔액·평가, `Position`은 보유 수량을 담당. 전략 등록과 빈 연결은 조립 설정에서 수행 | 입력 포트 `RunBacktestUsecase`를 `RunSimulation`으로 정리. `SimulateBacktest.run`은 이력 로드, 거래 구간 확정, 전략 준비, 구간 실행, 결과 반환 순으로 구성. `Portfolio.tradeDay`는 다음 거래일 확인, 시가 체결, 종가 평가를 차례로 수행 |
| 마켓 데이터 동기화 | `application.sync`에 `SyncDailyPricesUseCase`, `adapter.in.job`에 수동 실행과 스케줄, `adapter.out.provider`에 KIS·공공데이터 클라이언트, `adapter.out.snapshot`에 CSV 저장 구현. `DailyPrice`의 `csv()`는 스냅샷 어댑터로 이동 | `PriceSync.refresh`를 조회 → 이력 병합·검증 → 발행 순서로 구성. 조회 범위, 중복 날짜, 과거 행과 기존 거래일 보존은 `DailyPriceHistory`가 판단. CSV 헤더·파싱과 파일 교체는 `CsvSnapshotStore`가 담당 |

- 패키지는 함께 바뀌는 업무 기능 단위로 묶습니다. `port.in`, `port.out`에 호출 계약을 두고, 매퍼나 전략 구성처럼 말단 패키지 내부에서만 협력하는 타입은 패키지 접근을 사용합니다. 이관으로 접근 범위를 넓혀야 한다면 함께 움직이는 타입을 같은 패키지에 둘 수 있는지 먼저 확인합니다.
- 입력 포트는 `RunBacktest`, `RunSimulation`, `SyncDailyPrices`처럼 행위를, 구현체는 `HttpTradingEngine`, `CsvSnapshotStore`처럼 구분에 필요한 방식을 이름에 담습니다. `run`, `replay`, `tradeDay`처럼 호출 대상과 함께 의미가 드러나는 함수 이름을 사용합니다.
- 공개 메서드에서 한 단계 아래의 처리 순서를 보여 줍니다. 같은 수준의 하위 동작을 이어서 배치하고 파싱과 계산 세부 구현은 그 아래에 둡니다. 비슷한 필드가 있는 앱과 엔진의 모델은 사용 목적과 변경 이유를 기준으로 배치합니다.

### Actor 시나리오와 픽스처

Behavior는 Actor가 수행하는 핵심 행동과 호출자가 볼 수 있는 결과의 검증을 묶습니다. `has...`는 사전 조건을 준비하고 `can...`과 `cannot...`은 행동을 실행한 뒤 검증합니다. 결과를 바꾸는 값은 본문에 적습니다. 별도 클래스는 준비 코드의 반복이나 경계가 있는 곳에서 도입합니다.

| 대상 | 실행 경계와 Actor | 픽스처와 확인할 결과 |
| --- | --- | --- |
| 앱 `BacktestControllerTest` | 실제 웹 어댑터와 입력 포트 대역. `Investor.canReplayBacktest(...)`, `Investor.cannotStartReplay(...)` | `BacktestFixtures`는 두 거래일의 결과나 422 사유를 준비. HTTP 요청, NDJSON 역직렬화와 상태 확인은 Actor 안에 두고, 본문의 투자금·결과·오류 코드는 시나리오별로 지정 |
| 엔진 `SimulationTest` | 실제 입력 포트·전략·도메인과 CSV 가격 어댑터. `Investor.canRunBacktest(...)`, `Investor.cannotRunBacktest(...)` | `src/test/resources/simulation/daily-prices.csv`로 첫날 시가 체결과 선행 일봉 부족을 검증. `CsvDailyPricesTest`는 행을 읽는 어댑터의 매핑을 독립적으로 검증 |
| 동기화 `PriceSyncTest` | `SyncOperator.canPublishSnapshot(...)`, `cannotPublishSnapshot(...)`에서 실제 유스케이스와 임시 디렉터리 저장소 호출 | 공급처 JSON을 `src/test/resources/providers/{kis,open-data}`에 둠. 수집 어댑터 테스트는 모의 서버로 요청과 페이지 처리를 확인하고, 동기화 시나리오는 제어 가능한 가격 공급 포트로 발행된 행과 실패 후 이전 스냅샷 보존 확인 |

`PortfolioTest`의 재처리 거부 사례는 첫 거래의 결과를 저장하고 같은 거래일에 다른 행동을 시도한 뒤, 공개 결과가 보존됐는지 검증합니다. 이 테스트는 Spring 없이 실제 도메인 객체를 호출합니다.

```java
@Test
void 같은_거래일을_다시_처리하면_첫_평가를_보존한다() {
    var portfolio = new Portfolio("005930", new Won(105));
    var day = new Candle(LocalDate.of(2024, 4, 25), 10, 12, 10, 12, 100);
    portfolio.tradeDay(day, TradeSignal.BUY);
    var before = portfolio.result();


    assertThatIllegalArgumentException().isThrownBy(() -> portfolio.tradeDay(day, TradeSignal.SELL));


    assertThat(portfolio.result()).isEqualTo(before);
}
```

`State → State′` 테스트에서는 입력 상태와 공개 행위, 관찰할 다음 상태를 드러냅니다. `Portfolio`는 `result()`로 관찰합니다. 105원으로 시가 10원에 매수하고 다음 거래일 시가 9원에 매도하면 10주 전량 체결 후 최종 평가액은 95원입니다. 9원으로 시가 10원에 매수하면 체결 없이 잔액을 보존합니다. 반복 거래일은 거부하며 이전 평가와 체결을 보존합니다. 시뮬레이션 구간 재생은 `TradingWindowTest`로 옮겨 전략이 둘째 날에 낸 매수 신호가 그날 시가에 체결되는지 확인합니다.

## 경계와 데이터 소유권

| 앱 | 유스케이스와 소유 데이터 | 현재 코드와 변경 지점 |
| --- | --- | --- |
| Service App | 사용자 백테스트 입력 검증, 엔진 호출, 결과 응답과 스트림 재생, 오류 안내 | `:backtest`의 `RemoteBacktest`, `BacktestController`, `HttpTradingEngine`. 사용자 API와 엔진 HTTP가 공용으로 쓰는 `adapter.http` 모델을 경계별로 분리 |
| Trading Engine | 거래일 범위와 선행 일봉 판단, 전략과 체결, 포트폴리오와 성과 계산 | `SimulateBacktest`와 `DailyPrices` 포트 유지. 웹 응답에서 도메인 레코드를 경계 타입으로 매핑하고, `CsvDailyPrices`의 입력을 발행 스냅샷으로 전환 |
| Market Data Sync | KIS·공공데이터 Open API 호출, 일봉 검증과 병합, 스냅샷 쓰기 | `PriceSync`에서 공급처 조회, 날짜 병합과 CSV 파일 교체를 분리. `PriceSyncApplication`의 공급처 선택과 주기 설정을 조립 및 입력 어댑터에 배치 |

```mermaid
flowchart LR
    Browser[프런트엔드] -->|백테스트 API| App[Service App]
    App -->|POST /simulations| Engine[Trading Engine]
    Provider[KIS·공공데이터] -->|일봉 응답| Sync[Market Data Sync]
    Sync -->|쓰기| Snapshot[일봉 스냅샷 v1]
    Snapshot -->|읽기| Engine
```

HTTP 요청은 기존처럼 동기식으로 처리합니다. 일봉 동기화는 수동 실행이나 스케줄에 따라 독립적으로 수행합니다. 엔진은 시작되기 전에 준비된 스냅샷을 읽을 수 있으므로 동기화 프로세스의 실행 여부에 의존하지 않습니다. 로컬에서는 파일을 공유하고, 배포 환경에서는 동기화 앱에 쓰기 권한을, 엔진에는 읽기 권한을 부여할 수 있는 볼륨이 필요합니다.

## 패키지 구조

업무 용어와 규칙의 범위를 DDD(Domain-Driven Design)의 바운디드 컨텍스트로 나눕니다. 서비스 앱에는 `backtest`를 두고, 엔진은 거래 시뮬레이션을, 동기화 앱은 일봉 수집과 이력 관리를 한 컨텍스트로 둡니다.

```text
apps/backend/
├── service-app/                       # :app, AppApplication
│   └── backtest/                       # :backtest, dev.steady.app.backtest
│       ├── domain/                     # Backtest, StrategySelection
│       ├── application/               # RemoteBacktest, replay/, port/{in,out}
│       └── adapter/{in/web,out/engine}  # 사용자 API와 엔진 HTTP 매핑
├── trading-engine/                     # :engine, dev.steady.engine
│   ├── domain/                         # Portfolio, TradingWindow, PriceHistory
│   ├── application/                    # simulation/, port/{in,out}
│   └── adapter/{in/web,out/marketdata,out/indicator}
├── market-data-sync/                   # :price-sync, dev.steady.marketdata
│   ├── domain/                         # DailyPrice, 일봉 이력 병합 규칙
│   ├── application/                    # sync/, port/{in,out}
│   ├── adapter/{in/job,out/provider,out/snapshot}
│   └── seed/daily-prices/v1/005930.csv  # API 키 없이 시작하는 초기 스냅샷
└── contracts/
    ├── trading-engine/v1/openapi.yaml
    └── market-data/v1/daily-prices.schema.yaml
```

- 입력 어댑터는 `application.port.in`을 호출합니다. 유스케이스는 도메인 연산과 `application.port.out` 호출 순서를 정합니다. Spring의 실행 설정과 HTTP·파일 입출력은 각 앱의 조립 코드와 어댑터에 둡니다.
- 서비스 앱의 실행 조건과 엔진의 시뮬레이션 규칙은 각 컨텍스트가 소유합니다. 서비스 앱의 결과 모델은 사용자 응답과 스트림 재생에 쓰는 조회 모델로 다룹니다. 엔진의 `Portfolio`는 수량, 잔액과 체결 규칙을 담당합니다.
- 동기화 유스케이스는 `PriceSource`와 스냅샷 저장 포트를 사용합니다. 날짜, 가격과 기존 이력 보존 규칙은 도메인에 두고, 페이지 처리와 공급처 인증, CSV 직렬화는 출력 어댑터에 둡니다. 교체할 스냅샷 전체를 검증한 뒤 한 번에 발행합니다.
- 실행 프로젝트 간 Gradle 의존성은 금지합니다. `:app → :backtest`는 한 앱 안의 조립 의존성입니다. 모듈 간 타입은 어댑터에서 계약으로 변환합니다. `contracts/`에는 스키마와 계약 검증에 사용하는 예제만 둡니다.

## 스키마 계약

### 서비스 앱에서 엔진 호출

엔진이 `contracts/trading-engine/v1/openapi.yaml`을 소유합니다. 현재 `POST /simulations`의 경로와 형식을 v1으로 기록합니다. 서비스 앱의 `adapter.out.engine`과 엔진의 `adapter.in.web`이 이 계약에 맞춰 각자 매핑합니다.

| 항목 | v1 |
| --- | --- |
| 요청 | `symbol`은 선행 0을 보존하는 문자열, `start`와 `end`는 양 끝을 포함하는 `YYYY-MM-DD`, `initialCash`는 1원 이상 1억 원 이하 정수 |
| 전략 | `BUY_AND_HOLD`는 `shortPeriod`, `longPeriod` 생략 또는 `null`. `SMA_CROSSOVER`는 거래일 기준 양의 정수 `0 < shortPeriod < longPeriod` |
| 성공 | JSON `symbol`, `currency`, `finalEquity`, `cumulativeReturn`, `maxDrawdown`, `series`, `fills`. 금액은 정수 원, 수익률과 낙폭은 비율, 수량은 정수 주. `series`는 거래일 오름차순, `fills`는 체결 순서 |
| 오류 | 400 입력 오류, 422 거래 기간 오류, 500 실행 오류. `application/problem+json`에 `status`, `code`, `detail`을 기록. 500의 `requestId`는 `X-Request-Id`와 연계 |

앱의 `/api/backtests`와 `/api/backtests/stream`은 별도 사용자 계약입니다. 모르는 422 코드는 앱에서 `UNAVAILABLE_PERIOD`로, 엔진의 500과 통신 장애는 `ENGINE_UNAVAILABLE`(502)로 처리합니다. 양쪽에서 실제 직렬화한 요청과 200·400·422·500 응답을 동일한 스키마 및 예제로 검증합니다. 날짜 순서와 전략별 기간 등 업무 조건은 유스케이스 경로에서 검증합니다. v1에서 선택 응답 필드를 추가할 때는 기존 소비자가 읽을 수 있는지 확인합니다. 필수 필드, 의미, 단위가 바뀌면 새 버전을 병행 제공하고 소비자를 먼저 전환합니다.

### 동기화 앱에서 엔진에 일봉 제공

동기화 앱이 `contracts/market-data/v1/daily-prices.schema.yaml`을 소유합니다. v1 저장소는 발행된 CSV 스냅샷이며, 동기화 앱이 같은 스냅샷을 다음 동기화의 병합 기준으로 읽습니다. 파일 위치는 실행 설정으로 주입합니다. 로컬 기본값은 저장소 루트의 `.local/market-data/daily-prices/v1/005930.csv`로 제안합니다. 경로를 루트 기준으로 해석해 `bootRun`과 실행 JAR에 같은 경로를 전달합니다.

| 항목 | v1 |
| --- | --- |
| 파일 | UTF-8, 첫 줄 `date,open,high,low,close,volume`, 종목은 파일명 `005930.csv`로 식별 |
| 행 | `date`는 서울 기준 거래일(`YYYY-MM-DD`). 날짜 오름차순, 중복 없는 한 거래일 한 행, 1행 이상 |
| 열 | `open`, `high`, `low`, `close`는 원 단위 양의 정수. `low ≤ min(open, close)`, `max(open, close) ≤ high`. `volume`은 0 이상 정수 주. 숫자는 Java `long`으로 읽을 수 있는 범위 |
| 가격 기준 | 현재 공급처가 제공하는 가격 사용. KIS는 원주가를 요청하며 기업행위는 별도로 반영하지 않음 |

동기화는 서울 기준 최근 5년을 조회하고 범위보다 오래된 행을 보존합니다. 공급처 오류, 중복, 조회 범위 위반이나 기존 거래일 누락이 있으면 기존 스냅샷을 계속 제공합니다. 같은 경로의 수동 실행과 스케줄 실행은 한 번에 하나만 쓰도록 유스케이스 시작부터 발행까지 제어합니다. 검증이 끝난 파일을 동일한 파일시스템에서 원자적으로 교체합니다. 교체가 실패하면 기존 파일을 보존합니다.

엔진은 백테스트마다 스냅샷을 한 번 열어 시작일 이전 일봉을 포함한 이력을 읽습니다. 완료된 스냅샷 하나로 전체 실행을 계산합니다. 파일이 없거나 손상되면 엔진 실행 오류(500)로, 유효한 스냅샷에서 범위나 선행 일봉이 부족하면 거래 기간 오류(422)로 반환합니다. CSV 열과 순서, 단위를 바꾸면 새 버전 경로를 사용합니다. 생산자와 소비자는 같은 정상 예제와 손상·중복·역순 예제로 호환성을 확인합니다.

## 마이그레이션 순서

| Change | 변경과 검증 | 복구 |
| --- | --- | --- |
| A. 서비스 앱 코드 정리 | 사용자 API와 엔진 호출의 DTO와 매핑 분리. 재생 진행과 스트림 전송의 책임 정리. Actor 시나리오로 성공 응답, 422의 사용자 안내와 스트림 완료를 고정 | 같은 사용자 API 및 `/simulations` 요청으로 이전 구현을 실행 |
| B. 엔진 코드 정리 | 시뮬레이션과 전략 준비 흐름 정리. `Portfolio`와 `TradingWindow`의 상태 변화 테스트 분리. 두 전략의 결과와 선행 일봉 부족을 고정 | 같은 엔진 API와 CSV로 이전 구현을 실행 |
| C. 일봉 동기화 코드 정리 | 동일한 CSV 경로에서 `PriceSync`를 유스케이스, 도메인, 발행 어댑터로 분리. 공급처 픽스처와 임시 저장소로 이력 보존, 재실행과 실패를 고정 | 쓰기 프로세스를 종료한 뒤 같은 경로에서 이전 동기화 앱을 실행 |
| D. 엔진 HTTP 계약 고정 | A·B 이후. OpenAPI와 공용 검증 예제 추가. 실제 앱에서 엔진을 호출해 성공 결과, 422 사유, 502와 요청 ID, 스트림 완료를 검증 | 기존 `/simulations` 경로와 형식으로 서로 다른 버전의 앱과 엔진을 연결 |
| E. 스냅샷 저장소 전환 | B·C 이후. 기존 쓰기를 멈춘 뒤 최신 CSV를 백업하고 새 경로에 초기화. 런타임 파일이 없을 때만 추적 중인 초기 CSV를 사용. 행 수, 첫·마지막 거래일과 파일 내용 대조. 갱신 중 읽기와 실패 시 보존 검증 | 새 쓰기를 중지한 뒤 마지막 정상 스냅샷을 기존 경로에 옮기고 엔진과 동기화 설정을 함께 되돌림 |
| F. 디렉터리 이동과 경계 고정 | D·E 이후. 파일 이동, `settings.gradle` 매핑, Mise 실행·빌드와 서버 문서 갱신. Gradle에서 `:app → :backtest` 외 앱 간 의존 차단. 개발 실행, JAR 실행, 수동 동기화와 스케줄 설정 확인 | 같은 Gradle 프로젝트 ID와 명령으로 파일 이동과 경로 설정을 함께 복구 |

B의 첫 적용에서 `RunSimulation`과 `application.simulation`을 도입했습니다. `PortfolioTest`와 `TradingWindowTest`를 분리하고 `SimulationTest`에서 `Investor`와 테스트 전용 일봉 픽스처를 사용합니다. A·B·C는 독립적으로 검토할 수 있고 D와 E도 각각 필요한 선행 변경이 끝나면 진행할 수 있습니다.

첫 적용 전후의 실행 JAR을 같은 CSV로 비교했습니다. 삼성전자 2024년 1월 2일~2월 29일의 매수 후 보유 및 5일·20일 이동평균 교차 결과, 선행 일봉 부족의 422 응답과 재생 스트림이 일치했습니다.

각 변경에서 `./mise run backend:test`와 `./mise run backend:build`를 실행합니다. 같은 초기 스냅샷으로 두 전략의 거래일별 평가액, 체결과 집계 결과를 비교하고 선행 데이터 부족 시 응답을 확인합니다. 추적 중인 초기 CSV는 2021년 12월 20일부터 2026년 12월 17일까지 1,222행입니다. 로컬에서 갱신한 CSV를 옮길 때는 해당 파일의 행 수와 날짜를 기준으로 비교합니다.

현재 명령과 HTTP 응답은 [서버 실행 문서](server.md)에서 확인할 수 있습니다.
