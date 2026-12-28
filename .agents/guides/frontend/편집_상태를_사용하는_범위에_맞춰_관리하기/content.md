# 편집 상태를 사용하는 범위에 맞춰 관리하기

값을 바꾸는 컴포넌트와 값이 초기화되는 시점을 먼저 확인합니다. 한 컴포넌트에서만 쓰는 입력 중 표시나 메뉴의 열림 여부는 해당 컴포넌트에 둡니다. 다른 값으로 계산할 수 있는 표시값은 렌더링할 때 구합니다.

## Do Not 예시

```tsx
// 모듈에 둔 저장소는 다른 폼에서도 같은 초안을 공유하므로 편집 내용이 섞입니다.
const store = createDraft()

function useInitialCash() {
  const draft = useStore(store)
  return draft.initialCash
}
```

모듈에서 만든 저장소는 같은 화면에 폼을 두 개 띄워도 공유됩니다. 투자금 필드가 저장소 전체를 구독하면 종료일만 바꿔도 갱신됩니다.

## Do 예시

여러 필드가 함께 편집하는 조건은 기능별 Zustand 저장소에 둡니다. 폼 인스턴스마다 저장소를 한 번 만들고 React 19 Context로 전달합니다. 폼의 입력 규칙과 저장소는 해당 기능 안에 둡니다.

```tsx
// 폼마다 저장소를 한 번 만들어 다른 폼의 편집 내용과 분리합니다.
const [store] = useState(createDraft)
return <DraftContext value={store}>{children}</DraftContext>
```

폼에서 공유하는 `useDraftStore`는 `use(DraftContext)`로 저장소를 읽고 제공 범위를 벗어나면 오류를 알립니다. 각 필드에서는 필요한 값만 구독합니다.

```tsx
// 투자금만 구독하면 기간을 바꿀 때 이 필드가 다시 렌더링되지 않습니다.
const store = useDraftStore()
const cash = useStore(store, draft => draft.initialCash)
```

실행 버튼은 `useStore(store, invalidDraft)`로 유효성 판단만 구독합니다. 초기화할 때는 편집값만 되돌립니다. 다른 폼이나 직전 실행 결과가 바뀌거나 새 요청이 발생하지 않는지 확인합니다.
