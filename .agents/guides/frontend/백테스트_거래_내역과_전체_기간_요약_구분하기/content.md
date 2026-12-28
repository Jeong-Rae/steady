# 백테스트 거래 내역과 전체 기간 요약 구분하기

매수·매도 탭은 이미 받은 체결 중 표에 표시할 거래를 선택합니다. 거래 요약은 선택한 탭과 관계없이 같은 실행에서 받은 모든 거래일과 체결을 기준으로 계산합니다.

## Do Not 예시

```tsx
// 매도만 남기면 앞선 매수가 빠지고 초안을 읽으면 재실행 전에 기준 금액까지 바뀝니다.
const fills = result.fills.filter(fill => fill.side === side)
return <TradeSummary result={{ ...result, fills }} initial={draft.initialCash} />
```

## Do 예시

```tsx
// 전체 결과와 제출한 투자금을 요약에 전달하므로 탭을 바꿔도 보유 기간과 손익은 유지됩니다.
<Trades pending={isFetching} fills={result?.fills} />
<TradeSummary result={result} initial={request.initialCash} />
```

[결과 화면](../../../../apps/frontend/src/backtest/BacktestPage/Results.tsx)은 제출한 투자금과 그 요청의 결과를 함께 전달합니다. [거래 내역](../../../../apps/frontend/src/backtest/trades/Trades.tsx) 안에서만 체결을 거릅니다. 탭을 바꿀 때 백테스트를 다시 요청하지 않습니다.

| 수신 상태 | 거래 내역 | 거래 요약 |
| --- | --- | --- |
| 첫 응답 대기 또는 표시할 결과가 없는 오류 | 탭을 유지하고 건수와 거래 없음 안내를 비웁니다. | 소제목을 유지하고 수치를 비웁니다. |
| 중간 결과 수신 | 선택한 거래가 아직 없으면 현재까지의 상태임을 알립니다. | 지금까지 받은 전체 기간으로 갱신합니다. |
| 수신 완료 | 선택한 거래가 없으면 해당 기간에 거래가 없다고 알립니다. | 전체 기간의 결과를 유지합니다. |

[거래 화면 시나리오](../../../../apps/frontend/tests/backtest/trades.spec.ts)처럼 응답 전에 매도를 선택하고 응답 후 매도 행만 표시되는지 확인합니다. 매수와 매도가 모두 있는 결과를 사용해 매수 횟수와 보유 기간이 요약에 남는지도 확인합니다. 통계 계산 자체는 [단위 테스트](../../../../apps/frontend/tests/unit/experience.test.ts)에서 검증합니다.

공통 구성 원칙은 [화면 구조와 데이터 표시 분리하기](../화면_구조와_데이터_표시_분리하기/content.md)를 참고합니다.
