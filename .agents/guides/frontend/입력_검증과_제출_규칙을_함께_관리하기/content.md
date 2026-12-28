# 입력 검증과 제출 규칙을 함께 관리하기

폼이나 조건부 표시를 바꿀 때 설치된 React 19의 안정 API를 우선 사용합니다. 폼 제출에는 `<form action={submit}>`을 먼저 검토합니다.

## 작성 지침

[Frontend Fundamentals](https://frontend-fundamentals.com/code-quality/code/)의 네 기준으로 변경한 코드를 읽어 봅니다.

- 가독성. 복잡한 판단에 `invalidPeriods`처럼 업무 의미를 담은 이름 사용
- [예측 가능성](https://frontend-fundamentals.com/code-quality/code/examples/hidden-logic.html). 검증은 판단 결과를 반환하고 제출 함수에서 요청 실행
- 응집도. 입력 제약과 오류 안내, 전송할 값의 변환을 같은 기능에서 관리
- 결합도. 폼은 제출한 조건을 실행 함수에 전달하고 실행 기능에서 조회 방법 결정

## Do Not 예시

```tsx
// 버튼에서만 검사하면 다른 경로로 제출할 때 유효하지 않은 값이 전송될 수 있습니다.
<button disabled={draft.shortPeriod >= draft.longPeriod}>실행</button>
```

이 비교를 버튼에 직접 넣으면 이동평균을 사용하지 않는 매수 후 보유 전략도 실행이 막힐 수 있습니다. 버튼의 비활성화만으로는 제출 함수에 잘못된 조건이 들어오는 것을 막을 수 없습니다.

## Do 예시

```tsx
// 버튼과 제출 함수가 같은 조건을 확인하므로 마지막 입력까지 검증한 뒤 전송합니다.
const invalid = useStore(store, invalidDraft)

function submit() {
  const draft = store.getState()
  if (pending || invalidDraft(draft)) return
  run(requestConditions(draft))
}

return (
  <form action={submit}>
    <ConditionsFields />
    <button type="submit" disabled={pending || invalid}>실행</button>
  </form>
)
```

입력 검증과 요청 변환은 폼 기능에 둡니다. 실행 버튼과 제출 함수가 여러 파일에 있다면 같은 `invalidDraft`를 공유합니다. 매수 후 보유로 바꾸면 숨긴 이동평균 값이 잘못되어도 실행할 수 있어야 합니다. 요청 본문에서 두 기간이 빠지는지도 확인합니다.
