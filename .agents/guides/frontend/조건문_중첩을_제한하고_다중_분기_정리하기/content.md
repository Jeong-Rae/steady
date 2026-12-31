# 조건문 중첩을 제한하고 다중 분기 정리하기

화면에서 여러 조건을 확인하거나 상태별로 다른 동작을 제공할 때 정상 흐름과 각 분기의 결과를 쉽게 찾을 수 있게 합니다.

조건문은 두 단계 이내로 유지합니다. 중첩이 더 깊어지면 먼저 끝낼 수 있는 조건부터 반환하거나 분기별 표시를 같은 파일의 함수 컴포넌트로 나눕니다. React 훅은 조건부 반환보다 먼저 호출합니다.

같은 값에 따라 세 가지 이상의 동작으로 갈리면 `switch`를 사용합니다. 문구나 아이콘만 달라진다면 [오류별 수정 문구](/apps/frontend/src/backtest/failure.ts)처럼 키로 값을 찾는 매핑을 사용합니다.

## Do Not 예시

```tsx
// 로그인과 권한 확인 안에 상태별 동작까지 중첩
if (user) {
  if (user.canEdit) {
    if (status === 'draft') return <Submit />
    else if (status === 'submitted') return <Withdraw />
    else if (status === 'rejected') return <Revise />
  }
}
return null
```

## Do 예시

```tsx
// 편집 불가 조건을 먼저 처리해 상태별 동작을 한 단계에서 비교
if (!user || !user.canEdit) return null

switch (status) {
  case 'draft': return <Submit />
  case 'submitted': return <Withdraw />
  case 'rejected': return <Revise />
  default: return null
}
```

[조건식에 이름 붙이기](/.agents/guides/frontend/조건식의_판단_의도를_이름으로_드러내기/content.md) · [Java의 조건 분기 기준](/.agents/guides/java/조건문_중첩을_제한하고_다중_분기_정리하기/content.md)
