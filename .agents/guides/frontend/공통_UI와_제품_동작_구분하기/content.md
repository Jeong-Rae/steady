# 공통 UI와 제품 동작 구분하기

화면이나 스타일을 바꾸기 전에 `apps/frontend/src/s3d/index.json`에서 후보를 찾고 해당 컴포넌트의 `*.meta.ts`에서 용도와 접근성 기준을 확인합니다.

## Do Not 예시

```tsx
<button className={side === 'BUY' ? 'selected' : ''}>매수</button>
```

탭을 직접 만들면 선택 상태와 초점 이동을 화면마다 구현해야 합니다.

## Do 예시

```tsx
<Tabs.List aria-label="거래 구분">
  {filters.map(({ value, label }) => (
    <Tabs.Trigger key={value} value={value}>{label}</Tabs.Trigger>
  ))}
</Tabs.List>
```

`src/backtest/trades/Trades.tsx`처럼 제품 기능에서 필터와 표시할 데이터를 정합니다. `~/Tabs`에서 선택 표시와 키보드 이동을 처리합니다. 제품 배치는 기능의 CSS에 두고 공통 외관은 S3D의 `*.module.css`에서 관리합니다.

공통 옵션을 추가하면 메타데이터에 선택 기준을 기록합니다. 색상은 `theme.css`의 의미별 토큰과 컴포넌트 토큰을 연결합니다. 루트에서 `./mise run frontend:build`로 메타데이터와 타입을 검사하고 자동 생성된 목록을 확인합니다. 키보드 조작과 초점은 `tests/s3d`에서 검증합니다.
