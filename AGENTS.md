# Steady 작업 지침

## 준수해야 하는 스킬

- 모든 글과 대화 응답을 작성하거나 다듬기 전에 [`$writing-guide`](.agents/skills/writing-guide/SKILL.md)를 읽고 따릅니다.
- 백엔드 테스트를 작성하거나 수정할 때 [`$test-for-be`](.agents/skills/test-for-be/SKILL.md)를 참고합니다.
- 요구사항을 충족하는 데 필요한 최소 범위로 구현하고 [`$minimalism`](.agents/skills/minimalism/SKILL.md)을 따릅니다.
- 커밋과 PR을 포함한 작업 절차에는 [`$workflow`](.agents/skills/workflow/SKILL.md)를 따릅니다.

## 프런트엔드 라이브러리

- React 훅이나 컴포넌트를 직접 만들기 전에 `react-simplikit`에서 같은 기능을 제공하는지 확인하고, 있으면 사용합니다.
- 배열과 객체를 다루는 공통 유틸리티는 `es-toolkit`을 사용합니다.
- 로딩 안내를 늦게 표시하거나 Suspense와 오류 경계를 구성할 때는 `@suspensive/react`를 사용합니다.
- 모달 등 오버레이의 열기와 닫기는 `overlay-kit`으로 관리합니다.

## 프런트엔드 구현과 상태 관리

- 설치된 React 19 버전에서 지원하는 안정 API를 우선 사용합니다. Context는 `<Context value={...}>`로 제공하고 `use(Context)`로 읽습니다. 폼 제출에는 `action`을 우선 검토합니다.
- [토스 Frontend Fundamentals](https://frontend-fundamentals.com/code-quality/code/)의 가독성, 예측 가능성, 응집도, 결합도 기준으로 코드를 검토합니다. 함께 바뀌는 입력·검증·제출 규칙은 같은 기능에 두고 복잡한 조건에는 의미를 드러내는 이름을 붙입니다.
- 여러 컴포넌트가 함께 편집하는 상태는 Zustand로 관리합니다. 기능별로 저장소를 만들고 React Context로 필요한 범위에 제공합니다. 각 컴포넌트는 사용하는 값만 구독합니다.
- 한 컴포넌트에서만 쓰는 UI 상태는 해당 컴포넌트에 둡니다. 서버 응답과 요청 상태는 TanStack Query로 관리하고 Zustand에 복제하지 않습니다.

## 프런트엔드 테스트

- 화면 테스트는 사용자 시나리오 단위로 작성합니다. 화면 진입, API 응답 준비, 요청 기록과 반복하는 사용자 행동은 기능별 Flow로 묶습니다. 백테스트는 [openBacktest](apps/frontend/tests/backtestFlow.ts)를 재사용합니다.
- 테스트 본문에는 결과를 바꾸는 조건과 행동, 기대값을 남깁니다. 초점 이동이나 버튼을 누르는 순간을 검증할 때는 키 입력과 마우스 조작을 본문에 드러냅니다.
- Flow는 테스트마다 요청과 화면 상태를 분리합니다. 검증에 필요한 값이나 요소를 반환하고 `expect`는 시나리오에 둡니다. 순수 계산은 함수를 직접 호출해 검증합니다.
