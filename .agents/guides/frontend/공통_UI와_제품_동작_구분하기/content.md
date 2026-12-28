# 공통 UI와 제품 동작 구분하기

화면에서 필요한 동작을 제공하는 S3D 컴포넌트를 찾아 용도와 접근성 기준을 확인합니다.

| 역할 | 배치 기준 |
| --- | --- |
| 제품 기능 | 거래 필터와 표시할 데이터, 화면 안에서의 배치 |
| S3D 컴포넌트 | 선택 상태와 키보드 이동, 공통 외관과 사용 기준 |
| 공통 테마 | 의미별 색상 토큰 |

## Do Not 예시

```tsx
// 색상만 바뀌면 화면 읽기 프로그램은 어떤 거래 구분이 선택됐는지 알 수 없습니다.
<button className={side === 'BUY' ? 'selected' : ''}>매수</button>
```

거래 화면이 버튼의 색으로만 선택 상태를 표시하면 보조 기술에 선택 상태가 전달되지 않습니다. 방향키로 탭을 이동하는 동작도 화면에서 따로 구현해야 합니다.

## Do 예시

```tsx
// 탭과 본문에 같은 값을 연결하면 공통 UI가 선택 상태와 키보드 이동을 함께 관리합니다.
<Tabs.Root defaultValue="ALL">
  <Tabs.List aria-label="거래 구분">
    {filters.map(({ value, label }) => (
      <Tabs.Trigger key={value} value={value}>{label}</Tabs.Trigger>
    ))}
  </Tabs.List>
  {filters.map(filter => (
    <Tabs.Content key={filter.value} value={filter.value}>
      <TradeTable fills={fills} filter={filter} />
    </Tabs.Content>
  ))}
</Tabs.Root>
```

거래 화면은 필터와 거래 데이터를 조합합니다. 선택 표시와 키보드 이동은 S3D의 `Tabs`에 맡깁니다. 제품 배치 스타일은 기능에 두고 탭의 공통 외관은 컴포넌트와 함께 관리합니다.

공통 옵션을 추가하면 컴포넌트의 메타데이터에 선택 기준을 기록합니다. 색상은 의미별 테마 토큰을 컴포넌트 토큰에 연결합니다. 방향키 이동과 초점 표시는 공통 UI 테스트에서, 매수 탭을 선택했을 때 매수 거래만 보이는지는 제품 화면 테스트에서 검증합니다.
