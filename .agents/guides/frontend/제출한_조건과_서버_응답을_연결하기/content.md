# 제출한 조건과 서버 응답을 연결하기

조회나 재시도 동작을 바꿀 때 편집 중인 값과 제출한 값이 달라질 수 있는지 확인합니다. 응답과 요청 진행 상태, 오류는 TanStack Query에서 관리합니다.

## Do Not 예시

```tsx
// 응답을 별도로 복사하면 재조회 중 두 저장소의 결과와 오류가 어긋날 수 있습니다.
useEffect(() => {
  store.setState({ data, isFetching, error })
}, [store, data, isFetching, error])
```

응답과 요청 상태를 폼의 Zustand 저장소에 복사하지 않습니다. 예를 들어 재조회가 실패하면 이전 결과와 새 오류를 두 곳에서 함께 맞춰야 합니다.

## Do 예시

조회 기능의 훅에서 제출한 조건으로 조회 키를 만듭니다. 결과 화면에는 조회 결과와 그 결과에 대응하는 제출 조건을 함께 전달합니다. 같은 조건으로 다시 실행해도 요청을 보내야 하는 경우에는 키가 같을 때 직접 재조회합니다. 아래 예시는 응답을 한 번에 받는 경우입니다.

```ts
// 제출한 조건으로 조회 키를 만들면 초안을 편집해도 기존 결과와 조건의 연결이 유지됩니다.
const [request, setRequest] = useState(defaults)
const { data, isFetching, error, refetch } = useQuery({
  queryKey: backtestKey(request),
  queryFn: ({ signal }) => fetchBacktest(request, signal),
})
const requestKey = hashKey(backtestKey(request))

function run(value: Conditions) {
  if (hashKey(backtestKey(value)) === requestKey) void refetch()
  else setRequest(value)
}
```

응답을 여러 구간으로 받는다면 조회 기능 안에서 구간을 합칩니다. 위의 단일 응답 예시와 같이 요청 취소 신호는 전송 함수까지 전달합니다. 백테스트의 첫 구간(`start === 0`)은 직전 결과를 대체합니다. 후속 구간은 거래일 순서대로 자산 추이와 체결 내역에 이어 붙입니다.

실행 중 투자금을 수정해도 손익은 제출한 금액으로 계산해야 합니다. 첫 응답 전과 일부 결과가 도착한 뒤를 구분합니다. 결과가 있으면 갱신 중에도 차트와 거래 내역을 볼 수 있는지 확인합니다.
