# 제출한 조건과 서버 응답을 연결하기

조회나 재시도 동작을 바꿀 때 편집 중인 값과 제출한 값이 달라질 수 있는지 확인합니다. 응답과 요청 진행 상태, 오류는 TanStack Query에서 관리합니다.

## Do Not 예시

```tsx
useEffect(() => {
  store.setState({ data, isFetching, error })
}, [store, data, isFetching, error])
```

서버 상태를 Zustand에 복사하면 요청이 바뀔 때 두 곳의 값을 맞춰야 합니다.

## Do 예시

`src/backtest/BacktestPage/useBacktest.ts`는 제출한 조건으로 조회 키를 만듭니다. 같은 조건으로 다시 실행할 때도 요청을 보내야 하므로 키가 같으면 직접 재조회합니다.

```ts
function run(value: Conditions) {
  if (hashKey(backtestKey(value)) === requestKey) void refetch()
  else setRequest(value)
}
```

응답을 나눠 받을 때는 요청 취소 신호를 전송 함수까지 전달합니다. 백테스트의 첫 구간(`start === 0`)은 직전 결과를 대체합니다. 후속 구간은 거래일 순서대로 자산 추이와 체결 내역에 이어 붙입니다.

실행 중 투자금을 수정해도 손익은 제출한 금액으로 계산해야 합니다. 첫 응답 전과 일부 결과가 도착한 뒤를 구분합니다. 결과가 있으면 갱신 중에도 차트와 거래 내역을 볼 수 있는지 확인합니다.
