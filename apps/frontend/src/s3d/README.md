# S3D의 선언적 UI 상태 머신

S3D는 컴포넌트에서 관찰할 수 있는 상태와 이벤트에 따른 변화를 `*.meta.ts`의 `behavior`에 선언합니다. [Storybook 문서 생성기](/apps/frontend/src/s3d/documentation.ts)와 [브라우저 테스트 실행기](/apps/frontend/tests/s3d/transitions.ts)가 같은 선언을 읽습니다. 실제 화면의 상태는 계속 React와 Radix, 브라우저가 관리합니다.

## Select에서 초점과 선택 구분하기

[Select의 상태 정의](/apps/frontend/src/s3d/Select/Select.meta.ts)에서 방향키로 초점을 옮겨도 선택값은 유지됩니다. Enter와 Escape는 모두 목록을 닫지만 상위 컴포넌트에 전달하는 값이 다릅니다.

| 시작 상태 | 이벤트 | 다음 상태 | 확인할 결과 |
| --- | --- | --- | --- |
| 목록 닫힘 | Enter | 목록 열림 | 현재 선택한 항목에 초점 |
| 목록 열림 | ArrowDown | 다른 항목에 초점 | `onChange` 호출 없음 |
| 다른 항목에 초점 | Enter | 목록 닫힘 | 새 값 전달, 선택 상자에 초점 복원 |
| 다른 항목에 초점 | Escape | 목록 닫힘 | 기존 값 유지, 선택 상자에 초점 복원 |

[Select 테스트](/apps/frontend/tests/s3d/Select.test.tsx)는 각 행을 독립적으로 실행합니다. Enter와 Escape를 검증할 때는 각각 새 목록을 열고 다른 항목으로 초점을 옮깁니다. 앞선 테스트가 남긴 상태에 의존하지 않습니다.

## 선언과 검증 연결하기

[ComponentMeta](/apps/frontend/src/s3d/meta.types.ts)의 `behavior`에 초기 상태와 상태별 설명, 전이 목록을 작성합니다. `as const`를 유지해야 TypeScript가 상태와 이벤트 이름을 구분할 수 있습니다.

| 선언 | 테스트 픽스처에서 맡는 일 |
| --- | --- |
| `initial` | 최초 렌더링을 준비하고 초기 상태를 검증합니다. |
| `states` | 이름별로 화면에서 관찰할 수 있는 상태를 설명합니다. 픽스처의 `states`가 각 상태를 검증합니다. |
| `condition` | `conditions`가 비활성 속성이나 브라우저의 동작 줄이기 등 외부 조건을 적용합니다. |
| `from` | `prepare`가 시작 상태를 만들고 `states`가 확인합니다. |
| `event` | `events`가 키 입력, 클릭, 상위 컴포넌트의 속성 변경 등을 실행합니다. |
| `to` | `states`가 이벤트 이후의 상태를 확인합니다. |
| `effect` | `effects`가 콜백 인자와 호출 횟수, 초점 복원 등 해당 전이에서 확인할 결과를 검증합니다. |

`condition`과 `effect`는 필요할 때만 지정합니다. [Button의 비활성 상태](/apps/frontend/src/s3d/Button/Button.meta.ts)처럼 이벤트 이후에도 상태가 같으면 `from`과 `to`를 같게 두고 클릭이 전달되지 않았는지 확인합니다.

## 전이 추가하기

1. [컴포넌트 목록](/apps/frontend/src/s3d/index.json)에서 대상의 `*.meta.ts`를 찾습니다. 새 상태가 필요하면 `states`에 의미를 적고 `transitions`에 이벤트 하나를 추가합니다.
2. [S3D 테스트 작성 지침](/.agents/guides/frontend/S3D_상태_전이로_테스트_작성하기/content.md)에 따라 픽스처에 빠진 동작만 구현합니다. 기존 키를 조합하면 실행기가 새 테스트를 생성합니다.
3. [프런트엔드 빌드와 테스트](/AGENTS.md#프런트엔드-빌드와-테스트-실행)를 실행합니다. 타입 검사로 선언과 픽스처의 키를 대조하고 Chromium에서 실제 동작을 확인합니다. [Storybook의 Docs](/apps/frontend/README.md#s3d-storybook)에서 상태 설명과 전이 목록을 확인합니다.

상태와 이벤트의 관계는 [Stately의 전이 설명](https://stately.ai/docs/xstate/v5/transitions)을, 선택 상자의 키보드 동작은 [W3C의 Combobox 패턴](https://www.w3.org/WAI/ARIA/apg/patterns/combobox/)을 참고합니다.
