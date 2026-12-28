# 화면 구조와 데이터 표시 분리하기

여러 항목을 함께 보여 주는 화면에서 상위 컴포넌트만 읽어도 항목의 순서와 역할을 알 수 있게 작성합니다. 응답과 무관하게 사용할 수 있는 제목, 탐색 메뉴, 필터는 데이터를 기다리는 동안에도 유지합니다.

## 컴포넌트를 나누는 기준

- 한 가지 사용자 질문에 답하는 값과 표시 규칙을 묶습니다. 예를 들어 주문 목록과 배송 현황은 날짜와 수량을 함께 사용해도 각각 다른 질문에 답합니다.
- 해당 화면에서만 쓰는 부분은 같은 파일의 비공개 함수 컴포넌트로 시작합니다. 단순한 행이나 태그마다 함수를 만들 필요는 없습니다.
- 여러 항목이 같은 계산 결과를 사용하면 공통 상위에서 한 번 계산하고 각 항목에 필요한 값만 전달합니다. 한 항목에서만 쓰는 서식과 조건은 그 항목 안에 둡니다.

## Do Not 예시

응답 상태마다 화면 전체를 교체하면 필터가 사라지고 사용자가 선택한 값도 잃을 수 있습니다.

```tsx
if (error) return <ErrorNotice error={error} />
if (!data) return <Loading />

return (
  <section>
    <h2>주문</h2>
    <OrderFilter />
    <OrderList orders={data.orders} />
  </section>
)
```

## Do 예시

```tsx
return (
  <section>
    <h2>주문</h2>
    <OrderFilter />
    <OrderResults data={data} error={error} />
  </section>
)

function OrderResults({ data, error }: OrderResultsProps) {
  if (error) return <ErrorNotice error={error} />
  if (!data) return <Loading />
  return <OrderList orders={data.orders} />
}
```

아직 받지 못한 값과 실제로 비어 있는 목록을 구분합니다. 위 예시에서 주문이 없다는 안내는 응답을 받은 뒤 목록이 비었을 때만 표시합니다.

Promise를 기다리거나 모듈을 지연 로딩하는 경우에는 `@suspensive/react`의 Suspense와 ErrorBoundary로 해당 영역만 감쌉니다. 요청 훅이 반환하는 오류는 위 예시처럼 상태를 읽어 처리합니다. 한 영역이 실패해도 다른 영역의 값과 선택이 유지되는지 확인합니다.

실제 사례는 [차트 본문의 경계](../../../../apps/frontend/src/backtest/performance/ChartTabs/ChartTabs.tsx)와 [거래 요약의 항목 구성](../../../../apps/frontend/src/backtest/trades/TradeSummary/index.tsx)에서 확인할 수 있습니다.
