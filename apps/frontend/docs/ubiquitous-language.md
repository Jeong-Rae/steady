# 프런트엔드에서 쓰는 투자 용어와 행위

[공통 언어](../../../docs/ubiquitous-language.md)를 화면과 사용자 행동에 적용합니다. 아래 표의 현재 문구는 코드에서 찾을 위치를, 권장 문구는 화면을 수정할 때 쓸 표현을 나타냅니다.

## 화면 문구 적용 위치

| 위치 | 현재 문구 | 권장 문구 |
| --- | --- | --- |
| [페이지 접근성 이름과 빈 상태](../src/backtest/BacktestPage/BacktestPage.tsx) | 백테스트 / 지금은 백테스트할 종목이 없어요. | 과거 투자 결과 / 지금은 투자 결과를 계산할 수 있는 종목이 없어요. |
| [조건 패널](../src/backtest/run/Settings/Settings.tsx)과 [제출 버튼](../src/backtest/run/RunBacktestButton/RunBacktestButton.tsx) | 백테스트 설정 / 백테스트 실행 | 투자 조건 / 투자 결과 계산하기 |
| [종목 선택](../src/backtest/run/InstrumentSelect/InstrumentSelect.tsx) | 실행 전까지 삼성전자 결과를 표시해요. | 다시 계산하기 전까지 삼성전자 결과를 보여 드려요. |
| [투자금 입력](../src/backtest/run/InitialCashField/InitialCashField.tsx)과 [오류 조치](../src/backtest/failure.ts) | 초기 투자금 / 초기 투자금 수정 | 시작 투자금 / 시작 투자금 수정 |
| [차트 탭](../src/backtest/performance/ChartPanel/ChartPanel.tsx)과 [날짜 선택](../src/backtest/performance/Chart/TradingDaySlider.tsx) | 자산 추이 / 초기 투자금 | 자산 변화 / 시작 투자금 |
| [결과 요약](../src/backtest/performance/Valuation/Valuation.tsx) | 평가가치 / 누적 수익률 / 최대 낙폭 (MDD) | 투자 결과 요약 / 기간 수익률 / 최고점 대비 최대 하락률 |
| [도움말](../src/backtest/guide/GuideContent.tsx) | 백테스트 실행을 눌러 주세요. | 조건을 바꾼 뒤 [투자 결과 계산하기]를 눌러 주세요. |
| [오류 제목](../src/backtest/recovery/registry.ts) | 백테스트를 완료하지 못했어요. | 투자 결과를 받지 못했어요. |

새 결과를 요청할 때는 **계산하기**, 이미 받은 내역을 열 때는 **보기**, 전송이 끊겼을 때는 **다시 시도**를 씁니다. 투자 실험을 권할 때는 “투자 기간을 바꿔서 수익률이 어떻게 달라지는지 확인해 보세요.”처럼 바꿀 조건과 확인할 결과를 짚습니다. [토스 라이팅 원칙](https://toss.tech/article/8-writing-principles-of-toss) · [SEED Writing](https://seed-design.io/foundations/writing)

## 조건을 편집하고 제출하기

| 행동 | 바뀌는 값과 결과 | 적용 위치 |
| --- | --- | --- |
| 처음 열기 | 종목 목록의 첫 종목과 기본 조건으로 자동 계산 | [BacktestPage](../src/backtest/BacktestPage/BacktestPage.tsx) |
| 종목 바꾸기 | 새 종목 범위를 벗어난 시작일과 종료일을 각각 보정. 종목 통화가 바뀌면 투자금과 통화를 새 기본값으로 설정 | [draftForInstrument](../src/backtest/run/draft.ts) |
| 조건 수정·초기화 | 편집 중인 조건(`Draft`)을 수정하거나 처음 값으로 복원. 결과의 기준은 마지막으로 제출한 조건(`Conditions`) | [조건 구분](../src/backtest/conditions.ts) · [초기화](../src/backtest/run/SettingsActions/SettingsActions.tsx) |
| 투자 결과 계산하기 | 날짜와 금액, 전략별 입력을 검증해 제출. 요청 중에는 중복 제출을 막고, 완료 후 같은 조건을 제출하면 다시 요청 | [Settings](../src/backtest/run/Settings/Settings.tsx) · [useBacktest](../src/backtest/run/useBacktest.ts) |

**입력 통화**(`cashCurrency`)는 금액을 마지막으로 입력한 통화입니다. **표시 통화**(`currency`)는 화면에서 고른 통화입니다. **종목 통화**는 서버에 보내는 시작 투자금의 단위입니다. 환율은 1달러당 원화 금액입니다.

[금액 환산](../src/backtest/run/draft.ts)은 입력한 금액에서 표시 금액과 제출 금액을 각각 구합니다. 통화를 바꾸면 환산한 투자금을 정수로 반올림합니다. 두 금액 모두 각 통화의 입력 범위(1원부터 1억 원, 1달러부터 10만 달러)에 들어야 합니다. [결과 표시](../src/backtest/displayCurrency.ts)는 선택한 통화와 유효한 환율을 바로 반영합니다. 이미 계산한 수익률의 기준은 그대로입니다.

예를 들어 미국 종목에 130만 원을 입력하고 환율을 1,300원으로 정하면 1,000달러를 제출합니다. 환율을 1,250원으로 바꾸면 기존 결과의 원화 표시가 바뀝니다. 같은 원화 금액으로 다시 계산하면 1,040달러를 제출합니다.

## 결과를 보고 오류에서 복구하기

- **결과 받기.** [첫 구간](../src/backtest/run/useBacktest.ts)이 오면 이전 결과를 교체합니다. 후속 구간은 자산 기록과 거래 내역에 이어 붙입니다. 중간 요약의 [현재 자산]은 기준일을 붙여 [3월 15일 기준 자산]처럼 표시하고, 수신이 끝나면 [최종 자산]으로 표시하는 것을 권장합니다.
- **거래일 선택하기.** [차트](../src/backtest/performance/PerformanceChart/PerformanceChart.tsx)에서 선택한 날의 마감 자산과 하루 손익을 확인합니다. 주가 탭의 종가는 주당 가격입니다. 기간 요약의 기준일은 차트 선택과 독립적입니다.
- **거래 걸러 보기.** [매수·매도 선택](../src/backtest/trades/Trades.tsx)은 표에만 적용합니다. [거래 요약](../src/backtest/trades/summarizeTrades.ts)은 받은 모든 거래일과 체결을 사용합니다. [보유 기간과 평균 체결가 등 세부 집계 기준](../../../docs/design/backtest-metrics.md)
- **조건 고치기.** [이동평균 기록 부족](../src/backtest/recovery/movingAverage.tsx) 시 가능한 시작일과 장기 기간을 제안합니다. 사용자가 선택하면 종목과 날짜, 전략 설정이 제출 당시와 같고 수정 결과가 유효할 때만 제안값을 적용합니다. 다음 계산은 사용자가 제출할 때 시작합니다.
- **다시 시도하기.** [응답이 끊기거나 순서가 맞지 않으면](../src/backtest/run/stream.ts) 오류를 알립니다. [다시 시도]는 마지막으로 제출한 조건을 다시 보냅니다.
