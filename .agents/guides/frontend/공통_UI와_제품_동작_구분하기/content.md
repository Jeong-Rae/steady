# S3D와 Steady의 컴포넌트 레이어 구분하기

컴포넌트를 만들거나 분리할 때 제품 규칙이 필요한지 먼저 확인합니다. 제품과 무관한 UI는 S3D가 맡고, 기능별 데이터와 동작은 Steady가 맡습니다.

## 레이어 선택 기준

| 소속 | 레이어 | 책임 | 예시 |
| --- | --- | --- | --- |
| S3D | Primitive · 기본 UI | 하나의 표시나 조작에 필요한 스타일, 초점, 키보드 동작을 제공합니다. | `Input`, `Button`, `Text` |
| S3D | Composition · 조합 UI | 여러 요소의 배치와 상호작용, 접근성 관계를 구성합니다. | `Field`, `TextField`, `Select`, `DatePicker` |
| Steady | Service · 서비스 컴포넌트 | 기능별 데이터와 상태를 연결하고 입력 제한, 검증, 제출과 결과 표시를 결정합니다. | `InitialCashField`, `StrategyFields`, `Settings` |

자식 컴포넌트 수로 레이어를 정하지 않습니다. `Input`이 단위 표시에 `Text`를 써도 사용자가 조작하는 대상은 입력란 하나입니다. `Settings`는 여러 필드를 조합하고 백테스트 실행 조건을 결정하므로 Service입니다.

## 의존 방향과 파일 위치

- **Primitive**는 다른 Primitive를 사용할 수 있습니다. Composition이나 Service에 의존하지 않습니다.
- **Composition**은 Primitive와 다른 Composition을 사용합니다. 값과 이벤트는 속성으로 주고받습니다.
- **Service**는 기능별 디렉터리에서 필요한 S3D 컴포넌트를 직접 사용합니다. 화면에서 여러 Service를 연결할 때는 각 기능의 공개 진입점을 사용합니다.

S3D의 두 레이어는 `src/s3d/<이름>/`에 둡니다. `*.meta.ts`의 `component.layer`는 레이어를, `component.type`은 입력·표시·상호작용 중 용도를 나타냅니다. 색상과 글자 크기 같은 공통 스타일 기준은 Foundation에서 관리합니다.

같은 서비스를 여러 화면에서 사용해도 제품 규칙이 필요하면 Steady에 둡니다. S3D는 Steady의 저장소, API, 도메인 타입을 가져오지 않습니다.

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
