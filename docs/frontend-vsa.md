# Steady 프런트엔드의 수직 슬라이스 설계

프런트엔드 코드는 **사용자가 끝낼 수 있는 일**을 기준으로 묶습니다. 백테스트에서는 조건을 제출하고 결과를 받는 과정이 한 단위입니다. 거래 내역에서 매수만 골라 보는 일은 이미 받은 결과만으로 끝납니다. 이 차이가 요청과 상태를 어디에 둘지 결정합니다.

수직 슬라이스 아키텍처(Vertical Slice Architecture, VSA)는 한 요구사항을 바꿀 때 함께 수정하는 코드를 가까이 두고 다른 기능에 미치는 영향을 줄이는 방식입니다. [Jimmy Bogard의 VSA 원문](https://www.jimmybogard.com/vertical-slice-architecture/)에서 변경 단위를 정하는 원칙을 가져왔습니다. 아래 디렉터리와 의존 규칙은 Steady에 맞춘 제안입니다.

## 1. 변경 시나리오로 경계 정하기

새 파일을 만들기 전에 사용자 행동과 기대 결과를 한 문장으로 씁니다. 그 행동이 읽고 바꾸는 값과 실패했을 때 복구할 범위를 확인합니다.

| 변경 시나리오 | 책임을 둘 곳 | 그대로 유지할 동작 |
| --- | --- | --- |
| 매수 후 보유를 선택하면 이동평균 기간을 빼고 실행 | 실행 기능의 입력 검증과 요청 변환 | 차트 계산과 거래 필터 |
| 응답이 중간에 끊기면 제출했던 조건으로 재시도 | 실행 기능의 스트림 처리와 재조회 | 사용자가 편집 중인 조건 |
| 매수 탭을 선택하면 매수 체결만 표시 | 거래 내역의 필터와 표 | 서버 요청과 전체 성과 |
| 차트 모양을 바꿔도 선택한 거래일의 손익 유지 | 성과 영역의 차트와 계산 함수 | 실행 조건과 체결 내역 |

한 번의 실행에 속하는 입력과 검증, 전송, 재시도는 함께 둡니다. 같은 결과를 읽더라도 독립적으로 바뀌는 표현은 하위 모듈로 나눕니다. 버튼이나 탭마다 슬라이스를 만들 필요는 없습니다.

[토스의 파일 배치 기준](https://frontend-fundamentals.com/code-quality/code/examples/code-directory.html)처럼 변경 이력도 확인합니다. [std-24](https://github.com/Jeong-Rae/steady/commit/d8bdeb158b0513f48cbf40166d6ef6344725b671)는 순차 응답을 도입하면서 전송과 조회, 결과 표시를 함께 바꿨습니다. 반면 [std-27](https://github.com/Jeong-Rae/steady/commit/e86cd51aa0944f41b7bee3d7921e57f9f74827d9)의 설정 정렬과 거래 필터는 한 번에 반영됐어도 각각 검증할 수 있습니다. 같은 커밋에 포함됐다는 사실만으로 두 기능을 합치지 않습니다.

## 2. 권장 구조

아래는 `apps/frontend/src`의 주요 파일만 표시한 제안입니다. `backtest`는 앱에 공개하는 제품 기능입니다. `run`은 실행 흐름을 맡고 `performance`와 `trades`는 결과를 받아 보여 줍니다. `BacktestPage`가 이들을 연결합니다.

```text
src/
  app/
    main.tsx
    Header/
  backtest/
    index.ts
    BacktestPage/
      BacktestPage.tsx
      BacktestPage.css
    run/
      index.ts
      Settings/
      draft.ts
      useBacktest.ts
      stream.ts
      RetryButton/
    performance/
      index.ts
      Chart/
      ChartTabs/
      PerformanceChart/
      Valuation/
      equity.ts
    trades/
      index.ts
      Trades.tsx
      TradeTable/
      filters.ts
    guide/
    conditions.ts
    result.ts
    format.ts
  s3d/
    Button/
    Tabs/
```

- **앱**은 전역 제공자와 공통 레이아웃을 구성합니다. 헤더에 이용 가이드가 필요하면 앱에서 `<Header><Guide /></Header>`를 조합합니다.
- **페이지**는 실행 상태에 따라 오류와 재시도, 최초 로딩, 결과를 배치합니다. 분기가 길어지면 페이지 전용 `Results.tsx`로 분리합니다.
- **실행**은 입력 초안과 유효성 판단, 제출 조건, 쿼리 키, 취소, 응답 누적을 소유합니다. `stream.ts`에는 전송과 응답 순서 검사, 전송 전용 타입 `Step`을 둡니다.
- **결과 표시**는 페이지에서 받은 값으로 동작합니다. 차트 모양과 거래 필터는 각각 사용하는 곳에 둡니다. 거래 표는 체결 목록과 진행 여부만 받습니다.
- **백테스트 안에서 공유하는 값**은 실제 소비자가 있는 범위까지만 올립니다. 설정과 성과가 사용하는 조건과 전략 이름은 `conditions.ts`에, 실행과 결과 표시가 사용하는 `Result`와 `Fill`은 `result.ts`에 둡니다. 날짜와 금액 표시는 `format.ts`에 둡니다.
- **S3D**는 선택 표시와 키보드 이동처럼 제품과 무관한 동작을 제공합니다. 매수와 매도의 의미나 백테스트 요청 형식을 알지 않습니다.

작은 기능은 파일 하나로 시작합니다. 전용 스타일과 훅은 컴포넌트 옆에 두고 여러 모듈이 같은 규칙을 공유할 때만 공통 상위로 옮깁니다. 이름이나 코드 모양만 비슷하고 변경 이유가 다르면 따로 둡니다.

## 3. 의존 방향과 공개 범위

[Bulletproof React의 단방향 의존 규칙](https://github.com/alan2207/bulletproof-react/blob/master/docs/project-structure.md)을 적용합니다. 서로 다른 기능을 연결하는 코드는 두 기능을 사용하는 상위 컴포넌트에 둡니다.

| 가져오는 곳 | 가져올 수 있는 코드 | 피할 의존 |
| --- | --- | --- |
| `app` | 제품 기능의 공개 진입점과 S3D | 폼 저장소와 내부 컴포넌트 |
| `BacktestPage` | 하위 모듈의 공개 진입점과 백테스트 공통 타입 | 스트림 파서와 필드별 검증 구현 |
| `run`, `performance`, `trades`, `guide` | 자기 모듈 내부와 백테스트 공통 코드, S3D | 형제 모듈의 저장소와 훅, 상위 페이지, 앱 |
| S3D | 공통 UI와 디자인 토큰 | 제품 기능과 앱 |

### Do Not

```tsx
// backtest/trades/Trades.tsx
import { useBacktest } from '../run/useBacktest'
import { useDraftStore } from '../run/draft'
```

거래 표에서 실행 훅을 다시 호출하면 제출 조건을 관리하는 상태가 별도로 생깁니다. 초안까지 읽으면 실행 후 편집한 값이 직전 결과에 섞일 수 있습니다.

### Do

```tsx
// 페이지에서 결과가 도착한 뒤 렌더링하는 부분
<>
  <PerformanceChart request={request} result={data} />
  <div className="results">
    <Trades fills={data.fills} pending={isFetching} />
    <Valuation request={request} result={data} pending={isFetching} />
  </div>
</>
```

실행 훅은 페이지에서 한 번 호출합니다. 설정에는 실행 함수와 진행 여부를, 성과에는 제출 조건과 결과를 전달합니다.

[Feature-Sliced Design의 공개 API 지침](https://feature-sliced.design/docs/reference/public-api)을 참고해 외부에서 사용할 이름만 명시적으로 내보냅니다. Steady에서는 다음 기준으로 공개 범위를 정합니다.

- 앱에서 사용하는 `@/backtest`에는 `BacktestPage`와 헤더에 배치할 `Guide`만 공개
- 페이지에서 사용하는 `../run`에는 `Settings`와 `useBacktest`, `RetryButton`만 공개
- 모듈 내부에서는 자기 `index.ts`를 거치지 않고 상대 경로로 직접 참조
- 단일 내부 파일에 일괄적으로 `index.ts`를 추가하거나 `export *`로 내부 구현을 전부 공개하는 방식은 지양

파일을 옮겨도 차트의 지연 로딩 경계는 유지합니다. 현재 [ChartTabs](../apps/frontend/src/backtest/performance/ChartTabs/ChartTabs.tsx)는 `import('../Chart')`로 차트를 읽습니다. 페이지가 쓰는 진입점에서 차트 구현까지 정적으로 다시 내보내면 초기 번들에 포함될 수 있습니다.

## 4. 현재 구조에서 바꿀 순서

현재 구조를 한꺼번에 옮길 필요는 없습니다. 관련 기능을 수정할 때 아래 순서로 의존을 줄입니다. 각 단계에서 기존 소비자와 테스트의 가져오기 경로를 함께 바꾸고 저장소 루트에서 `./mise run frontend:build`와 `./mise run frontend:test`로 검증합니다.

| 현재 코드 | 제안과 이유 | 변경 후 확인 |
| --- | --- | --- |
| [앱 진입점](../apps/frontend/src/app/main.tsx)과 [백테스트 페이지](../apps/frontend/src/backtest/BacktestPage/BacktestPage.tsx) | 앱이 백테스트를 불러오고 페이지가 다시 앱의 헤더를 참조합니다. 헤더 조합을 앱으로 옮겨 패키지 간 역방향 참조를 제거합니다. | 헤더가 한 번만 보이고 가이드를 닫으면 초점이 돌아옴 |
| [model.ts](../apps/frontend/src/backtest/model.ts) | 표시 함수와 공개 데이터 타입, 전송 구현의 변경 이유가 다릅니다. 먼저 전송 코드를 실행 기능으로 옮기고 나머지는 소비자에 따라 나눕니다. | 거래 표에서 스트림 구현을 참조하지 않고 응답 순서 검사와 취소 유지 |
| [설정](../apps/frontend/src/backtest/configure/Settings.tsx)과 [실행 훅](../apps/frontend/src/backtest/BacktestPage/useBacktest.ts) | 제출 시 함께 바뀌는 검증과 요청 변환, 조회 키를 실행 기능 안에 모읍니다. 초안은 폼별 Zustand에, 응답은 TanStack Query에 유지합니다. | 입력을 고쳐도 직전 결과와 요청 수 유지 |
| [결과 조합](../apps/frontend/src/backtest/results/Results.tsx) | 여러 형제 기능을 조합하는 책임을 페이지에 둡니다. 기존 `Results`를 페이지 내부 컴포넌트로 유지해도 됩니다. | 일부 결과를 받은 뒤에도 차트와 거래 표를 계속 사용 가능 |
| [거래 필터](../apps/frontend/src/backtest/trades/filters.ts)와 [차트 계산](../apps/frontend/src/backtest/performance/equity.ts) | 각각 소비자 옆에 있으므로 현재 경계를 유지합니다. | 필터 수정이 차트 계산이나 실행 코드에 영향을 주지 않음 |

## 5. 새 기능을 추가할 때 검토할 기준

예를 들어 현재 받은 체결 목록을 CSV로 내려받는다면 `trades` 안에서 시작합니다. 나중에 서버에서 대용량 파일을 만들고 별도로 진행 상황을 조회하거나 실패한 작업을 재시도해야 한다면 독립된 내보내기 기능으로 분리합니다. 두 기능이 같은 필터를 사용하게 되면 선택값을 두 기능의 가장 가까운 공통 부모로 올립니다. 이 부모가 제출 조건과 필터를 내보내기 기능에 전달합니다.

[Outside-In Frontend Development의 React 사례](https://outsidein.dev/react/vertical-slice/)처럼 사용자 행동으로 경계를 검증합니다. [투자자 Actor](../apps/frontend/tests/backtest/investor.ts)는 변경 전후에 같은 행동을 수행할 수 있어야 합니다. 순수 계산은 직접 호출하고 공통 UI의 키보드 동작은 [S3D 테스트](../apps/frontend/tests/s3d)에서 검증합니다.

리뷰에서는 해당 기능을 제거할 때 남는 참조를 확인합니다. 거래 표를 제거한다면 페이지 조합과 거래 테스트 외에 실행이나 차트 구현까지 수정해야 하는지 살펴봅니다. 변경이 다른 기능으로 퍼지면 공유 계약이 실제로 바뀌었는지, 내부 구현을 직접 참조했는지 구분합니다.
