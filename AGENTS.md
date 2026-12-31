# Steady 작업 지침

## 준수해야 하는 스킬

- 모든 글과 대화 응답을 작성하거나 다듬기 전에 [`$writing-guide`](.agents/skills/writing-guide/SKILL.md)를 읽고 따릅니다.
- 백엔드 테스트를 작성하거나 수정할 때 [`$test-for-be`](.agents/skills/test-for-be/SKILL.md)를 참고합니다.
- 요구사항을 충족하는 데 필요한 최소 범위로 구현하고 [`$minimalism`](.agents/skills/minimalism/SKILL.md)을 따릅니다.
- 커밋과 PR을 포함한 작업 절차에는 [`$workflow`](.agents/skills/workflow/SKILL.md)를 따릅니다.
- FE 코드를 작성하거나 수정할 때는 [`$vercel-react-best-practices`](.agents/skills/vercel-react-best-practices/SKILL.md)와 [`$vercel-composition-patterns`](.agents/skills/vercel-composition-patterns/SKILL.md)를 반드시 확인하고 적용합니다. 문서나 설정만 변경하는 작업에는 적용하지 않습니다.

## 문서와 답변은 간결하게 씁니다

[수정 전후 예시](AGENTS.examples.md)

- 독자가 판단하거나 실행하는 데 필요한 내용만 남깁니다. 코드나 예시만으로 알 수 있는 내용은 다시 설명하지 않습니다.
- 명령어는 실행 순서대로 한 코드 블록에 적고, 화면 이동은 `[메뉴] > [항목]`처럼 경로로 표시합니다.
- 같은 내용은 한 곳에만 쓰고 다른 문서에서는 링크로 참조합니다.

## PR 작성과 검증 기록

- PR 작성 전에 [PR 작성 스킬](.agents/skills/guidelines-for-pr/SKILL.md)을 확인합니다. 본문에 변경 파일 수나 테스트 수를 적지 않습니다. 검증한 동작과 결과를 적습니다.
- PR이나 답변에 첨부할 자료를 GitHub에 올릴 때는 [Gist 게시 스킬](.agents/skills/publish-gist/SKILL.md)을 따릅니다.
- 스크린샷으로 검증했다면 PR의 `검증 완료`에 화면과 상태, 검증 조건 및 결과를 적고 대표 이미지를 첨부합니다.

## Guidebook 지침과 제안서

- 프런트엔드 컴포넌트를 작성하거나 수정하기 전에 반드시 [S3D 디자인 시스템과 Steady 컴포넌트 레이어](docs/design/s3d.md)를 읽고 용어, 책임, 코드 위치와 의존 방향을 따릅니다.
- 프런트엔드 작업을 시작할 때 [프런트엔드 작업 가이드](.agents/guides/frontend/README.md)에서 해당 작업의 지침을 읽습니다.
- 사용자가 코드 개선 방식을 직접 지시하거나, 작업 또는 조사 중에 재사용할 만한 프런트엔드 코드 규칙이나 Steady에서 반드시 지켜야 할 규칙을 만들거나 발견하면 Markdown 제안서를 작성합니다.
- 모든 제안서는 루트 프로젝트의 `.agents/guides/suggestion/`에만 저장합니다. 루트 프로젝트는 `git worktree list --porcelain`의 첫 번째 `worktree` 경로입니다. 개별 worktree에는 제안서를 저장하지 않습니다.
- 제안서에는 적용 상황, 핵심 규칙, 근거가 된 사용자 지시나 코드 사례를 기록합니다. 여러 화면에 적용할 코드 작성 방법과 특정 도메인의 데이터나 동작에 의존하는 개선안을 구분합니다.
- 제안서를 작성하기 전에 `git rev-parse --git-path info/exclude`가 가리키는 파일에 `/.agents/guides/suggestion/`이 없다면 추가합니다. 제안서는 로컬에 보관합니다.
- Guidebook을 작성하거나 수정할 때는 [가이드 작성 지침](.agents/guides/authoring/예시_주석으로_판단_근거_설명하기/content.md)을 읽습니다. 제목 바로 아래에 가이드의 목적과 적용 상황을 간결하게 설명합니다. Do Not과 Do 예시에는 판단 근거를 개조식 주석으로 답니다. 작성법과 흐름이 잘 드러나면 실행할 수 없는 의사 코드나 여러 파일의 선언을 모은 예시도 허용합니다.
- Guidebook 검색 조건은 [검색 누락을 줄이는 기준](.agents/guides/authoring/예시_주석으로_판단_근거_설명하기/content.md#검색-누락을-줄이는-조건-작성하기)에 따라 넓게 잡고, 적용 여부는 에이전트가 코드 맥락을 보고 판단합니다. 공통 작성 방법과 도메인별 개선안을 각각 필요한 코드에서 찾을 수 있도록 지침과 검색 조건을 나눕니다. `guideline.yaml`의 `scope.repositories`를 `["Jeong-Rae/steady"]`로 설정합니다.

## 프런트엔드 라이브러리

- React 훅이나 컴포넌트를 직접 만들기 전에 `react-simplikit`에서 같은 기능을 제공하는지 확인하고, 있으면 사용합니다.
- 배열과 객체를 다루는 공통 유틸리티는 `es-toolkit`을 사용합니다.
- 로딩 안내를 늦게 표시하거나 Suspense와 오류 경계를 구성할 때는 `@suspensive/react`를 사용합니다.
- 모달 등 오버레이의 열기와 닫기는 `overlay-kit`으로 관리합니다.
- 새 패키지가 필요하면 `apps/frontend`에서 앱 실행에 쓰는 패키지는 `pnpm add`로, 개발에만 쓰는 패키지는 `pnpm add -D`로 추가합니다. `package.json`과 `pnpm-lock.yaml`을 함께 검토하고 저장소 루트에서 `./mise run frontend:setup`으로 설치를 확인합니다.

## 프런트엔드 빌드와 테스트 실행

- S3D 컴포넌트는 `apps/frontend/src/s3d/index.json`에서 찾고 해당 컴포넌트의 `*.meta.ts`에서 용도와 접근성 기준을 확인합니다.
- S3D 메타데이터를 변경하면 저장소 루트에서 `./mise run frontend:build`를 실행합니다. 타입 검사 결과와 자동 생성된 컴포넌트 목록을 확인합니다.
- 프런트엔드 테스트는 저장소 루트에서 `./mise run frontend:test`로 실행합니다.

## 프런트엔드 구현과 상태 관리

- 접근성 속성, 옵션과 이벤트 처리의 조합으로 역할이 정해지는 JSX는 [사용자 동작별로 컴포넌트를 분리합니다](.agents/guides/frontend/사용자_동작별로_컴포넌트_분리하기/content.md). 기본적으로 같은 파일에서 부모 함수 밖에 선언하고, 반복되거나 독립적인 도메인·서비스 규칙을 맡으면 별도 파일에 둡니다.
- 설치된 React 19 버전에서 지원하는 안정 API를 우선 사용합니다. Context는 `<Context value={...}>`로 제공하고 `use(Context)`로 읽습니다. 폼 제출에는 `action`을 우선 검토합니다.
- [토스 Frontend Fundamentals](https://frontend-fundamentals.com/code-quality/code/)의 가독성, 예측 가능성, 응집도, 결합도 기준으로 코드를 검토합니다. 함께 바뀌는 입력·검증·제출 규칙은 같은 기능에 두고 복잡한 조건에는 의미를 드러내는 이름을 붙입니다.
- 여러 컴포넌트가 함께 편집하는 상태는 Zustand로 관리합니다. 기능별로 저장소를 만들고 React Context로 필요한 범위에 제공합니다. 각 컴포넌트는 사용하는 값만 구독합니다.
- 한 컴포넌트에서만 쓰는 UI 상태는 해당 컴포넌트에 둡니다. 서버 응답과 요청 상태는 TanStack Query로 관리하고 Zustand에 복제하지 않습니다.

## 프런트엔드 테스트

- 화면 테스트는 사용자가 상호작용한 뒤에도 화면을 사용할 수 있는지, API 요청과 응답에 따라 입력값과 실행 결과가 올바르게 유지되거나 바뀌는지 검증합니다.
- UI 배치를 확인할 때는 [레이아웃 평가 테스트 지침](.agents/guides/frontend/레이아웃_평가_테스트로_배치_검증하기/content.md)에 따라 자동 검증을 마친 뒤 화면을 직접 확인합니다.
- [백테스트 투자자](apps/frontend/tests/backtest/investor.ts)처럼 사용자 역할을 Actor로 표현합니다. 시나리오 하나에 핵심 행동 하나를 두고 결과를 결정하는 입력과 기대 상태를 본문에 드러냅니다.
- `has...`로 사전 조건을 준비합니다. `can...`과 `cannot...`은 행동과 결과 검증을 함께 수행합니다. 요소 탐색, 반복 조작과 `expect`는 Actor의 행동 안에 둡니다. API 응답과 요청 기록은 테스트마다 분리합니다.
- 버튼 색상, 탭 선택 표시, 초점 스타일 등 컴포넌트 자체의 계약은 [S3D 상태 전이 테스트 지침](.agents/guides/frontend/S3D_상태_전이로_테스트_작성하기/content.md)에 따라 제품 화면과 독립적으로 검증합니다. 순수 계산은 함수를 직접 호출합니다.
