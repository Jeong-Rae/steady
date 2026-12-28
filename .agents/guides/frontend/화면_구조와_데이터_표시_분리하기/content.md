# 화면 구성과 조회 훅, 데이터 로딩, 표시 컴포넌트 분리하기

상위 컴포넌트에서 화면의 순서와 데이터 흐름을 읽을 수 있게 합니다. 조회 조건, 요청 상태 분기, 반복되는 마크업을 따라가야 화면 구성이 보인다면 다음 기준으로 나눕니다.

| 역할 | 맡길 일 |
| --- | --- |
| 화면 컴포넌트 | 제목과 조작부를 유지하고 선택한 조건을 필요한 영역에 전달합니다. |
| 조회 훅 | 조건을 쿼리 키와 요청에 연결하고 TanStack Query의 결과를 반환합니다. |
| 데이터 로딩 컴포넌트 | 훅을 호출하고 대기, 실패, 성공에 따라 해당 영역에 보여 줄 내용을 결정합니다. |
| 표시 컴포넌트 | 받은 값으로 목록과 지표를 그립니다. 쿼리 객체나 상위 화면의 전체 상태를 알 필요가 없습니다. |

## 긴 TSX를 나누는 기준

한 파일에서 목록, 요약, 상세 내역처럼 설명할 수 있는 단위를 찾습니다. 반복문이나 조건식이 길어져 상위 흐름이 가려지면 해당 단위를 같은 파일의 비공개 함수 컴포넌트로 추출합니다. 부모 함수 **바깥**에 선언해야 부모가 다시 렌더링돼도 React가 같은 컴포넌트로 인식합니다.

여러 항목이 공유하는 계산은 공통 상위에서 한 번 수행합니다. 각 항목에 필요한 값만 전달하고 그 항목에서만 쓰는 형식과 조건은 내부에 둡니다. 단순한 태그 하나마다 함수를 만들거나 모든 화면에 네 역할을 기계적으로 추가할 필요는 없습니다.

## Do Not 예시

```tsx
function OrdersPage() {
  const [status, setStatus] = useState('all')
  const { data, error } = useQuery({
    queryKey: ['orders', status],
    queryFn: () => fetchOrders(status),
  })

  // 조건을 바꿔 조회할 때마다 필터까지 사라져 다음 조건을 선택할 수 없습니다.
  if (error) return <ErrorNotice error={error} />
  if (!data) return <Loading />

  // 요청 분기와 합계 계산, 행 표시를 모두 읽어야 화면의 구성을 알 수 있습니다.
  return (
    <section>
      <h2>주문</h2>
      <OrderFilter value={status} onChange={setStatus} />
      {data.length > 0 && <p>합계 {amount(sumBy(data, order => order.total))}원</p>}
      {data.length === 0 ? <p>주문이 없습니다.</p> : (
        <ul>{data.map(order => <li key={order.id}>{order.name} {amount(order.total)}원</li>)}</ul>
      )}
    </section>
  )
}
```

## Do 예시

```tsx
function OrdersPage() {
  const [status, setStatus] = useState('all')
  // 필터는 결과 영역 밖에 있어 응답을 기다리는 동안에도 사용할 수 있습니다.
  return (
    <section>
      <h2>주문</h2>
      <OrderFilter value={status} onChange={setStatus} />
      <OrderResults status={status} />
    </section>
  )
}

// 캐시와 요청에 같은 조건을 사용하므로 다른 상태의 주문이 섞이지 않습니다.
function useOrders(status: string) {
  return useQuery({
    queryKey: ['orders', status],
    queryFn: () => fetchOrders(status),
  })
}

function OrderResults({ status }: { status: string }) {
  const { data, error } = useOrders(status)
  if (error) return <ErrorNotice error={error} />
  if (!data) return <Loading />
  // 응답이 도착한 뒤에만 빈 목록을 판단해 대기 중에 주문이 없다고 안내하지 않습니다.
  if (data.length === 0) return <p>주문이 없습니다.</p>

  return (
    <>
      <OrderTotal orders={data} />
      <OrderList orders={data} />
    </>
  )
}

// 합계 계산과 행 서식을 각각 바꿔도 요청 처리와 화면 배치는 그대로 유지됩니다.
function OrderTotal({ orders }: { orders: Order[] }) {
  return <p>합계 {amount(sumBy(orders, order => order.total))}원</p>
}

function OrderList({ orders }: { orders: Order[] }) {
  return (
    <ul>
      {orders.map(order => (
        <li key={order.id}>{order.name} {amount(order.total)}원</li>
      ))}
    </ul>
  )
}
```

여러 패널이 한 응답을 공유하면 공통 상위에서 조회하고 각 패널에는 필요한 값만 전달합니다. 이미 받은 결과를 표시하면서 갱신하는 경우에는 요청 중이라는 이유만으로 화면을 비우지 않습니다. 렌더링 중 대기하거나 오류를 던지는 영역은 `@suspensive/react`의 Suspense와 ErrorBoundary로 감쌉니다.

Steady에서는 [조회 훅](../../../../apps/frontend/src/backtest/run/useBacktest.ts), [결과 패널 조합](../../../../apps/frontend/src/backtest/BacktestPage/Results.tsx), [차트 본문의 경계](../../../../apps/frontend/src/backtest/performance/ChartTabs/ChartTabs.tsx), [거래 요약의 내부 함수 컴포넌트](../../../../apps/frontend/src/backtest/trades/TradeSummary/index.tsx)를 참고합니다.
