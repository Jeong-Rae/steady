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
