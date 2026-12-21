# Steady 웹 클라이언트

저장소 루트에서 `docker compose up --build -d`를 실행한 뒤 [백테스트 화면](http://localhost:3000)을 엽니다. 웹 컨테이너가 `/api/backtests` 요청을 Service App으로 전달합니다. 서버가 시작 중이면 잠시 후 **다시 시도**를 누릅니다.

로컬 개발에는 Node.js 24와 pnpm 12, Java 25를 사용합니다. 저장소 루트에서 프런트엔드 의존성을 설치한 뒤 `make app:dev`로 화면과 두 백엔드 서버를 함께 실행합니다.

```sh
pnpm --dir apps/frontend install --frozen-lockfile
make app:dev
```

Vite는 `/api` 요청을 로컬 8080 포트로 전달합니다. `make app:serve`는 프런트엔드를 빌드한 뒤 화면과 두 서버의 빌드 결과를 함께 실행합니다.

프런트엔드만 개발하려면 `make fe:dev`를 실행합니다. `make fe:build`는 s3d 컴포넌트 목록을 갱신하고 타입을 검사한 뒤 정적 파일을 생성합니다. `make fe:serve`로 빌드 결과를 미리 볼 수 있습니다.

## 화면 구성

- `src/app`에서 React Query와 화면 배치를 구성합니다.
- `src/backtest`에서 서버 계약을 공유합니다. 조건 입력, 성과 분석, 거래 내역은 기능별로 컴포넌트와 스타일을 함께 관리합니다.
- `src/s3d`에 Radix 기반 공통 컴포넌트와 EPV 색상 토큰, 컴포넌트별 사용 기준을 둡니다.

기본 조건은 삼성전자 2025년 일봉, 초기 투자금 1,000만 원, 5일선과 20일선 교차입니다. 날짜 입력 범위와 이용 가이드는 [엔진에 포함된 CSV](../backend/engine/data/005930.csv)를 기준으로 작성했습니다. CSV 기간이 바뀌면 설정과 이용 가이드의 날짜도 갱신해야 합니다.
