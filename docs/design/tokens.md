# Steady 토큰 관리

## 색상

Base는 팔레트와 역할의 연결을 정의합니다. Semantic은 모드별 역할의 색상 단계와 불투명도를 정합니다. Component는 요소와 상태에 해당하는 Semantic을 참조합니다. [색상 시스템](colors.md)

| CSS 접두사 | 책임 | 예시 |
| --- | --- | --- |
| `--s3d-raw-` | 팔레트의 색상값 | `a3-600` |
| `--s3d-base-` | 팔레트 역할과 단계 연결 | `brand-600` |
| `--s3d-sem-` | 모드별 색상 역할 | `fill-brand` |
| `--s3d-comp-` | 컴포넌트와 상태 | `button-primary-background` |

`html`의 `data-s3d-brand`로 팔레트를 선택하고 `data-s3d-theme`으로 모드를 선택합니다. 포털 메뉴와 대화상자에도 같은 조합을 적용합니다. [앱 진입점](../../apps/frontend/index.html)

### 색상 추가 절차

1. 색상 시스템의 Component 표에서 요소와 상태에 맞는 이름을 찾습니다. 공통 입력란처럼 역할이 같으면 `form-focus` 등 기존 토큰을 함께 씁니다. 표에 없는 상태는 `button-secondary-pressed`처럼 요소와 상태를 드러내는 이름을 붙입니다.
2. Semantic 참조표에서 두 모드의 역할, 단계, 불투명도를 확인합니다. 예를 들어 `button-primary-hover`는 두 모드 모두 `fill-brand-hover`를 참조합니다. Standard는 브랜드 600, Investing은 700입니다.
3. 필요한 단계가 없으면 Base 팔레트의 OKLCH에 대응하는 sRGB HEX를 `--s3d-raw-*`에 추가합니다. 브랜드 단계는 세 팔레트에 모두 추가하고 `--s3d-base-brand-*`에 연결합니다. 불투명도는 Semantic에서 `color-mix`로 따로 적용합니다.
4. `--s3d-sem-*`에서 Base를 참조하고 `--s3d-comp-*`에서 Semantic을 참조합니다. 컴포넌트 스타일과 차트는 Component만 읽습니다. 공통 UI는 `*.meta.ts`의 `tokens.color`에도 같은 참조를 기록합니다.
5. 프런트엔드에서 `pnpm run build`로 메타데이터와 CSS의 참조를 검사합니다. `pnpm test`로 여섯 조합의 색상과 조작 상태를 확인합니다.

## 크기

공통 크기는 아래 다섯 단계에서 선택합니다. 단계에 없는 개별 치수는 해당 컴포넌트 CSS에 둡니다. [sizes.css](../../apps/frontend/src/s3d/sizes.css)

| 기준 (px) | xs | s | m | l | xl |
| --- | ---: | ---: | ---: | ---: | ---: |
| 글자 크기 (`font`) | 12 | 14 | 16 | 20 | 24 |
| 줄 높이 (`leading`) | 16 | 20 | 24 | 28 | 32 |
| 모서리 반경 (`radius`) | 6 | 7 | 8 | 12 | 16 |
| 여백과 간격 (`space`) | 4 | 8 | 12 | 16 | 20 |
| 조작 영역 높이 (`height`) | 28 | 32 | 36 | 40 | 44 |

너비가 960px 이하이거나 주 입력 장치가 터치인 경우 조작 높이를 xs 40px, s와 m 44px로 늘립니다.
