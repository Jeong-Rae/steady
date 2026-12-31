# S3D와 Steady의 컴포넌트 레이어 구분하기

[S3D 디자인 시스템과 Steady 컴포넌트 레이어](../../../../docs/design/s3d.md)를 적용해 공통 입력 UI와 기능별 검증을 분리할 때 참고합니다.

## Do Not 예시

```tsx
// 환율 검증 규칙이 모든 숫자 입력에 적용됨
function TextField({ value, ...input }) {
  return <Input {...input} value={value} aria-invalid={!(Number(value) > 0)} />
}
```

## Do 예시

```tsx
// Service에서 환율의 유효 범위와 오류 문구 결정
function ExchangeRateField() {
  // ... 생략
  const invalid = !(Number(rate) > 0)
  return <TextField id="exchangeRate" label="1달러" suffix="원" value={rate}
    onChange={event => editRate(event.target.value)} aria-invalid={invalid}
    help={invalid && '0보다 큰 환율을 입력해 주세요.'} />
}

// Composition에서 라벨과 입력란 연결
function TextField({ id, label, help, ...input }) {
  return (
    <Field label={label} htmlFor={id} help={help}>
      <Input id={id} aria-describedby={help ? id + '-help' : undefined} {...input} />
    </Field>
  )
}
```

S3D의 공개 API를 설계할 때 [TDS Mobile](https://tossmini-docs.toss.im/tds-mobile/components/TextField/text-field/)과 [Vapor UI](https://vapor-ui.goorm.io/docs/components/select)의 속성 이름, 상태 제어 방식과 자식 구성을 참고합니다. 공통 옵션의 사용 기준은 `*.meta.ts`에 기록합니다.
