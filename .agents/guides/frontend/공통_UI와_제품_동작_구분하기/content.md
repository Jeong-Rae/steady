# 공통 UI와 제품 동작 구분하기

S3D 공통 컴포넌트와 공개 API를 설계할 때 [TDS Mobile](https://tossmini-docs.toss.im/tds-mobile/components/segmented-control/)과 [Vapor UI](https://vapor-ui.goorm.io/docs/components/select)의 속성 이름, 상태 제어 방식, 자식 컴포넌트 구성을 참고합니다.

| 역할 | 책임 | 백테스트 예시 |
| --- | --- | --- |
| 공통 컴포넌트 | 공통 스타일과 키보드 조작, 접근성을 담당합니다. | `Select`는 `options`를 표시하고 선택한 값을 `onChange`로 전달합니다. |
| 상위 컴포넌트 | 공통 컴포넌트에 기능별 데이터와 규칙을 적용합니다. | `StrategyFields`는 투자 전략을 선택지로 전달하고 선택한 전략에 따라 입력란을 바꿉니다. |
| 조합 컴포넌트 | 여러 컴포넌트를 한 화면에 배치하고 동작을 연결합니다. | `Settings`는 전략, 기간, 초기 투자금을 한 폼에 모아 백테스트를 실행합니다. |

공통 옵션을 추가하면 `*.meta.ts`에 사용 기준을 기록합니다.

## Do Not 예시

```tsx
// 공통 선택기에 투자 전략을 고정해 다른 선택 목록에 재사용 불가
function Select({ value, onChange }) {
  return <Options items={strategies} value={value} onChange={onChange} />
}
```

## Do 예시

```tsx
// 상위 컴포넌트가 선택지를 전달해 공통 선택기와 투자 규칙을 분리
function StrategyFields() {
  ...
  return <Select label="투자 전략" options={strategies} value={draft.strategy}
    onChange={strategy => update({ strategy })} />
}
```
