# 레이아웃 평가 테스트로 배치 검증하기

화면이나 조합 컴포넌트에서 여러 요소가 의도한 위치에 놓이는지 확인할 때 사용합니다. 배치를 코드로 먼저 검증하고 통과한 뒤 같은 조건에서 화면을 직접 확인합니다.

## 검증 범위

| 확인할 내용 | 테스트 |
| --- | --- |
| 제목과 버튼의 정렬, 패널 순서, 겹침과 잘림 | 레이아웃 평가 테스트 |
| 버튼을 누른 뒤 바뀌는 입력값과 실행 결과 | [화면 테스트](/.agents/guides/frontend/화면_테스트를_사용자_행동으로_작성하기/content.md) |
| 내부 원시·조합 컴포넌트의 선택과 초점, 키보드 동작 | [S3D 상태 전이 테스트](/.agents/guides/frontend/S3D_상태_전이로_테스트_작성하기/content.md) |

## 검증 순서

1. [공통 뷰포트](/apps/frontend/tests/viewports.ts)에서 배치가 달라지는 구분점 양쪽과 대표 화면을 고릅니다. 세로형 모니터처럼 방향이 중요하면 너비와 높이를 함께 지정합니다.
2. 설정 펼치기처럼 배치에 필요한 상태만 준비합니다. 글꼴이 위치에 영향을 주면 로딩이 끝난 뒤 측정합니다.
3. 요소가 보이는지 확인하고 위치와 크기를 비교합니다. 한 줄 배치라면 세로 중심이 맞고 앞 요소의 오른쪽 끝이 다음 요소의 왼쪽 끝을 넘지 않아야 합니다.
4. 저장소 루트에서 `./mise run frontend:test`를 실행합니다. 통과한 뒤 같은 뷰포트와 상태에서 화면을 직접 확인합니다. 눈으로 발견한 문제가 좌표나 크기로 판별되면 테스트에 반영합니다.

## Do Not 예시

### 버튼이 보이는지만 확인하는 경우

```ts
async function canSeeActions() {
  // 두 버튼이 다른 줄에 있어도 통과
  await expect(reset).toBeVisible()
  await expect(collapse).toBeVisible()

  // 배치와 무관한 버튼 동작까지 검증
  await collapse.click()
  await expect(form).toBeHidden()
}
```

### 한 줄 배치를 확인한 뒤 선택 상태와 실행 결과까지 검증하는 경우

```ts
async function canSeePeriodsInOneRow() {
  await expectOneRow([oneYear, threeYears, fiveYears, max])

  // 버튼이 한 줄에 놓여도 기본 선택이나 활성화 조건이 바뀌면 실패
  await expect(oneYear).toHaveAttribute('aria-pressed', 'true')
  await expect(threeYears).toBeEnabled()
  await expect(max).toBeEnabled()

  // 기간 계산이나 실행 결과의 날짜 형식만 바뀌어도 배치 테스트가 실패
  await threeYears.click()
  await expect(startDate).toHaveValue('2023-01-01')
  await run.click()
  await expect(criteria).toContainText('2023.01.01')
}
```

## Do 예시

### 작업 버튼의 위치를 비교하는 경우

```ts
async function canSeeActionsInOneRow() {
  // 숨겨진 요소를 제외하고 실제 화면 위치를 측정
  await expect(reset).toBeVisible()
  await expect(collapse).toBeVisible()
  const left = (await reset.boundingBox())!
  const right = (await collapse.boundingBox())!

  // 높이가 달라도 중심이 맞는지 확인
  expect(left.y + left.height / 2).toBeCloseTo(right.y + right.height / 2, 0)
  // 순서가 바뀌거나 두 버튼이 겹치면 실패
  expect(left.x + left.width).toBeLessThanOrEqual(right.x)
}
```

### 투자 기간 버튼의 배치만 검증하는 경우

```ts
async function canSeePeriodsInOneRow() {
  // 네 버튼의 가시성과 순서, 겹침, 세로 정렬만 검증
  await expectOneRow([oneYear, threeYears, fiveYears, max])
}
```

[백테스트 레이아웃 시나리오](/apps/frontend/tests/backtest/layout.spec.ts)는 화면 조건과 기대 배치를 명시합니다. [Actor의 배치 검증](/apps/frontend/tests/backtest/layout.ts)은 요소 탐색과 좌표 비교를 담당합니다.
