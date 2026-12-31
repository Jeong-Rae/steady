# Steady 프런트엔드 작업 가이드

작업을 시작할 때 [프로젝트 지침](/AGENTS.md)과 변경할 동작에 해당하는 문서를 읽습니다.

## 공통 코드 작성 방법

| 작업 | 참고할 문서 | 기준이 된 변경 |
| --- | --- | --- |
| 긴 TSX 정리와 데이터 조회 분리 | [화면 구성과 조회 훅, 데이터 로딩, 표시 컴포넌트 분리하기](/.agents/guides/frontend/화면_구조와_데이터_표시_분리하기/content.md) | std-46, std-49 |
| 접근성 속성, 옵션과 이벤트 처리를 묶는 기준 | [사용자 동작별로 컴포넌트 분리하기](/.agents/guides/frontend/사용자_동작별로_컴포넌트_분리하기/content.md) | std-95 |
| 파일 이동과 공개 범위 결정 | [기능과 컴포넌트별로 파일 묶기](/.agents/guides/frontend/기능과_컴포넌트별로_파일_묶기/content.md) | std-9, std-26, std-29 |
| 훅과 패키지 선택 | [기존 라이브러리와 패키지 재사용하기](/.agents/guides/frontend/기존_라이브러리와_패키지_재사용하기/content.md) | std-13, std-22 |
| 공통 컴포넌트와 API 설계, 화면 조합 | [S3D와 Steady의 컴포넌트 레이어 구분하기](/.agents/guides/frontend/공통_UI와_제품_동작_구분하기/content.md) | std-8, std-9, std-27, std-87 |
| 컴포넌트와 이벤트 처리 함수 이름 결정 | [이름에 업무 의미 담기](/.agents/guides/frontend/이름에_업무_의미_담기/content.md) | std-53 |
| 같은 역할을 맡은 구현 구분 | [구현체 이름에 역할과 방식 드러내기](/.agents/guides/frontend/구현체_이름에_역할과_방식_드러내기/content.md) | std-53 |
| JSX와 검증 함수의 복합 조건 정리 | [조건식의 판단 의도를 이름으로 드러내기](/.agents/guides/frontend/조건식의_판단_의도를_이름으로_드러내기/content.md) | std-53 |
| 중첩 조건과 상태별 렌더링 정리 | [조건문 중첩을 제한하고 다중 분기 정리하기](/.agents/guides/frontend/조건문_중첩을_제한하고_다중_분기_정리하기/content.md) | std-53 |
| 폼 작성과 조건식 검토 | [입력 검증과 제출 규칙을 함께 관리하기](/.agents/guides/frontend/입력_검증과_제출_규칙을_함께_관리하기/content.md) | std-15, std-27 |
| 로컬 상태와 Zustand 구독 범위 결정 | [편집 상태를 사용하는 범위에 맞춰 관리하기](/.agents/guides/frontend/편집_상태를_사용하는_범위에_맞춰_관리하기/content.md) | std-15 |
| Context 변경 후 렌더링 검증 | [Context 소비자의 렌더링 범위 검증하기](/.agents/guides/frontend/Context_소비자의_렌더링_범위_검증하기/content.md) | std-15, std-29 |
| 조회와 재실행, 순차 응답 처리 | [제출한 조건과 서버 응답을 연결하기](/.agents/guides/frontend/제출한_조건과_서버_응답을_연결하기/content.md) | std-15, std-24 |
| 저장 후 무효화 범위 결정 | [변경한 데이터의 쿼리만 명시적으로 무효화하기](/.agents/guides/frontend/변경한_데이터의_쿼리만_명시적으로_무효화하기/content.md) | std-29 |
| S3D 상태 정의와 브라우저 테스트 | [S3D 상태 전이로 테스트 작성하기](/.agents/guides/frontend/S3D_상태_전이로_테스트_작성하기/content.md) | std-55 |
| 화면과 공통 UI, 계산 테스트 선택 | [화면 테스트를 사용자 행동으로 작성하기](/.agents/guides/frontend/화면_테스트를_사용자_행동으로_작성하기/content.md) | std-23, std-27 |
| UI와 레이아웃의 정렬, 순서, 겹침 검증 | [레이아웃 평가 테스트로 배치 검증하기](/.agents/guides/frontend/레이아웃_평가_테스트로_배치_검증하기/content.md) | std-93 |
| 대기 중 편집과 오류 복구 검증 | [요청과 응답 시점을 테스트마다 제어하기](/.agents/guides/frontend/요청과_응답_시점을_테스트마다_제어하기/content.md) | std-23, std-24 |
| 비동기 요청의 본문과 순서 검증 | [비동기 API 요청 기록 기다리기](/.agents/guides/frontend/비동기_API_요청_기록_기다리기/content.md) | std-51 |

## 도메인별 최적화

| 작업 | 참고할 문서 | 기준이 된 변경 |
| --- | --- | --- |
| 백테스트 결과 표시와 거래 필터 변경 | [백테스트 거래 내역과 전체 기간 요약 구분하기](/.agents/guides/frontend/백테스트_거래_내역과_전체_기간_요약_구분하기/content.md) | std-46, std-49 |
