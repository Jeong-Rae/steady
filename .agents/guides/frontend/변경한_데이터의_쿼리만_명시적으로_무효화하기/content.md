# 변경한 데이터의 쿼리만 명시적으로 무효화하기

서버에 저장한 뒤 어떤 조회 결과가 달라지는지 확인합니다. TanStack Query는 저장 요청과 조회 키의 관계를 자동으로 추론하지 않습니다. 저장 성공 시점에 영향을 받는 키를 명시합니다.

## Do Not 예시

```ts
// 저장 실패 시에도 관련 없는 조회까지 무효화해 불필요한 요청이 발생합니다.
useMutation({
  mutationFn: saveStrategy,
  onSettled: () => queryClient.invalidateQueries(),
})
```

저장에 실패해도 무관한 활성 쿼리까지 다시 요청할 수 있습니다.

## Do 예시

전략 이름을 저장하면 해당 상세와 필터별 목록이 바뀐다고 가정합니다. 조회와 저장에서 같은 키 정의를 사용합니다. 두 책임을 여러 파일로 나눴다면 키 정의를 해당 데이터 기능 안에서 공유합니다.

```ts
// 저장에 성공한 전략의 상세 정보와 그 전략이 포함된 목록만 갱신합니다.
const detailKey = (id: string) => ['strategy', id] as const
const listKey = ['strategies'] as const

useMutation({
  mutationFn: saveStrategy,
  onSuccess: async ({ id }) => {
    await Promise.all([
      queryClient.invalidateQueries({ queryKey: detailKey(id), exact: true }),
      queryClient.invalidateQueries({ queryKey: listKey }),
    ])
  },
})
```

`exact: true`는 해당 키 하나를 선택합니다. 목록은 접두어로 선택해 `['strategies', filter]`도 포함합니다. 기본적으로 일치하는 쿼리는 오래된 상태가 되고 활성 쿼리는 다시 조회합니다. 비활성 쿼리는 즉시 요청하지 않습니다.

저장 중 표시를 재조회가 끝날 때까지 유지해야 하면 위처럼 기다립니다. Actor로 저장 후 새 이름이 보이는지, 다른 전략까지 다시 요청하지 않는지 확인합니다. 저장 실패 시에는 입력을 유지하고 불필요한 재조회가 없는지 확인합니다.

입력 편집만으로 쿼리를 무효화하지 않습니다. 서버에 저장하지 않는 계산의 재실행은 [제출한 조건과 서버 응답을 연결하기](../제출한_조건과_서버_응답을_연결하기/content.md)를 참고합니다.

참고 자료는 [TanStack Query의 키 매칭](https://tanstack.com/query/latest/docs/framework/react/guides/query-invalidation)과 [저장 성공 후 무효화](https://tanstack.com/query/latest/docs/framework/react/guides/invalidations-from-mutations), [TkDodo의 무효화 범위와 대기 방식 비교](https://tkdodo.eu/automatic-query-invalidation-after-mutations)입니다.
