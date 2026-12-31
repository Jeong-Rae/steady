# Steady 토큰 관리

## 색상

앱의 주요 버튼 색상을 결정하는 참조 관계입니다. [색상 시스템](/docs/design/colors.md)

```mermaid
flowchart LR
    brand["Brand · s3d-indigo"] --> base["Base · brand-600"]
    palette["팔레트 · s3d-indigo-600"] --> base
    base --> semantic["Semantic · bg-brand-solid"]
    mode["Theme · investing"] --> semantic
    semantic --> component["Component · button-brand-solid-bg"]
    component --> button["Shape · 주요 버튼 배경"]
```

| CSS 접두사 | 책임 | 예시 |
| --- | --- | --- |
| `--s3d-raw-` | 팔레트의 색상값 | `s3d-indigo-600` |
| `--s3d-base-` | 팔레트 역할과 단계 연결 | `brand-600` |
| `--s3d-sem-` | 모드별 색상 역할 | `bg-brand-solid` |
| `--s3d-comp-` | 컴포넌트와 상태 | `button-brand-solid-bg` |

### 이름과 참조 규칙

```text
--s3d-raw-{palette}-{step}
--s3d-base-{role}-{step}
--s3d-sem-{property}-{role}[-{variant}][-{state}]
--s3d-comp-{component}[-{role}][-{variant}][-{slot}]-{property}[-{state}]
```

배경에는 `bg`, 글자와 아이콘에는 `fg`, 경계선과 차트 선에는 `stroke`를 씁니다. 기본 상태는 생략합니다. 컴포넌트 안에서 부분을 구별할 때만 `slot`을 붙입니다. 예를 들어 차트의 선은 `chart-line-stroke`, 영역은 `chart-area-bg`입니다.

Semantic은 Base에서 색상 단계를 선택합니다. 화면과 차트는 Component 토큰을 사용합니다. 새 변형은 실제로 사용하는 조합만 구현합니다.

### 적용 범위

브랜드와 테마는 각각 가장 가까운 상위 설정을 따릅니다. 포털은 같은 설정을 상속하도록 해당 범위 안에 엽니다.

| 적용 범위 | 속성 | 결정하는 값 |
| --- | --- | --- |
| `html`과 하위 화면·포털 | `data-s3d-brand` | 브랜드 팔레트 |
| `html`과 하위 화면·포털 | `data-s3d-theme` | Semantic 역할의 색상 단계 |

[앱 진입점](/apps/frontend/index.html)

### 색상 추가 절차

| 단계 | 입력 | 결과 |
| --- | --- | --- |
| 요소와 상태 확인 | 컴포넌트, 상태, CSS 속성 | Component 참조 선택. 공통 입력의 초점은 `form-stroke-focus` 재사용 |
| 모드별 값 확인 | Semantic 참조표 | 역할·단계·불투명도 결정. `bg-brand-solid-hover`는 Standard 600, Investing 700 |
| 팔레트 단계 연결 | 필요한 단계의 OKLCH와 sRGB HEX | `--s3d-raw-*`에 HEX 추가. 브랜드 단계는 세 팔레트에 추가하고 `--s3d-base-brand-*`로 연결 |
| Semantic 정의 | Base 참조와 불투명도 | `--s3d-sem-*`에 역할 추가. 불투명도는 `color-mix` 적용 |
| Component 연결 | Semantic 참조 | `--s3d-comp-*`를 UI·차트에서 사용. 공통 UI는 `*.meta.ts`의 `tokens.color`에도 기록 |
| 검증 | 프런트엔드의 `pnpm run build`와 `pnpm test` | 메타데이터·CSS 참조, 6가지 브랜드와 모드 조합의 색상과 조작 상태 확인 |

## 크기

공통 크기는 아래 다섯 단계에서 선택합니다. 단계에 없는 개별 치수는 해당 컴포넌트 CSS에 둡니다. [sizes.css](/apps/frontend/src/s3d/sizes.css)

| 기준 (px) | xs | s | m | l | xl |
| --- | ---: | ---: | ---: | ---: | ---: |
| 글자 크기 (`font`) | 12 | 14 | 16 | 20 | 24 |
| 줄 높이 (`leading`) | 16 | 20 | 24 | 28 | 32 |
| 모서리 반경 (`radius`) | 6 | 7 | 8 | 12 | 16 |
| 여백과 간격 (`space`) | 4 | 8 | 12 | 16 | 20 |
| 조작 영역 높이 (`height`) | 28 | 32 | 36 | 40 | 44 |

| 조건 | 조작 영역 높이 재지정 |
| --- | --- |
| 960px 이하 또는 주 입력 장치가 터치 | xs → l(40px), s·m → xl(44px) |
