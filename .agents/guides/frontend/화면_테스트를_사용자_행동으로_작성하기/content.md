# 화면 테스트를 사용자 행동으로 작성하기

제품 화면에서는 사용자가 행동한 뒤 무엇을 볼 수 있고 다음에 무엇을 할 수 있는지 검증합니다. `apps/frontend/tests/backtest/investor.ts`처럼 사용자 역할을 표현하는 객체(Actor)를 Playwright 테스트마다 만듭니다.

## Do Not 예시

```ts
test('설정 초기화', async ({ page }) => {
  await page.getByRole('button', { name: '초기화' }).click()
  await expect(page.locator('.summary')).toBeVisible()
})
```

결과가 보이는지만 확인하면 초기화가 새 실행을 일으켜도 놓칠 수 있습니다.

## Do 예시

```ts
test('설정을 초기화해도 재실행 없이 직전 결과를 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasRunWithCash(5_000_000)

  await investor.canResetWithoutRerunning(5_000_000)
})
```

`has...`로 사전 조건을 준비합니다. 시나리오마다 핵심 행동 하나를 선택하고 `can...`이나 `cannot...`에서 행동과 결과를 함께 검증합니다. 결과를 결정하는 입력과 기대값은 본문에 남깁니다. 요소 탐색과 반복 조작, `expect`는 Actor의 행동 안에 둡니다.

검증 대상이 버튼 색상이나 탭 선택 표시, 초점 스타일이면 `tests/s3d/controls.spec.ts`에서 독립적으로 확인합니다. 순수 계산은 `tests/chartData.spec.ts`처럼 함수를 직접 호출합니다. 두 경우에는 제품 화면의 Actor가 필요하지 않습니다.
