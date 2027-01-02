# 백엔드 모듈 분리와 마이그레이션

현재 유스케이스가 보장하는 동작을 테스트에 고정한 뒤 클래스와 함수, 패키지의 책임을 정리합니다. 그 위에 서비스 앱과 트레이딩 엔진의 HTTP 계약, 마켓 데이터 동기화 앱과 엔진의 스냅샷 계약을 둡니다.

## 로컬 일봉으로 4개 종목의 투자 결과 계산

엔진은 기동할 때 로컬의 분할 반영 CSV를 읽어 종목별 불변 가격 이력을 구성합니다. 서비스 앱은 한 요청에 한 종목을 지정합니다. 계산마다 가격과 환율 이력을 공유하고 전략과 포트폴리오를 새로 만듭니다.

| 도메인 | 책임 |
| --- | --- |
| 종목 | 삼성전자(`005930`)는 KRW, `AAPL`, `SPY`, `QQQ`는 USD를 사용합니다. 투자 통화를 지정하지 않으면 종목의 통화를 사용합니다. |
| 가격 이력 | 종목별 거래일 순서와 범위를 검사합니다. 시작일 전 이력은 이동평균 계산에 사용합니다. |
| 포트폴리오 | `Portfolio.open`에서 투자 통화에 따라 `Won` 또는 `Dollar`를 선택합니다. `Money<T>`는 같은 통화끼리만 십진수로 연산합니다. 매수 가능 수량을 정수로 내리고 당시 1주에 해당하는 환산 수량의 배수로 주문합니다. |

1. `FilesystemCsvRepository`가 `.prices/adjusted/`에서 종목별 일봉과 `USDKRW.csv`를 읽습니다. 설정한 디렉터리의 파일이 누락되거나 잘못된 경우 초기화를 중단합니다.
2. 앱의 `CalculateInvestmentResultUsecase`가 종목과 조건을 검증하고 HTTP로 엔진을 호출합니다. 엔진은 요청을 독립적으로 검증합니다.
3. `CalculateInvestmentResultUsecase`는 `PriceHistoryRepository` 포트에서 종목의 이력을 얻습니다. `PriceHistory.windowFor`가 요청 구간을 정하고 `TradingStrategies`가 전략을 준비합니다.
4. `ExchangeRateRepository`에서 가져온 환율 이력은 마지막 거래일과 그 이전 14일 동안의 가장 최근 종가를 반환합니다. 투자 통화가 종목 통화와 다르면 이 환율로 가격을 환산합니다.
5. `TradingWindow`가 거래일마다 포트폴리오에 신호를 전달합니다. 앱은 체결과 평가 결과를 JSON 또는 NDJSON으로 전달합니다.

10년 전체를 매수 후 보유로 계산할 때는 종목별 첫 거래일과 마지막 거래일을 지정합니다. 이동평균 교차는 장기 기간만큼 선행 일봉을 확보한 시점부터 계산합니다. CSV 교체는 엔진 재시작 시 반영합니다. 수집과 원격 저장소 접근은 이 실행 흐름에서 제외합니다.

## 헥사고날 아키텍처 안의 패키지

입력 포트는 `application.port.in`에서 업무 동사와 `Usecase` 접미사로 이름을 짓습니다. 구현은 유스케이스별 패키지에 둡니다. 출력 포트는 `application.port.out`에 두고 필요한 외부 기능을 이름으로 표현합니다.

| 앱과 패키지 루트 | 입력 포트와 구현 | 도메인 패키지 |
| --- | --- | --- |
| 서비스 앱 `dev.steady.app.backtest` | `CalculateInvestmentResultUsecase` → `application.execution.RemoteInvestmentCalculator` | `backtest` 투자 조건, `strategy` 전략 선택, `result` 조회 결과, `shared` 공통 입력 오류와 일봉 |
| 엔진 `dev.steady.engine` | `CalculateInvestmentResultUsecase` → `application.simulation.InvestmentResultCalculator` | `backtest` 시뮬레이션 조건, `marketdata` 가격 이력과 거래 구간, `strategy` 신호와 전략, `portfolio` 체결과 평가, `shared` 금액·일봉·입력 오류 |
| 동기화 `dev.steady.prices` | `SyncDailyPricesUsecase` → `application.sync.PriceSync` | `price` 일봉 값 검증, `history` 수집 범위와 이력 병합 |

엔진의 `PriceHistoryRepositoryAdapter`와 `ExchangeRateRepositoryAdapter`는 `CsvRepository`로 읽은 행을 도메인 이력으로 복원합니다. DB로 전환할 때도 저장소 포트와 이력 객체의 기간 판정 규칙을 유지합니다.

동기화 앱은 `MarketStorage.begin()`으로 한 번에 게시할 종목, 원주가, 환율 저장소를 엽니다. `RawPriceHistory`와 `ExchangeRateHistory`가 갱신 범위를 정하고 새 자료를 병합합니다. 로컬 일봉 파일은 `SnapshotRepositoryAdapter`가 교체합니다.

각 앱의 `domain.shared`는 해당 앱 안에서 여러 기능이 함께 쓰는 타입에 한정합니다. 같은 말단 패키지에서 협력하는 `Position`이나 `Recovery`는 패키지 접근으로 둡니다.

| 패키지 | 담당 동작 |
| --- | --- |
| `adapter.in.web.controller` | 요청을 입력 포트로 전달하고 결과 반환 |
| `adapter.in.web.dto` | 사용자 API 또는 엔진 API의 요청과 응답 변환 |
| `adapter.in.web.handler` | 예외를 HTTP 상태와 오류 응답으로 변환. 앱은 복구 안내도 결정 |
| `application.replay`, `adapter.in.web.stream` | 서비스 앱의 재생 구간 계산과 NDJSON 전송 |
| `adapter.out.engine`, `adapter.out.engine.dto` | 엔진 호출과 전용 전송 타입 변환 |
| `adapter.out.marketdata`, `adapter.out.indicator` | 엔진의 CSV 로드와 ta4j 지표 계산 |
| `adapter.in.job`, `adapter.out.provider`, `adapter.out.snapshot` | 동기화 작업 시작, 공급처 호출, CSV 읽기와 원자적 교체 |
| `config` | 공급처 선택, HTTP 클라이언트와 전략 준비 객체 조립 |

### HTTP 계약과 인수 테스트

컨트롤러 테스트는 실제 웹 어댑터에 입력 포트 대역을 연결합니다. MockMvc로 요청하고 Spring REST Docs에 요청과 응답의 필드, 자료형, 필수 여부를 선언합니다. 성공과 오류 예시는 각 모듈의 `build/generated-snippets`에 생성됩니다. NDJSON은 실제 응답 본문을 기록하고 줄별 시작 위치와 완료 표시를 확인합니다.

인수 테스트는 통합 테스트 역할을 합니다. Actor가 실제 유스케이스와 도메인, 인프라를 거쳐 관찰한 결과를 검증합니다. 외부 시스템 응답과 초기 상태는 픽스처로 준비합니다. `has...`는 사전 조건을 만들고 `can...`과 `cannot...`은 핵심 행동과 결과 검증을 묶습니다.

| 시나리오 | 실제 실행 경로 | 관계와 관찰할 결과 |
| --- | --- | --- |
| 앱 `BacktestAcceptanceTest` | 입력 포트 → `RemoteInvestmentCalculator` → `HttpTradingEngine` → 로컬 엔진 대역 | 투자자가 요청한 종목과 거래일의 체결, 평가액과 기간 거부 사유 |
| 엔진 `SimulationAcceptanceTest` | `CalculateInvestmentResultUsecase` → 전략·포트폴리오 → 결과 반환. 실제 CSV 어댑터로 테스트용 일봉 로드 | 투자금과 전략에 따른 체결일, 수량과 평가액. 선행 이력이 부족하면 거부 사유 |
| 동기화 `PriceSyncAcceptanceTest` | `PriceSync.refresh` → 공급처 대역 → 일봉 검증과 실제 파일 교체 | 운영자가 관리하는 기존 이력과 갱신 후 파일의 거래일 순서, 실패 전후 파일 내용 |

공급처의 인증과 페이지 요청은 `PriceSourceTest`에서 로컬 HTTP 서버와 실제 공급처 어댑터로 검증합니다.

`PortfolioTest`의 재처리 거부 사례는 첫 거래의 결과를 저장하고 같은 거래일에 다른 행동을 시도한 뒤, 공개 결과가 보존됐는지 검증합니다. 이 테스트는 Spring 없이 실제 도메인 객체를 호출합니다.

```java
@Test
void 같은_거래일을_다시_처리하면_첫_평가를_보존한다() {
    var portfolio = new Portfolio(Instrument.SAMSUNG, new Money(105));
    var day = new Candle(LocalDate.of(2024, 4, 25), 10, 12, 10, 12, 100);
    portfolio.tradeDay(day, TradeSignal.BUY);
    var before = portfolio.result();


    assertThatIllegalArgumentException().isThrownBy(() -> portfolio.tradeDay(day, TradeSignal.SELL));


    assertThat(portfolio.result()).isEqualTo(before);
}
```

`State → State′` 테스트에서는 입력 상태와 공개 행위, 관찰할 다음 상태를 드러냅니다. `Portfolio`는 `result()`로 관찰합니다. 105원으로 시가 10원에 매수하고 다음 거래일 시가 9원에 매도하면 10주 전량 체결 후 최종 평가액은 95원입니다. 9원으로 시가 10원에 매수하면 체결 없이 잔액을 보존합니다. 반복 거래일은 거부하며 이전 평가와 체결을 보존합니다. 시뮬레이션 구간 재생은 `TradingWindowTest`로 옮겨 전략이 둘째 날에 낸 매수 신호가 그날 시가에 체결되는지 확인합니다.

## 경계와 데이터 소유권

| 앱 | 유스케이스와 소유 데이터 | 담당 코드와 후속 변경 |
| --- | --- | --- |
| Service App | 투자 조건 검증, 엔진 호출, 결과 응답과 스트림 재생, 오류 안내 | `:backtest`의 `RemoteInvestmentCalculator`, `BacktestController`, `HttpTradingEngine`. 사용자 API와 엔진 호출의 DTO를 각 어댑터에서 관리 |
| Trading Engine | 거래일 범위와 선행 일봉 판단, 전략과 체결, 포트폴리오와 성과 계산 | `InvestmentResultCalculator`와 `PriceHistoryRepository` 포트 유지. 웹 응답에서 도메인 레코드를 경계 타입으로 매핑하고, `PriceHistoryRepositoryAdapter`의 입력을 발행 스냅샷으로 전환 |
| Market Data Sync | KIS·공공데이터 Open API 호출, 일봉 검증과 병합, 스냅샷 쓰기 | `PriceSync`에서 공급처 조회, 날짜 병합과 CSV 파일 교체를 분리. `PriceSyncConfiguration`에서 공급처 선택, `PriceSyncJob`에서 실행 |

```mermaid
flowchart LR
    Browser[프런트엔드] -->|투자 결과 계산 API| App[Service App]
    App -->|POST /simulations| Engine[Trading Engine]
    Provider[KIS·공공데이터] -->|일봉 응답| Sync[Market Data Sync]
    Sync -->|쓰기| Snapshot[일봉 스냅샷 v1]
    Snapshot -->|읽기| Engine
```

기존 CSV를 읽을 때는 과거 행도 `DailyPrice`로 복원합니다. 열 개수나 값이 잘못되면 발행을 중단하고 원본을 보존합니다.

HTTP 요청은 기존처럼 동기식으로 처리합니다. 일봉 동기화는 수동 실행이나 스케줄에 따라 독립적으로 수행합니다. 엔진은 시작되기 전에 준비된 스냅샷을 읽을 수 있으므로 동기화 프로세스의 실행 여부에 의존하지 않습니다. 로컬에서는 파일을 공유하고, 배포 환경에서는 동기화 앱에 쓰기 권한을, 엔진에는 읽기 권한을 부여할 수 있는 볼륨이 필요합니다.

## 저장소 전환 후 디렉터리 구조

업무 용어와 규칙의 범위를 DDD(Domain-Driven Design)의 바운디드 컨텍스트로 나눕니다. 서비스 앱에는 `backtest`를 두고, 엔진은 거래 시뮬레이션을, 동기화 앱은 일봉 수집과 이력 관리를 한 컨텍스트로 둡니다.

```text
apps/backend/
├── service-app/                       # :app, AppApplication
│   └── backtest/                       # :backtest, dev.steady.app.backtest
│       ├── domain/                     # InvestmentConditions, StrategySelection
│       ├── application/               # execution/, replay/, port/{in,out}
│       └── adapter/{in/web,out/engine}  # 사용자 API와 엔진 HTTP 매핑
├── trading-engine/                     # :engine, dev.steady.engine
│   ├── domain/                         # Portfolio, TradingWindow, PriceHistory
│   ├── application/                    # simulation/, port/{in,out}
│   └── adapter/{in/web,out/marketdata,out/indicator}
├── market-data-sync/                   # :price-sync, dev.steady.prices
│   ├── domain/                         # DailyPrice, 일봉 이력 병합 규칙
│   ├── application/                    # sync/, port/{in,out}
│   ├── adapter/{in/job,out/provider,out/snapshot}
│   └── seed/daily-prices/v1/005930.csv  # API 키 없이 시작하는 초기 스냅샷
└── contracts/
    ├── trading-engine/v1/openapi.yaml
    └── market-data/v1/daily-prices.schema.yaml
```

- 입력 어댑터는 `application.port.in`을 호출합니다. 유스케이스는 도메인 연산과 `application.port.out` 호출 순서를 정합니다. Spring의 실행 설정과 HTTP·파일 입출력은 각 앱의 조립 코드와 어댑터에 둡니다.
- 서비스 앱의 투자 조건과 엔진의 시뮬레이션 규칙은 각 컨텍스트가 소유합니다. 서비스 앱의 결과 모델은 사용자 응답과 스트림 재생에 쓰는 조회 모델로 다룹니다. 엔진의 `Portfolio`는 수량, 잔액과 체결 규칙을 담당합니다.
- 동기화 유스케이스는 `PriceSource`와 스냅샷 저장 포트를 사용합니다. 날짜, 가격과 기존 이력 보존 규칙은 도메인에 두고, 페이지 처리와 공급처 인증, CSV 직렬화는 출력 어댑터에 둡니다. 교체할 스냅샷 전체를 검증한 뒤 한 번에 발행합니다.
- 실행 프로젝트 간 Gradle 의존성은 금지합니다. `:app → :backtest`는 한 앱 안의 조립 의존성입니다. 모듈 간 타입은 어댑터에서 계약으로 변환합니다. `contracts/`에는 스키마와 계약 검증에 사용하는 예제만 둡니다.

## 스키마 계약

### 서비스 앱에서 엔진 호출

엔진이 `contracts/trading-engine/v1/openapi.yaml`을 소유합니다. 현재 `POST /simulations`의 경로와 형식을 v1으로 기록합니다. 서비스 앱의 `adapter.out.engine`과 엔진의 `adapter.in.web`이 이 계약에 맞춰 각자 매핑합니다.

| 항목 | v1 |
| --- | --- |
| 요청 | `symbol`은 선행 0을 보존하는 문자열, `start`와 `end`는 양 끝을 포함하는 `YYYY-MM-DD`, 투자 통화를 지정하면 앱이 `conversion`에 `currency`와 `wonPerDollar`를 전달. 초기 투자금과 선택 항목 `recurringContribution`은 [계좌 정기 납입](/docs/server.md#계좌-정기-납입) 참조 |
| 전략 | `BUY_AND_HOLD`는 `shortPeriod`, `longPeriod` 생략 또는 `null`. `SMA_CROSSOVER`는 거래일 기준 양의 정수 `0 < shortPeriod < longPeriod` |
| 성공 | JSON `symbol`, `currency`, `finalEquity`, `cumulativeReturn`, `maxDrawdown`, `series`, `fills`. 금액은 투자 통화 기준 [십진 문자열](/docs/server.md), 수익률과 낙폭은 비율, 수량은 정수 주. `series`는 거래일 오름차순, `fills`는 체결 순서 |
| 오류 | 400 입력 오류, 422 거래 기간 오류, 500 계산 오류. `application/problem+json`에 `status`, `code`, `detail`을 기록. 500의 `requestId`는 `X-Request-Id`와 연계 |

앱의 `/api/backtests`와 `/api/backtests/stream`은 별도 사용자 계약입니다. 모르는 422 코드는 앱에서 `UNAVAILABLE_PERIOD`로, 엔진의 500과 통신 장애는 `ENGINE_UNAVAILABLE`(502)로 처리합니다. 양쪽에서 실제 직렬화한 요청과 200·400·422·500 응답을 동일한 스키마 및 예제로 검증합니다. 날짜 순서와 전략별 기간 등 업무 조건은 유스케이스 경로에서 검증합니다. v1에서 선택 응답 필드를 추가할 때는 기존 소비자가 읽을 수 있는지 확인합니다. 필수 필드, 의미, 단위가 바뀌면 새 버전을 병행 제공하고 소비자를 먼저 전환합니다.

### 동기화 앱에서 엔진에 일봉 제공

현재 입력은 [로컬 일봉](/docs/server.md)입니다. 열은 `date,open,high,low,close,volume,sharesPerOldShare` 순서입니다. 이전 6열 파일은 분할 배율을 1로 읽습니다. [액면분할 처리 기준](/docs/stock-splits.md)에 따라 시가와 종가, 수량을 계산합니다.

후속 작업에서 `contracts/market-data/v1/daily-prices.schema.yaml`에 파일 형식을 기록합니다. 경로를 전환할 때는 생산자와 소비자가 같은 정상 예제와 손상·중복·역순 예제를 사용해 호환성을 검증합니다.

## 마이그레이션 순서

| Change | 변경과 검증 | 복구 |
| --- | --- | --- |
| A. 서비스 앱 코드 정리 | 사용자 API와 엔진 호출의 DTO와 매핑 분리. 재생 진행과 스트림 전송의 책임 정리. REST Docs로 성공 응답, 422의 사용자 안내와 스트림 완료를 고정 | 같은 사용자 API 및 `/simulations` 요청으로 이전 구현을 실행 |
| B. 엔진 코드 정리 | 시뮬레이션과 전략 준비 흐름 정리. `Portfolio`와 `TradingWindow`의 상태 변화 테스트 분리. 두 전략의 결과와 선행 일봉 부족을 고정 | 같은 엔진 API와 CSV로 이전 구현을 실행 |
| C. 일봉 동기화 코드 정리 | 동일한 CSV 경로에서 `PriceSync`를 유스케이스, 도메인, 발행 어댑터로 분리. 공급처 픽스처와 임시 저장소로 이력 보존, 재실행과 실패를 고정 | 쓰기 프로세스를 종료한 뒤 같은 경로에서 이전 동기화 앱을 실행 |
| D. 엔진 HTTP 계약 고정 | A·B 이후. OpenAPI와 공용 검증 예제 추가. 실제 앱에서 엔진을 호출해 성공 결과, 422 사유, 502와 요청 ID, 스트림 완료를 검증 | 기존 `/simulations` 경로와 형식으로 서로 다른 버전의 앱과 엔진을 연결 |
| E. 스냅샷 저장소 전환 | B·C 이후. 기존 쓰기를 멈춘 뒤 최신 CSV를 백업하고 새 경로에 초기화. 런타임 파일이 없을 때만 추적 중인 초기 CSV를 사용. 행 수, 첫·마지막 거래일과 파일 내용 대조. 갱신 중 읽기와 실패 시 보존 검증 | 새 쓰기를 중지한 뒤 마지막 정상 스냅샷을 기존 경로에 옮기고 엔진과 동기화 설정을 함께 되돌림 |
| F. 디렉터리 이동과 경계 고정 | D·E 이후. 파일 이동, `settings.gradle` 매핑, Mise 실행·빌드와 서버 문서 갱신. Gradle에서 `:app → :backtest` 외 앱 간 의존 차단. 개발 실행, JAR 실행, 수동 동기화와 스케줄 설정 확인 | 같은 Gradle 프로젝트 ID와 명령으로 파일 이동과 경로 설정을 함께 복구 |

A·B·C의 패키지 분리와 동작 검증을 적용했습니다. D와 E는 독립적으로 진행할 수 있습니다.

첫 적용 전후의 실행 JAR을 같은 CSV로 비교했습니다. 삼성전자 2024년 1월 2일~2월 29일의 매수 후 보유 및 5일·20일 이동평균 교차 결과, 선행 일봉 부족의 422 응답과 재생 스트림이 일치했습니다.

각 변경에서 `./mise run backend:test`와 `./mise run backend:build`를 실행합니다. 같은 초기 스냅샷으로 두 전략의 거래일별 평가액, 체결과 집계 결과를 비교하고 선행 데이터 부족 시 응답을 확인합니다. 추적 중인 초기 CSV는 2021년 12월 20일부터 2026년 12월 17일까지 1,222행입니다. 로컬에서 갱신한 CSV를 옮길 때는 해당 파일의 행 수와 날짜를 기준으로 비교합니다.

현재 명령과 HTTP 응답은 [서버 실행 문서](/docs/server.md)에서 확인할 수 있습니다.
