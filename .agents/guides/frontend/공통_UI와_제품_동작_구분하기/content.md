# S3D와 Steady의 컴포넌트 레이어 구분하기

[S3D 디자인 시스템과 Steady 컴포넌트 레이어](../../../../docs/design/s3d.md)를 적용해 공통 입력 UI와 기능별 검증을 분리할 때 참고합니다.

## Do Not 예시

```tsx
// 투자금 한도 변경 시 모든 금액 입력에 영향
function TextField({ value, onChange }) {
  return <Input value={value} onChange={event => {
    if (Number(event.target.value) <= maxInitialCash) onChange(event)
  }} />
}
```

## Do 예시

```tsx
// Service에서 투자금 한도와 통화 결정
function InitialCashField() {
  // ... 생략
  return <TextField id="initialCash" label="초기 투자금" suffix={unit} value={cash}
    onChange={event => editCash(event.target.value)} />
}

// Composition에서 라벨과 입력란 연결
function TextField({ id, label, ...input }) {
  return <Field label={label} htmlFor={id}><Input id={id} {...input} /></Field>
}
```

S3D의 공개 API를 설계할 때 [TDS Mobile](https://tossmini-docs.toss.im/tds-mobile/components/TextField/text-field/)과 [Vapor UI](https://vapor-ui.goorm.io/docs/components/select)의 속성 이름, 상태 제어 방식과 자식 구성을 참고합니다. 공통 옵션의 사용 기준은 `*.meta.ts`에 기록합니다.
