# 기존 라이브러리와 패키지 재사용하기

훅이나 컴포넌트를 만들기 전에 S3D와 설치된 `react-simplikit`에서 같은 동작을 찾습니다. Steady에서는 토스의 다음 라이브러리를 사용합니다.

| 필요한 동작 | 사용할 도구 | 사용할 API |
| --- | --- | --- |
| 반복되는 React 상태 조작 | [react-simplikit](https://github.com/toss/react-simplikit) | `useBooleanState` |
| 배열과 객체의 공통 처리 | [es-toolkit](https://toss.tech/article/es-toolkit) | `omit` |
| 모달 열기와 닫기 | [overlay-kit](https://github.com/toss/overlay-kit) | `overlay.open` |

## Do Not 예시

```tsx
// 같은 열기와 닫기 동작을 화면마다 구현하면 중복된 함수를 관리해야 합니다.
const [expanded, setExpanded] = useState(false)
const toggle = () => setExpanded(value => !value)
const collapse = () => setExpanded(false)
```

## Do 예시

```tsx
// 설치된 훅이 전환과 닫기를 제공하므로 각 화면에 같은 조작 함수를 작성할 필요가 없습니다.
import { useBooleanState } from 'react-simplikit'

const [expanded, { toggle, setFalse: collapse }] = useBooleanState()
```

전략별 전송 규칙은 기능에 남겨 둡니다. 속성을 제외하는 처리만 공통 함수에 맡깁니다.

```ts
// 전략별로 보낼 필드는 이 함수가 결정하고 속성 제외는 기존 유틸리티에 맡깁니다.
function requestConditions(draft: Conditions) {
  return draft.strategy === 'SMA_CROSSOVER' ? draft : omit(draft, ['shortPeriod', 'longPeriod'])
}
```

모달을 여는 기능에서는 `overlay.open`에 대화상자를 전달합니다. 닫은 뒤 모달을 열었던 요소로 초점이 돌아오는지 확인합니다. 로딩 안내 지연과 Suspense, 오류 경계에는 `@suspensive/react`를 사용합니다.

공통화 범위를 정할 때 [토스의 선언적인 코드 작성 사례](https://toss.tech/article/frontend-declarative-code)를 참고합니다.
