# 화면 테스트를 사용자 행동으로 작성하기

테스트 이름에 사용자의 조건과 행동, 기대 결과를 씁니다. 본문만 읽어도 어떤 값으로 무엇을 확인하는지 알 수 있어야 합니다.

## Do Not 예시

```ts
test('날짜 검증', async ({ investor }) => {
  await investor.fillDates()
  await investor.checkError()
})
```

조작을 객체 안에 감춰도 어떤 날짜가 왜 잘못됐는지, 실행까지 막혔는지 알 수 없습니다.

## Do 예시

```ts
test('시작일이 종료일보다 늦으면 오류를 알리고 실행을 막는다', async ({ investor }) => {
  await investor.hasResult()

  await investor.cannotRunForDates('2025-02-01', '2025-01-01', '더 이른 날짜')
})
```

Steady에서는 사용자 역할을 맡는 객체를 Actor라고 부릅니다. `tests/backtest/investor.ts`처럼 Playwright의 `test.extend`로 테스트마다 새 투자자를 제공합니다.

| 위치 | 맡길 일 |
| --- | --- |
| 시나리오 본문 | `has...`로 사전 조건 준비 후 `can...` 또는 `cannot...`으로 핵심 행동 하나 검증 |
| Actor의 행동 | 역할과 접근 가능한 이름으로 요소 탐색, 반복 조작, 화면과 요청을 `expect`로 검증 |
| `tests/backtest/api.ts` | 해당 테스트의 응답 준비와 요청 본문 기록 |

`cannotRunForDates`는 날짜를 입력하고 오류 안내와 실행 불가 상태, 추가 요청이 없음을 함께 확인합니다. 세 검증은 같은 행동의 결과입니다. 날짜를 고쳐 다시 실행하는 동작은 별도 시나리오로 둡니다.

```ts
async function cannotRunForDates(from: string, to: string, message: string) {
  await setDates(from, to)
  await expect(error).toContainText(message)
  await expect(run).toBeDisabled()
  expect(api.requests).toEqual([defaults])
}
```

위 예시는 첫 조회만 끝난 상황을 전제로 합니다. 이미 여러 번 실행한 시나리오라면 행동 직전의 요청 기록과 비교합니다.

행동이 늘면 `configure.ts`와 `reviewTrades.ts`처럼 기능별로 나눠 같은 Actor에 조합합니다. 탭의 초점 표시는 `tests/s3d`에서 확인합니다. 차트 계산은 `tests/chartData.spec.ts`처럼 함수를 직접 호출합니다.

참고 자료는 [카카오의 컴포넌트 테스트](https://tech.kakao.com/posts/374)와 [Serenity/JS의 Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/), [Google의 행동 단위 테스트](https://testing.googleblog.com/2014/04/testing-on-toilet-test-behaviors-not.html), [구름의 테스트 범위와 피드백](https://tech.goorm.io/commit_14th_sketch/)입니다.
