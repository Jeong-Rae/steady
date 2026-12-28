# 요청과 응답 시점을 테스트마다 제어하기

응답을 기다리는 동안 사용자가 할 수 있는 행동을 검증할 때는 Actor가 응답을 보류하고 직접 전달합니다.

## 테스트 구성

| 역할 | 맡길 일 |
| --- | --- |
| 시나리오 | 제출할 값과 응답 대기 중에 편집할 값, 응답 후 기대 결과 지정 |
| Actor의 행동 | 요청을 보내기 전 응답을 보류하고, 대기 상태에서 조작한 뒤 응답을 전달하고 화면 검증 |
| API 대역 | 테스트마다 요청 본문을 기록하고, 보류한 응답을 전달할 함수 제공 |

대기 중 편집과 실패 후 재시도처럼 검증하는 행동이 늘면 행동 단위로 파일을 나눌 수 있습니다. 같은 테스트에서 조합하는 행동은 해당 테스트의 API 대역을 함께 사용합니다.

## Do Not 예시

```ts
// 일정 시간만 기다리면 응답이 먼저 도착해 대기 중 편집을 검증하지 못할 수 있습니다.
await run.click()
await page.waitForTimeout(500)
await cash.fill('1000')
await expect(summary).toBeVisible()
```

`waitForTimeout`으로 대기 상태를 가정하거나 요약이 보이는지만 확인하지 않습니다. 응답이 먼저 도착하거나 직전 결과가 남아 있어도 통과할 수 있습니다. 요청 기록이나 보류할 응답을 여러 테스트가 공유하는 모듈 상태에 두지 않습니다.

## Do 예시

```ts
// 제출 금액과 편집 금액을 다르게 지정해야 어느 값으로 손익을 계산했는지 구별할 수 있습니다.
await investor.hasResult()
await investor.canEditWhileRunning({
  submitted: 100_000_000,
  draft: 1_000,
  finalEquity: 100_375_000,
  profit: '+375,000원',
})
```

Actor는 실행하기 전에 응답을 보류합니다. 화면이 계산 중임을 확인하면 입력을 수정하고 응답을 전달합니다.

```ts
// 응답을 보류해 편집을 마치기 전에 요청이 끝나는 경우를 방지합니다.
const respond = api.holdNext()
await cash.fill(String(submitted))
await run.click()
await expect(page.getByRole('button', { name: '계산 중…' })).toBeDisabled()
await cash.fill(String(draft))
respond({ json: { ...result, finalEquity } })

await expect(summary).toContainText(finalEquity.toLocaleString('ko-KR') + '원')
await expect(summary).toContainText(profit)
await expect(cash).toHaveValue(String(draft))
await expect.poll(() => api.requests).toEqual([defaults, { ...defaults, initialCash: submitted }])
```

최초 조회와 재실행에 보낸 요청을 확인할 때는 [비동기 API 요청 기록 기다리기](../비동기_API_요청_기록_기다리기/content.md)를 참고합니다. 재실행에 제출한 금액으로 계산한 손익이 표시되고, 대기 중에 편집한 금액이 입력란에 남아 있어야 합니다. 실패 후 재시도는 같은 조건을 다시 보내고 오류가 사라진 뒤 새 결과를 볼 수 있는지 검증합니다.

[Playwright의 테스트 격리와 요소 탐색 기준](https://playwright.dev/docs/best-practices)을 참고합니다.
