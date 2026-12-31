# 화면 테스트를 사용자 행동으로 작성하기

테스트 이름에 사용자의 조건과 행동, 기대 결과를 씁니다. 본문만 읽어도 어떤 값으로 무엇을 확인하는지 알 수 있어야 합니다.

## 테스트 구성

사용자 역할을 맡는 객체를 Actor라고 부릅니다. 아래 트리의 항목은 테스트 코드가 맡는 역할을 나타냅니다.

```text
화면 테스트
└── <기능>
    ├── <사용자 행동별 시나리오>
    ├── <사용자 역할의 Actor와 픽스처>
    ├── <행동별 구현을 담는 파일 또는 디렉터리>
    └── <API 대역과 요청 기록>
```

Playwright의 `test.extend`로 테스트마다 새 Actor를 제공합니다. 행동이 적으면 Actor 안에 구현하고, 함께 바뀌는 행동이 늘면 기능별로 파일을 나눠 같은 Actor에 조합합니다. API 대역과 요청 기록도 테스트마다 새로 만듭니다.

## Do Not 예시

```ts
// 입력값이 숨겨져 어떤 날짜가 거부되는지 확인하기 어려움
test('날짜 검증', async ({ investor }) => {
  await investor.fillDates()
  await investor.checkError()
})
```

결과를 결정하는 날짜를 `fillDates` 안에 숨기지 않습니다. `checkError`로 오류 문구만 검사하면 실행 버튼이나 API 요청이 차단됐는지 확인할 수 없습니다. 잘못된 날짜를 거부하는 행동과 날짜를 수정해 다시 실행하는 행동을 한 시나리오에 넣지 않습니다.

## Do 예시

```ts
// 시작일과 종료일을 함께 명시해 거부 사유 확인
test('시작일이 종료일보다 늦으면 오류를 알리고 실행을 막는다', async ({ investor }) => {
  await investor.hasResult()

  await investor.cannotRunForDates('2025-02-01', '2025-01-01', '더 이른 날짜')
})
```

`has...`로 사전 조건을 준비하고 `can...` 또는 `cannot...`으로 핵심 행동 하나를 검증합니다. 요소 탐색과 반복 조작, `expect`는 Actor의 행동 안에 둡니다. 요소는 역할이나 접근 가능한 이름으로 찾습니다.

`cannotRunForDates`는 날짜를 입력하고 오류 안내와 실행 불가 상태, 추가 요청이 없음을 함께 확인합니다.

```ts
// 실행 차단까지 검증해 잘못된 입력의 전송 감지
async function cannotRunForDates(from: string, to: string, message: string) {
  const requestsBefore = api.requests.length
  await setDates(from, to)
  await expect(error).toContainText(message)
  await expect(run).toBeDisabled()
  expect(api.requests).toHaveLength(requestsBefore)
}
```

탭의 초점 표시처럼 제품과 무관한 동작은 [S3D 상태 전이 테스트](/.agents/guides/frontend/S3D_상태_전이로_테스트_작성하기/content.md)에서 검증합니다. 차트 데이터처럼 입력값으로 결과를 구하는 계산은 함수를 직접 호출해 검증합니다.

참고 자료는 [카카오의 컴포넌트 테스트](https://tech.kakao.com/posts/374)와 [Serenity/JS의 Screenplay Pattern](https://serenity-js.org/handbook/design/screenplay-pattern/), [Google의 행동 단위 테스트](https://testing.googleblog.com/2014/04/testing-on-toilet-test-behaviors-not.html), [구름의 테스트 범위와 피드백](https://tech.goorm.io/commit_14th_sketch/)입니다.
