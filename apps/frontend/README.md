# Steady 웹 클라이언트

저장소 루트에서 `docker compose up --build -d`를 실행한 뒤 [백테스트 화면](http://localhost:3000)을 엽니다. 웹 컨테이너가 `/api/backtests` 요청을 Service App으로 전달합니다. 서버가 시작 중이면 잠시 후 **다시 시도**를 누릅니다.

로컬 개발에는 Node.js 24와 pnpm 12, Java 25를 사용합니다. 저장소 루트에서 프런트엔드 의존성을 설치한 뒤 `make app:dev`로 화면과 두 백엔드 서버를 함께 실행합니다.

```sh
pnpm --dir apps/frontend install --frozen-lockfile
make app:dev
```

`make app:dev`와 `make app:serve`는 로그 앞에 청록색 `[FE]`, 초록색 `[APP]`, 자홍색 `[ENGINE]`을 표시합니다. 한 프로세스가 종료되면 나머지도 함께 종료합니다. 프런트엔드 의존성을 설치하면 `make backend-run`에도 같은 방식이 적용됩니다.

Vite는 `/api` 요청을 로컬 8080 포트로 전달합니다. `make app:serve`는 프런트엔드를 빌드한 뒤 화면과 두 서버의 빌드 결과를 함께 실행합니다.

프런트엔드만 개발하려면 `make fe:dev`를 실행합니다. `make fe:build`는 s3d 컴포넌트 목록을 갱신하고 타입을 검사한 뒤 정적 파일을 생성합니다. `make fe:serve`로 빌드 결과를 미리 볼 수 있습니다.

## 평가 자산 차트

기본 모드인 Range Bar는 첫 거래일에는 초기 투자금, 이후에는 직전 거래일의 마감 평가액부터 당일 마감 평가액까지 표시합니다. Simple은 마감 평가액을 선으로 연결합니다. OHLC는 시가 체결 후 보유 수량으로 시작·최고·최저·마감 평가액을 계산합니다. 시가에 전량 매도하면 OHLC 네 값이 같아도 전일 마감 이후의 가격 변동으로 손익이 발생할 수 있습니다.

포인터나 좌우 방향키로 거래일을 선택하면 세 모드 모두 같은 기준의 일일 손익을 표시합니다. Home과 End로 첫날과 마지막 날을 선택합니다.

저장소 루트에서 다음 명령으로 조건 편집과 실행, 차트 데이터와 모드 전환을 검증합니다. Chromium은 처음 한 번만 설치합니다.

```sh
pnpm --dir apps/frontend exec playwright install chromium
pnpm --dir apps/frontend test
```

## 푸시 전 검사

처음 복제한 저장소에서는 루트에서 한 번 실행해 Git 훅을 연결합니다. 기존에 별도 훅 경로를 사용한다면 해당 경로의 `pre-push`에서 `.githooks/pre-push`를 호출합니다.

```sh
git config --local core.hooksPath .githooks
```

푸시할 때마다 Oxlint가 현재 작업 공간의 `apps/frontend/src`와 `vite.config.ts`를 검사합니다. 커밋하지 않은 파일도 검사하며 경고나 오류가 있으면 푸시를 중단합니다. 같은 검사를 직접 실행하려면 저장소 루트에서 `pnpm --dir apps/frontend run lint`를 실행합니다.

## 화면 구성

앱 진입점인 `src/app/main.tsx`에서 React Query를 설정하고 `@/backtest`의 `BacktestPage`를 렌더링합니다. Vite는 `tsconfig.json`의 경로 설정을 읽습니다. `@/`는 `src/`, `~/`는 `src/s3d/`를 가리킵니다.

- 공통 UI는 `~/Button`, `~/Select`, `~/UnitInput`, `~/Tabs`에서 직접 가져옵니다. 스타일과 사용 기준은 각 컴포넌트 옆의 `*.module.css`와 `*.meta.ts`에 둡니다.
- 백테스트는 기능별로 나눕니다(VSA). `configure`는 설정 폼마다 Zustand 저장소를 만들고 React Context로 입력 필드에 전달합니다. `useBacktest`는 제출한 조건으로만 결과를 조회합니다. `results`에서 조회 상태에 따라 재시도 또는 성과와 거래 내역을 표시합니다.
- 기능 내부에서는 상대 경로를 사용합니다. 여러 파일로 나눈 기능은 `index.ts`에서 외부에 필요한 컴포넌트만 공개합니다. 예를 들어 `configure`는 `Settings`만 공개하고 실행 조건과 표시 문구는 같은 폴더의 `RunBacktestButton`에서 관리합니다.

기본 조건은 삼성전자 2025년 일봉, 초기 투자금 1,000만 원, 5일선과 20일선 교차입니다. 날짜 입력 범위와 이용 가이드는 [엔진에 포함된 CSV](../backend/engine/data/005930.csv)를 기준으로 작성했습니다. CSV 기간이 바뀌면 설정과 이용 가이드의 날짜도 갱신해야 합니다.
