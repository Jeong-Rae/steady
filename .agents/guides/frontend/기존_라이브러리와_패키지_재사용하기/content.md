# 기존 라이브러리와 패키지 재사용하기

훅과 컴포넌트를 만들거나 패키지를 추가하기 전에 `apps/frontend/package.json`과 설치된 버전의 공개 API를 확인합니다.

| 필요한 동작 | 사용할 도구 |
| --- | --- |
| React 훅과 컴포넌트 | `react-simplikit`에서 같은 기능을 제공하면 재사용 |
| 배열과 객체의 공통 처리 | `es-toolkit` |
| 로딩 안내 지연과 Suspense, 오류 경계 | `@suspensive/react` |
| 모달 등 오버레이 열기와 닫기 | `overlay-kit` |

## Do Not 예시

```tsx
const [expanded, setExpanded] = useState(false)
const toggle = () => setExpanded(value => !value)
```

## Do 예시

```tsx
const [expanded, { toggle, setFalse: collapse }] = useBooleanState()
```

`backtest/results/Results.tsx`는 `Delay`로 안내만 늦춥니다. `backtest/guide/Guide.tsx`는 `overlay.open`으로 대화상자를 열고 Radix Dialog로 키보드 조작을 지원합니다. 닫은 뒤 원래 위치에서 작업을 계속할 수 있는지 확인합니다.

새 의존성이 필요하면 `apps/frontend`에서 프로젝트가 지정한 pnpm을 사용합니다. 실행에 필요한 패키지는 `pnpm add`, 개발과 테스트 전용 도구는 `pnpm add -D`로 추가합니다. `package.json`과 `pnpm-lock.yaml`의 변경을 함께 검토하고 루트에서 `./mise run frontend:setup`으로 잠금 파일을 그대로 사용해 설치할 수 있는지 확인합니다.
