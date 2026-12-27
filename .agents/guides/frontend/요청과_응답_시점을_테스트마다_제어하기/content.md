# 요청과 응답 시점을 테스트마다 제어하기

요청 성공과 실패, 응답 대기 중 조작에 따라 화면이 달라질 때 적용합니다. `apps/frontend/tests/backtest/api.ts`처럼 테스트마다 요청 배열과 다음 응답을 만들고 해당 페이지의 `route`에서 요청 본문을 기록합니다.

## Do Not 예시

```ts
await page.waitForTimeout(500)
await expect(page.locator('.summary')).toBeVisible()
```

시간이 지나기 전에 응답이 도착하면 대기 중 편집을 검증할 수 없습니다.

## Do 예시

```ts
await investor.canEditWhileRunning({
  submitted: 100_000_000,
  draft: 1_000,
  finalEquity: 100_375_000,
  profit: '+375,000원',
})
```

`tests/backtest/configure.ts`의 행동처럼 `holdNext()`로 다음 응답을 보류합니다. 실행 중 표시를 확인한 뒤 입력값을 바꾸고 응답을 전달합니다. 새 입력값이 유지되는지와 손익이 실행 당시 금액을 기준으로 표시되는지를 함께 검증합니다.

| 바꾼 동작 | 확인할 결과 |
| --- | --- |
| 유효하지 않은 입력 | 오류 안내와 요청 수 유지 |
| 설정 초기화 | 초기 입력값 복원과 직전 결과 유지, 추가 요청 없음 |
| 첫 요청 실패 후 재시도 | 오류 안내와 같은 조건의 재요청, 결과 복구 |

루트에서 `./mise run frontend:test`로 린트와 Playwright 테스트를 실행합니다.
