# 기존 라이브러리와 패키지 재사용하기

훅이나 컴포넌트를 만들기 전에 S3D와 설치된 `react-simplikit`에서 같은 동작을 찾습니다. Steady에서는 토스의 다음 라이브러리를 사용합니다.

| 필요한 동작 | 사용할 도구 | 프로젝트 예시 |
| --- | --- | --- |
| 반복되는 React 상태 조작 | [react-simplikit](https://github.com/toss/react-simplikit) | `Settings`의 `useBooleanState` |
| 배열과 객체의 공통 처리 | [es-toolkit](https://toss.tech/article/es-toolkit) | `requestConditions`의 `omit` |
| 모달 열기와 닫기 | [overlay-kit](https://github.com/toss/overlay-kit) | `Guide`의 `overlay.open` |

## Do Not 예시

```tsx
const [expanded, setExpanded] = useState(false)
const toggle = () => setExpanded(value => !value)
const collapse = () => setExpanded(false)
```

## Do 예시

```tsx
import { useBooleanState } from 'react-simplikit'

const [expanded, { toggle, setFalse: collapse }] = useBooleanState()
```

전략별 전송 규칙은 기능에 남겨 둡니다. 속성을 제외하는 처리만 공통 함수에 맡깁니다.

```ts
function requestConditions(draft: Conditions) {
  return draft.strategy === 'SMA_CROSSOVER' ? draft : omit(draft, ['shortPeriod', 'longPeriod'])
}
```

`Guide.tsx`처럼 열기와 닫기는 `overlay-kit`에 맡기고 대화상자를 닫았을 때 초점이 돌아오는지 확인합니다. 로딩 안내 지연과 Suspense, 오류 경계에는 `@suspensive/react`를 사용합니다.

새 패키지가 필요하면 `apps/frontend`에서 실행 의존성은 `pnpm add`로, 개발 도구는 `pnpm add -D`로 추가합니다. `package.json`과 `pnpm-lock.yaml`을 함께 검토하고 루트에서 `./mise run frontend:setup`으로 설치를 확인합니다.

공통화 범위를 정할 때 [토스의 선언적인 코드 작성 사례](https://toss.tech/article/frontend-declarative-code)를 참고합니다.
