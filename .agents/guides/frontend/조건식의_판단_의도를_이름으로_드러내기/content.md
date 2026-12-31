# 조건식의 판단 의도를 이름으로 드러내기

여러 비교나 검색 결과를 조합해 제출 가능 여부나 표시 상태를 결정할 때 판단의 의미를 이름으로 드러냅니다.

서로 다른 판단을 `is`, `has`, `can`, `should` 등으로 시작하는 이름으로 구분합니다. 단순한 값의 부재나 상태 비교처럼 의도가 분명한 조건은 그대로 둡니다.

## Do Not 예시

```tsx
// 수량과 잔액 비교를 해석해야 버튼이 비활성화되는 이유를 알 수 있음
return <Button disabled={!(quantity > 0 && balance >= total)}>매수</Button>
```

## Do 예시

```tsx
const isQuantityValid = quantity > 0
const hasBuyingPower = balance >= total

// 매수 가능 조건을 한곳에서 조합해 JSX에는 판단 결과만 전달
const canBuy = isQuantityValid && hasBuyingPower
return <Button disabled={!canBuy}>매수</Button>
```

버튼과 제출 함수에서 같은 판단을 사용하면 [검증 규칙을 한곳에서 관리합니다](/.agents/guides/frontend/입력_검증과_제출_규칙을_함께_관리하기/content.md). [Java의 조건식 이름 기준](/.agents/guides/java/조건식의_판단_의도를_이름으로_드러내기/content.md)도 참고합니다.
