# 비동기 API 요청 기록 기다리기

사용자 행동이 보낸 요청의 본문과 순서, 횟수를 API 대역의 기록으로 확인할 때 적용합니다. 화면에 제출한 값이 보이는 시점과 대역이 요청을 기록하는 시점은 다를 수 있습니다.

## Do Not 예시

```ts
await submit.click()
await expect(summary).toContainText(query)
// 화면이 먼저 바뀌면 대역에 아직 초기 요청만 남아 있어 검증이 실패합니다.
expect(api.requests).toEqual([initial, { query }])
```

## Do 예시

```ts
await submit.click()
await expect(summary).toContainText(query)
// 기록을 매번 다시 읽어 제출한 요청이 도착한 뒤 본문과 순서를 확인합니다.
await expect.poll(() => api.requests).toEqual([initial, { query }])
```

테스트마다 대역과 기록을 새로 만듭니다. 시나리오에는 결과를 결정하는 입력과 기대값을 적고, Actor의 행동 안에서 기록을 다시 읽습니다. 순서와 본문이 중요하면 전체 목록을 비교합니다. 횟수만 중요하면 `await expect.poll(() => api.requests.length).toBe(2)`처럼 확인합니다.

추가 요청이 없어야 할 때는 기존 횟수에 도달하기만 기다리면 행동 직후에도 통과할 수 있습니다. 먼저 초기 요청을 확인하고, 행동 결과가 화면에 나타난 뒤 요청 기록이 그대로인지 비교합니다. 이 검증은 관찰한 시점까지의 요청만 확인합니다.

[날짜 범위 변경 시나리오의 Actor](../../../../apps/frontend/tests/backtest/configure.ts)는 제출한 날짜와 [API 대역](../../../../apps/frontend/tests/backtest/api.ts)에 기록된 요청을 각각 확인합니다. 응답 전 조작을 검증할 때는 [요청과 응답 시점을 테스트마다 제어하기](../요청과_응답_시점을_테스트마다_제어하기/content.md)도 참고합니다.
