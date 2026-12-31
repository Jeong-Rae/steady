# 백엔드에서 쓰는 투자 용어와 행위

[공통 언어](../../../docs/ubiquitous-language.md)의 투자 결과 계산을 앱 서버와 거래 엔진에서 모두 `CalculateInvestmentResultUsecase.calculate`로 표현합니다. 앱 서버는 조건을 받아 결과를 전달하고, 엔진은 과거 거래일을 따라 모의 거래와 자산 평가를 수행합니다.

## 종목과 가격 기록 준비

| 행위 | 담당 코드 | 입력과 결과 |
| --- | --- | --- |
| 일봉 갱신 | [PriceSync](../price-sync/src/main/java/dev/steady/prices/application/sync/PriceSync.java) · [DailyPriceHistory](../price-sync/src/main/java/dev/steady/prices/domain/history/DailyPriceHistory.java) | `refresh`는 최근 5년을 수집해 이전 기록과 병합. 중복 날짜와 기존 거래일 누락을 검사한 뒤 파일 교체. `snapshot`은 10년을 새로 수집해 양 끝 날짜를 검증 |
| 주가 기록 읽기 | [CsvDailyPrices](../engine/src/main/java/dev/steady/engine/adapter/out/marketdata/CsvDailyPrices.java) | 엔진 시작 시 종목별 파일을 읽어 날짜순 일봉 묶음(`PriceHistory`) 생성 |
| 계산할 수 있는 종목 조회 | [종목 목록](../engine/src/main/java/dev/steady/engine/adapter/out/marketdata/EnumInstrumentRepository.java) · [InvestmentResultCalculator.instruments](../engine/src/main/java/dev/steady/engine/application/simulation/InvestmentResultCalculator.java) | `GET /api/backtests/instruments`에서 엔진의 `GET /simulations/instruments`를 호출. 종목 코드와 이름, 통화, 첫 거래일, 마지막 거래일 반환 |

## 투자 결과 계산

[앱 서버](../app/backtest/src/main/java/dev/steady/app/backtest/adapter/in/web/controller/BacktestController.java)는 `POST /api/backtests`와 `POST /api/backtests/stream`으로 같은 투자 조건(`InvestmentConditions`)을 받습니다. 두 경로 모두 [거래 엔진](../engine/src/main/java/dev/steady/engine/adapter/in/web/controller/BacktestController.java)의 `POST /simulations`에 계산을 요청합니다.

| 행위 | 담당 코드 | 판단과 결과 |
| --- | --- | --- |
| 조건 검증 | [InvestmentConditions](../engine/src/main/java/dev/steady/engine/domain/backtest/InvestmentConditions.java) · [StrategySelection](../engine/src/main/java/dev/steady/engine/domain/strategy/StrategySelection.java) | `symbol`, `start`, `end`, `initialCash`, `strategy` 확인. `SMA_CROSSOVER`에는 `shortPeriod`와 `longPeriod`가 필요하며 `BUY_AND_HOLD`에 두 기간을 지정하면 거절 |
| 계산할 거래일 선택 | [PriceHistory.windowFor](../engine/src/main/java/dev/steady/engine/domain/marketdata/PriceHistory.java) · [TradingWindow.requireWarmup](../engine/src/main/java/dev/steady/engine/domain/marketdata/TradingWindow.java) | 기간 밖의 요청과 거래일이 없는 요청을 구분. 시작일 전 기록이 부족하면 사용 가능한 거래일 수와 가능한 경우 가장 이른 시작일 반환 |
| 매매 신호 판단 | [BuyAndHold](../engine/src/main/java/dev/steady/engine/domain/strategy/BuyAndHold.java) · [SmaCrossover](../engine/src/main/java/dev/steady/engine/domain/strategy/SmaCrossover.java) | `signalAtOpen`이 거래일마다 `BUY`, `SELL`, `HOLD` 중 하나를 반환. 이동평균 교차는 [종가 기준 신호](../engine/src/main/java/dev/steady/engine/adapter/out/indicator/Ta4jCrossoverSignals.java)를 다음 거래일에 사용 |
| 체결과 자산 기록 | [Portfolio.tradeDay](../engine/src/main/java/dev/steady/engine/domain/portfolio/Portfolio.java) | 시가에 체결한 내역(`Fill`)을 남기고 현금과 보유 수량을 갱신. 종가로 평가한 마감 자산과 일봉(`EquityPoint`)을 거래일마다 추가 |
| 결과 확정 | [Portfolio.result](../engine/src/main/java/dev/steady/engine/domain/portfolio/Portfolio.java) | 마지막 마감 자산과 기간 수익률, 최대 하락률, 전체 자산 기록과 체결 내역을 `InvestmentResult`로 반환 |

앱 서버와 엔진의 시작 투자금 허용 범위는 종목 통화 기준 1부터 1억까지의 정수입니다. [화면의 달러 입력 상한](../../frontend/docs/ubiquitous-language.md)은 10만 달러입니다. 환율과 표시 통화는 계산 요청에 포함되지 않습니다.

## 계산 결과 전달

전체 응답은 [BacktestResponse](../app/backtest/src/main/java/dev/steady/app/backtest/adapter/in/web/dto/BacktestResponse.java)로 한 번에 보냅니다. 구간 응답은 엔진이 전체 계산을 끝낸 뒤 [InvestmentResultReplay](../app/backtest/src/main/java/dev/steady/app/backtest/application/replay/InvestmentResultReplay.java)가 거래일 순으로 나눠 보냅니다. 구간은 계산 진행률을 뜻하지 않습니다.

| 필드 | 해석 |
| --- | --- |
| `start`, `complete` | 구간 응답의 첫 거래일 위치(0부터 시작)와 마지막 구간 여부. 요청의 `start`는 투자 시작일 |
| `series`, `fills` | 해당 구간에 새로 포함된 일봉과 마감 자산, 체결 내역. 전체 응답에서는 전 기간 기록 |
| `currency`, `finalEquity` | 종목 통화와 기준일 마감 자산. 중간 구간에서는 해당 구간 마지막 날의 자산 |
| `cumulativeReturn`, `maxDrawdown` | 투자 시작부터 기준일까지의 기간 수익률과 최대 하락률. 10%는 0.1로 전송. 하락률은 0 이상이며 화면에서 하락 방향을 표시 |

중간 요약은 제출한 시작 투자금과 지금까지의 최고 자산을 기준으로 계산합니다. 마지막 구간은 엔진의 최종 요약을 사용합니다. 모든 구간의 기록을 순서대로 합치면 전체 응답의 자산 기록과 체결 내역에 일치해야 합니다.

## 오류와 복구

[오류 응답](../app/backtest/src/main/java/dev/steady/app/backtest/adapter/in/web/handler/BacktestExceptionHandler.java)의 `code`는 원인, `action`은 가능한 조치입니다. [복구 안내](../app/backtest/src/main/java/dev/steady/app/backtest/adapter/in/web/handler/Recovery.java)의 `suggestion`과 `detail`은 화면에서 읽는 문구입니다. 사용자가 고칠 수 있는 조건을 명시하고, 재시도가 가능하면 “같은 조건으로 다시 시도해 주세요.”라고 안내합니다.

- **400** 요청 형식이나 투자 조건 오류. 해당 입력을 확인하거나 지원 종목을 다시 조회합니다.
- **422** 선택한 기간으로 계산 불가. `INSUFFICIENT_WARMUP`이면 `warmup.availableDays`와 가능한 경우 `earliestStart`를 보내 화면에서 조정할 조건을 안내합니다.
- **502** 엔진 응답을 받지 못한 경우. `RETRY`로 같은 조건의 재시도를 안내하고 `requestId`로 호출을 추적합니다.
