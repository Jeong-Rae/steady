# 요청과 응답 시점을 테스트마다 제어하기

응답을 기다리는 동안 사용자가 할 수 있는 행동을 검증할 때는 Actor가 응답을 보류하고 직접 전달합니다.

## Do Not 예시

```ts
await run.click()
await page.waitForTimeout(500)
await cash.fill('1000')
await expect(summary).toBeVisible()
```

응답이 먼저 도착하거나 직전 결과가 남아 있어도 통과할 수 있습니다.

## Do 예시

```ts
await investor.hasResult()
await investor.canEditWhileRunning({
  submitted: 100_000_000,
  draft: 1_000,
  finalEquity: 100_375_000,
  profit: '+375,000원',
})
```

`tests/backtest/configure.ts`에서 Actor가 실행 전과 응답 후의 상태를 구분합니다. 아래는 행동의 핵심 부분입니다.

```ts
const respond = api.holdNext()
await cash.fill(String(submitted))
await run.click()
await expect(page.getByRole('button', { name: '계산 중…' })).toBeDisabled()
await cash.fill(String(draft))
respond({ json: { ...result, finalEquity } })

await expect(summary).toContainText(profit)
await expect(cash).toHaveValue(String(draft))
expect(api.requests).toEqual([defaults, { ...defaults, initialCash: submitted }])
```

`tests/backtest/api.ts`처럼 페이지마다 요청 배열과 대기 중인 응답을 분리합니다. 성공하면 실행 시점의 금액으로 계산한 손익과 새 입력값을 함께 확인합니다. 실패 후 재시도는 같은 조건으로 다시 요청하고 오류가 사라져 결과를 볼 수 있는지 확인합니다.

루트에서 `./mise run frontend:test`로 검증합니다. [Playwright의 테스트 격리와 요소 탐색 기준](https://playwright.dev/docs/best-practices)을 참고합니다.
