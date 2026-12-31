# Steady 웹 클라이언트

저장소 루트에서 Mise Wrapper로 전체 서비스를 실행합니다. Vite가 표시하는 로컬 주소에서 백테스트 화면을 엽니다.

```sh
./mise trust
./mise install
./mise run setup
./mise run start
```

Vite는 /api 요청을 로컬 8080 포트로 전달합니다. 프런트엔드만 실행하려면 `./mise run frontend:dev`를 사용합니다.

## 평가 자산 차트

기본 모양인 영역은 마감 평가액을 연결하고 선 아래를 채웁니다. 레인지바는 첫 거래일에는 초기 투자금, 이후에는 직전 거래일의 마감 평가액부터 당일 마감 평가액까지 표시합니다. 캔들은 시가 체결 후 보유 수량으로 시작·최고·최저·마감 평가액을 계산합니다. 시가에 전량 매도하면 네 값이 같아도 전일 마감 이후의 가격 변동으로 손익이 발생할 수 있습니다. 베이스라인은 초기 투자금 위와 아래를 시장별 등락 색상으로 구분합니다.

포인터나 좌우 방향키로 거래일을 선택하면 네 가지 모양 모두 같은 기준의 일일 손익을 표시합니다. Home과 End로 첫날과 마지막 날을 선택합니다.

## 프런트엔드 테스트

저장소 루트에서 `./mise run frontend:test`를 실행하면 의존성과 Chromium을 설치하고 lint, Vitest, Playwright Test를 차례로 실행합니다.

테스트를 따로 실행할 때는 `apps/frontend`에서 다음 명령을 사용합니다.

| 검증 대상 | 파일 | 실행 환경 | 명령 |
| --- | --- | --- | --- |
| 순수 계산과 상태 변경 | `tests/unit/**/*.test.ts` | Vitest와 Node.js | `pnpm test:unit` |
| S3D 스타일과 키보드 동작 | `tests/s3d/**/*.test.tsx` | Vitest Browser Mode와 Chromium | `pnpm test:s3d` |
| 제품 화면의 사용자 시나리오 | `tests/**/*.spec.ts` | Playwright Test와 Chromium | `pnpm test:scenario` |

S3D 테스트는 [선언적 UI 상태 머신](src/s3d/README.md)에 따라 실제 컴포넌트의 이벤트 전후 상태를 검증합니다. Playwright는 테스트를 실행할 때마다 `127.0.0.1`의 빈 포트에 미리보기 서버를 띄웁니다. 백테스트 시나리오는 API 대역으로 응답과 요청 기록을 관리합니다.

## 푸시 전 검사

처음 복제한 저장소에서는 루트에서 한 번 실행해 Git 훅을 연결합니다. 기존에 별도 훅 경로를 사용한다면 해당 경로의 `pre-push`에서 `.githooks/pre-push`를 호출합니다.

```sh
git config --local core.hooksPath .githooks
```

푸시할 때마다 Oxlint가 현재 작업 공간의 `apps/frontend/src`와 `vite.config.ts`를 검사합니다. 커밋하지 않은 파일도 검사하며 경고나 오류가 있으면 푸시를 중단합니다. 같은 검사를 직접 실행하려면 저장소 루트에서 `./mise run frontend:lint`를 실행합니다.

## 화면 구성

앱 진입점인 `src/app/main.tsx`에서 React Query를 설정하고 `@/backtest`의 `BacktestPage`를 렌더링합니다. Vite는 `tsconfig.json`의 경로 설정을 읽습니다. `@/`는 `src/`, `~/`는 `src/s3d/`를 가리킵니다.

- 컴포넌트와 전용 스타일, 훅, 메타데이터는 한 디렉터리에 두고 `index.ts`에서 컴포넌트를 내보냅니다. 여러 컴포넌트가 함께 쓰는 파일은 공통 상위 디렉터리에 둡니다.
- 공통 UI는 `~/Button`, `~/Select`, `~/Field`, `~/TextField`, `~/SegmentedControl`에서 직접 가져옵니다. 스타일과 사용 기준은 각 컴포넌트 옆의 `*.module.css`와 `*.meta.ts`에 둡니다.
- 백테스트는 기능별로 나눕니다(VSA). `configure`는 설정 폼마다 Zustand 저장소를 만들고 React Context로 입력 필드에 전달합니다. `useBacktest`는 제출한 조건으로만 결과를 조회합니다. `results`에서 조회 상태에 따라 재시도 또는 성과와 거래 내역을 표시합니다.
- 기능 내부에서는 상대 경로를 사용합니다. 여러 파일로 나눈 기능은 `index.ts`에서 외부에 필요한 컴포넌트만 공개합니다. 예를 들어 `configure`는 `Settings`만 공개하고 실행 조건과 표시 문구는 `configure/RunBacktestButton`에서 관리합니다.

기본 조건은 삼성전자 2025년 일봉, 초기 투자금 1,000만 원, 5일선과 20일선 교차입니다. 날짜 입력 범위와 이용 가이드는 [엔진에 포함된 CSV](../backend/engine/data/005930.csv)를 기준으로 작성했습니다. CSV 기간이 바뀌면 설정과 이용 가이드의 날짜도 갱신해야 합니다.

## S3D Storybook

저장소 루트에서 실행

```bash
./mise run frontend:setup
cd apps/frontend
pnpm storybook
```

[Storybook](http://localhost:6006) > [Components] > 컴포넌트 선택 > [Docs]

[공통 컴포넌트와 API 설계 기준](../../.agents/guides/frontend/공통_UI와_제품_동작_구분하기/content.md)에 따라 `src/s3d`에 컴포넌트와 다음 파일을 함께 둡니다.

- `*.meta.ts`에 `satisfies ComponentMeta<typeof 이름>`을 지정하고 속성별 설명을 적습니다. Docgen이 읽지 못하는 속성에만 `type`, `required`, `defaultValue`를 보충합니다. 자식 속성은 `Item.value`처럼 적습니다.
- `*.stories.tsx`의 기본 내보내기에 `component`와 `...documentation(meta)`를 지정하고 사용 예시를 내보냅니다.

| 빌드 대상 | 실행 위치 | 명령어 |
| --- | --- | --- |
| Storybook과 앱 | 저장소 루트 | `./mise run frontend:build` |
| Storybook만 (`build/storybook`) | `apps/frontend` | `pnpm build-storybook` |
