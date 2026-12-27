# 기능과 컴포넌트별로 파일 묶기

파일을 추가하거나 가져오기 경로를 바꿀 때 호출하는 쪽부터 확인합니다. 함께 변경되는 코드가 어디까지인지에 따라 위치와 공개 범위를 정합니다.

## 작성 지침

- 앱 진입점과 전역 제공자 구성은 `apps/frontend/src/app`에 배치
- 제품 동작은 `backtest/configure`와 `backtest/trades`처럼 기능별로 배치
- 컴포넌트 전용 스타일과 훅, 메타데이터는 컴포넌트 옆에 배치
- 여러 컴포넌트가 쓰는 규칙은 가장 가까운 공통 상위 디렉터리에 배치

가령 `useBacktest.ts`는 `BacktestPage` 안에 둡니다. 여러 입력 필드가 쓰는 `draft.ts`는 `configure`에 둡니다. 파일을 나눈 뒤에는 각 디렉터리의 `index.ts`에서 외부에 필요한 컴포넌트만 공개합니다.

## Do Not 예시

```tsx
import { Settings } from '../configure/Settings'
import { Button } from '@/s3d/Button/Button'
```

## Do 예시

```tsx
import { Settings } from '../configure'
import { Button } from '~/Button'
```

기능 내부에서는 상대 경로를 씁니다. 앱에서 기능으로 진입할 때는 `@/backtest`처럼 `src` 기준 경로를 씁니다. `~/`는 `src/s3d/`를 가리킵니다. 이동 후에는 소비자가 내부 파일명을 몰라도 가져올 수 있는지 확인합니다.
