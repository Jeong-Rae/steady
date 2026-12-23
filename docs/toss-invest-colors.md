# 토스증권과 EPV의 색상 계층

색을 정할 때는 먼저 **어떤 요소의 어떤 상태인지** 확인합니다. 예를 들어 SOXS 상승률과 구매 버튼에 마우스를 올렸을 때의 배경은 모두 `#DE2B39`입니다. 상승률은 `txt-positive`, 구매 버튼은 `fill-danger-defaultHover`를 참조합니다. 두 역할은 색이 같아도 따로 관리해야 합니다.

## 같은 파랑에 두 가지 단계 번호가 붙는 이유

[공유 팔레트](https://jrjr519.notion.site/Color-Palette-EPV-TDS-Blue-A-Green-v3-43bd918e3e6d8149abc8e142768da414?pvs=74)와 [TDS Mobile Colors](https://tossmini-docs.toss.im/tds-mobile/foundation/colors/)의 Blue 500은 `#3182F6`입니다. [종목 화면](toss-invest.md)에는 두 종류의 CSS 변수가 함께 있습니다. `--wts-adaptive-blue500`과 `--tw-adaptive-color-blue600`이 이 색을 가리킵니다. 700부터는 한 단계씩 옮겨도 색이 일치하지 않습니다.

| 단계 | EPV | TDS Blue · WTS Blue | A Green v3 | TW Blue | TW Red |
| --- | --- | --- | --- | --- | --- |
| 50 | #EFF2FF | #E8F3FF | #EBF6EE | #F2F8FF | #FFF5F5 |
| 100 | #DAE1FF | #C9E2FF | #CFEBD6 | #EBF4FF | #FFEFEF |
| 200 | #B5C0FF | #90C2FF | #98D6AC | #DCECFE | #FEE2E2 |
| 300 | #9AA6FF | #64A8FF | #68C58D | #BFDBFD | #FDCBCA |
| 400 | #8892FF | #4593FC | #3BB877 | #93C0FC | #FAA1A0 |
| 500 | #7B80FF | #3182F6 | #00AD69 | #4396FB | #F86366 |
| 600 | #706EFF | #2272EB | #009F62 | #3182F6 | #EF3341 |
| 700 | #665AFF | #1B64DA | #00915A | #2272EB | #DE2B39 |
| 800 | #5C4AF1 | #1957C2 | #008351 | #1B59C5 | #B12831 |
| 900 | #5243D2 | #194AA6 | #007448 | #1C4989 | #812429 |

WTS와 TW는 이 문서에서 CSS 접두사를 줄여 쓴 표기입니다. 공유 팔레트의 앞 세 계열은 [EPV 색상 예제](design-epv.md)와 일치합니다. 예제 파일은 확장자가 md인 HTML입니다. HTML로 열면 EPV, TDS Blue, AG3 탭으로 같은 역할의 색을 비교할 수 있습니다.

## 화면에서 확인한 참조 관계

표의 ‘역할’에는 `--tw-semantic-color-`, ‘팔레트’에는 `--tw-adaptive-color-`를 앞에 붙이면 실제 변수명이 됩니다. 예를 들어 구매 버튼을 누르는 동안에는 `--tw-semantic-color-fill-danger-defaultPressed`가 `--tw-adaptive-color-red800`을 참조합니다.

| 요소와 상태 | 역할 | 팔레트 | 밝은 테마에서 보이는 값 |
| --- | --- | --- | --- |
| SOXS 상승분, 데스크톱과 모바일 | `txt-positive` | red700 | #DE2B39 |
| 엔비디아 실시간 하락률 | `txt-negative` | blue700 | #2272EB |
| 구매 버튼 기본 → 마우스 올림 → 누르는 중 | `fill-danger-default` → `defaultHover` → `defaultPressed`¹ | red600 → 700 → 800 | #EF3341 → #DE2B39 → #B12831 |
| 구매 버튼 글자 | `txt-staticWhite` | 흰색 | #FFFFFF |
| 시세에서 선택한 항목 | `txt-neutral-primary` | greyOpacity800 | rgba(26,31,41,.89) |
| 선택하지 않은 항목과 체결가 열 제목 | `txt-neutral-quaternary` | greyOpacity500 | rgba(18,31,51,.47) |
| 선택한 일봉 버튼과 주문 비율 10% 버튼 | `fill-neutral-weak` | greyOpacity100 | rgba(7,25,76,.04) |
| 수량 입력란 기본 테두리 | `border-neutral` | greyOpacity300 | rgba(2,32,59,.17) |
| 수량 입력란 초점 | 팔레트를 직접 참조 | greyOpacity800 | rgba(26,31,41,.89) |

¹ 구매 버튼의 세 역할은 모두 `fill-danger-`로 시작합니다. 로그인 전 ‘로그인하고 구매하기’에서 확인했습니다. 로그인 후 구매·판매 탭의 색과 선택 표시 이동은 [SOXL 실측 기록](toss-invest-soxl.md)을 참고합니다. 판매 실행 버튼의 역할은 확인하지 못했습니다.

모바일의 ‘앱 열기’는 `--wts-button-background-color`를 거쳐 `--wts-adaptive-blue500`을 사용합니다. 마우스를 올렸을 때의 CSS 선언은 `--wts-adaptive-blue600`입니다. 모바일 티커는 `--wts-adaptive-grey600`입니다. 같은 화면에서도 컴포넌트마다 참조하는 팔레트가 다릅니다.

## 로그인 후 계좌 화면에서 확인한 색상

[계좌 화면 실측](toss-invest.md#로그인-후-계좌-화면)에서 배당 차트의 SVG 속성과 목록의 계산된 배경색을 확인했습니다. SVG의 변수명은 요소에서 직접 읽었습니다. 목록과 글자의 단계는 계산된 값이 같은 팔레트를 표시합니다.

| 요소 | 토스증권에서 확인한 값 | Steady에서 적용할 역할 |
| --- | --- | --- |
| 배당 차트의 파란 막대 | `--wts-adaptive-blue500` · #3182F6 | 등락 방향과 무관한 데이터 계열은 `--brand` · EPV 500 |
| 배당 차트의 회색 막대 | `--wts-adaptive-grey100` · #F2F4F6 | `--surface` · Grey 100 |
| 배당 막대의 옅은 바탕과 외곽선 | `--tw-semantic-color-fill-neutral-weak`와 `--tw-adaptive-color-greyOpacity50` | 바탕과 선의 강도를 구분. Steady의 `--overlay`는 `#07194C0A` |
| 주문·배당 선택 행 | greyOpacity100과 같은 rgba(7,25,76,.04) | 행 선택은 등락 색과 분리하고 선택 상태를 유지 |
| 주문 상세의 주요 이름과 일반 이름 | greyOpacity800과 600에 해당하는 89%와 61% | `--ink`와 `--secondary` |
| 손익 요약 제목과 세부 항목 이름 | greyOpacity700과 500에 해당하는 77%와 47% | `--text`와 `--muted` |

## CSS에 정의된 상태 규칙

아래 표는 브라우저에 로드된 선언을 정리한 것입니다. 각 행의 기본 이름 뒤에 `Hover` 또는 `Pressed`를 붙입니다. 실제로 조작한 범위는 위 표와 [상호작용 기록](toss-invest.md)을 참고합니다.

| 기본 역할 | 기본 | Hover | Pressed |
| --- | --- | --- | --- |
| `fill-brand-default`, `fill-negative-default` | blue600 | blue700 | blue800 |
| `fill-danger-default`, `fill-positive-default` | red600 | red700 | red800 |
| `txt-positive` | red700 | red800 | red900 |
| `txt-negative` | blue700 | blue800 | blue900 |
| `fill-brand-weak`, `fill-negative-weak` | blueOpacity100 | blueOpacity200 | blueOpacity300 |
| `fill-positive-weak`, `fill-danger-weak` | redOpacity100 | redOpacity200 | redOpacity300 |
| `fill-neutral-weak` | greyOpacity100 | greyOpacity200 | greyOpacity300 |
| `txt-neutral-primary` | greyOpacity800 | greyOpacity900 | #0E0F12 |
| `txt-neutral-secondary` | greyOpacity700 | greyOpacity800 | greyOpacity900 |
| `txt-neutral-tertiary` | greyOpacity600 | greyOpacity700 | greyOpacity800 |
| `txt-neutral-quaternary` | greyOpacity500 | greyOpacity600 | greyOpacity700 |

**선택과 Hover는 별개의 상태입니다.** 시세 탭을 선택하면 글자 역할이 quaternary에서 primary로 바뀝니다. 단순히 마우스를 올렸을 때는 배경만 변했습니다. 선택 전후의 차이를 Hover 한 단계로 구현하면 선택 표시가 약해집니다.

**Opacity 단계는 불투명도 백분율을 뜻하지 않습니다.** 100 → 200 → 300에서 회색의 알파는 4% → 9% → 17%, 파랑은 9% → 14% → 27%, 빨강은 8% → 13% → 24%입니다. 배경과 합성한 결과는 바탕색에 따라 달라집니다. 배경 자체도 `bg-surface100`은 grey100(#F4F5F8), `bg-surface200`은 더 밝은 grey50(#FBFCFD)입니다.

## Steady에서 적용할 기준

[색상 예제](design-epv.md)의 역할과 [현재 s3d 테마](../apps/frontend/src/s3d/theme.css)를 구분합니다. Steady는 팔레트를 HEX로 저장하고 OKLCH에서 보간합니다. [색상 계산과 검증](../apps/frontend/DESIGN.md#색상-계산과-검증)에서 대비 기준을 확인할 수 있습니다.

| 용도 | EPV 예제 | Steady에서 현재 사용하는 값 |
| --- | --- | --- |
| 브랜드와 차트 | Primary 500 | `--brand` → EPV 500 |
| 채운 버튼 | Primary 500 | `--button-fill` → `--action` → EPV 700(#665AFF) |
| 마우스 올림과 누름 | Hover 600, Pressed 700 | 채운 버튼은 EPV 800과 900. 보조 버튼은 회색 9%, 17%를 사용하고 투명 버튼은 4%, 17%를 덮음 |
| 키보드 초점 | Focus 500 | `:focus-visible` → `--focus` → EPV 900. 외곽선 3px, 간격 3px |
| 약한 강조와 테두리 | Subtle 50, Weak 100, Border 200 | 선택 후보 강조는 `--select-highlight` → `--tint` → EPV 50. 일반 구분선은 `--line` → Grey 200 |
| 강한 강조 | Strong 800, Deep 900 | EPV 800은 주요 버튼에 마우스를 올렸을 때, 900은 선택한 옵션 글자에도 사용 |
| 상승과 하락 | 브랜드 팔레트와 별도 | [시장별 등락](../apps/frontend/DESIGN.md#시장별-등락)에 따라 국내는 Red 700과 Blue 700, 미국은 Green 800과 Red 700 |

새 컴포넌트를 검토할 때는 같은 값이 쓰이는 **브랜드와 하락**, **구매와 상승**을 각각 독립적으로 점검합니다. 예를 들어 브랜드를 EPV에서 AG3로 전환하는 예제에서도 국내 하락률은 파랑을 유지해야 합니다. 시세표에서는 선택한 탭과 비선택 탭을 함께 놓고, 주문창에서는 기본·마우스 올림·누름·키보드 초점·비활성을 각각 비교합니다.

## 다시 확인하는 방법

2026년 12월 23일 Chrome의 밝은 테마에서 확인했습니다. 개발자 도구의 Elements에서 화면에 보이는 버튼이나 글자를 선택하고 Styles에서 배경색 또는 글자색을 지정한 선언을 찾습니다. 중간 변수를 따라가며 의미를 나타내는 변수와 팔레트 변수를 기록합니다. Computed의 최종 색만으로 역할을 추정하면 같은 색을 쓰는 여러 역할을 구분할 수 없습니다.

구매 버튼은 포인터를 올린 뒤 마우스 버튼을 누른 채 300ms 후 측정했습니다. 포인터를 버튼 밖으로 이동한 뒤 놓았습니다. 이 구매 버튼의 상태값은 로그인 전 밝은 테마에서 측정했습니다.
