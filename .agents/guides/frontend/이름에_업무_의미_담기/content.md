# 이름에 업무 의미 담기

컴포넌트와 훅, 이벤트 처리 함수의 이름을 읽고 사용자가 무엇을 보거나 실행하는지 알 수 있게 합니다.

화면에서 쓰는 용어를 따릅니다. 특히 같은 버튼으로 서로 다른 업무를 실행할 수 있다면 클릭 방식보다 실행 결과를 이름에 담습니다. 공통 UI의 `onClick`이나 `onChange`는 유지하고, 기능을 연결하는 쪽에서 구체적인 이름을 붙입니다.

## Do Not 예시

```tsx
// 처리 함수 이름만으로는 환불 대상과 동작을 알 수 없음
function handleClick() {
  subscription.refund()
}

<Button onClick={handleClick}>증거금 환불</Button>
```

## Do 예시

```tsx
// 처리 함수와 버튼 문구에서 같은 환불 업무를 표현
function refundUnallocatedDeposit() {
  subscription.refund()
}

<Button onClick={refundUnallocatedDeposit}>증거금 환불</Button>
```

[공통 UI와 제품 동작](/.agents/guides/frontend/공통_UI와_제품_동작_구분하기/content.md) · [Java의 업무 이름 기준](/.agents/guides/java/이름에_업무_의미_담기/content.md)
