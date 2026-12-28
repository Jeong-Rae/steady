# Context 소비자의 렌더링 범위 검증하기

폼 안에서만 쓰는 Context도 `value`가 `Object.is` 비교에서 달라지면 해당 제공자의 값을 읽는 모든 소비자가 다시 렌더링됩니다. 일부 속성만 읽거나 `memo`를 써도 같습니다. Context를 읽지 않는 자식은 이 전파 대상에서 제외됩니다.

## Do Not 예시

```tsx
// 매번 새 객체를 전달하면 투자금만 바꿔도 기간 필드가 새 Context 값을 받습니다.
<DraftContext value={{ draft, setDraft }}>
  <InitialCashField />
  <PeriodField />
</DraftContext>
```

투자금만 바꿔도 같은 Context를 읽는 날짜 필드까지 갱신됩니다. 객체를 `useMemo`로 감싸도 `draft` 자체가 바뀌면 전파됩니다.

## Do 예시

```tsx
// 저장소 참조가 유지되므로 초안을 편집할 때 모든 소비자에게 새 Context 값이 전달되지 않습니다.
const [store] = useState(createDraft)
return <DraftContext value={store}>{children}</DraftContext>
```

폼을 제공하는 컴포넌트에서 폼마다 저장소 참조를 유지합니다. 날짜 필드는 `use(DraftContext)`로 저장소를 얻고 시작일과 종료일만 구독합니다.

```ts
// 두 날짜가 같으면 이전 선택 결과를 재사용해 다른 필드의 변경을 건너뜁니다.
const dates = useStore(store, useShallow(state => pick(state, ['start', 'end'])))
```

## 변경 후 검증

초기 조회가 끝나면 React DevTools Profiler에서 조작별로 녹화합니다. 각 갱신이 화면에 반영된 시점인 커밋에서 어떤 필드가 갱신됐는지 비교합니다.

| 투자금 변경 | 갱신할 대상 | 유지할 대상 |
| --- | --- | --- |
| 1,000만 원에서 500만 원 | 투자금 | 날짜와 전략, 실행 가능 상태 |
| 500만 원에서 0원 | 투자금과 실행 버튼 | 날짜와 전략 |

예상 밖의 갱신이 있으면 제공값의 참조와 부모 렌더링, 구독한 값의 변화를 구분합니다. 변경 전후에 같은 조작을 반복하고 결과를 기록합니다. 화면 테스트에서는 입력값과 실행 가능 여부를 검증합니다.

참고 자료는 [React의 Context 전파 기준](https://react.dev/reference/react/useContext)과 [Profiler](https://react.dev/reference/react/Profiler), [SK DEVOCEAN의 React 개발 도구 활용 사례](https://devocean.sk.com/blog/techBoardDetail.do?ID=167034)입니다.
