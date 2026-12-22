# s3d

작업 화면은 밝은 쿨 그레이 바탕에 흰색 영역을 사용합니다. 데스크톱에서는 조건을 왼쪽에 두고 모바일에서는 결과 위에서 접을 수 있습니다. Pretendard의 고정 폭 숫자로 금액을 정렬합니다. EPV 500을 브랜드와 차트에 사용하고 작은 글자가 있는 버튼은 명도 대비를 위해 더 진한 색을 사용합니다. 매수와 매도는 각각 빨강과 파랑으로 표시합니다. 등락은 시장별 색상과 부호를 함께 표시합니다.

## 색상 토큰

[테마](src/s3d/theme.css)에서 EPV, Cool Grey, Blue, Red, Green을 각각 50과 100부터 900까지 총 10단계의 OKLCH 값으로 정의합니다. Blue와 Red는 [토스증권 TW 팔레트](../../docs/toss-invest-colors.md), Green은 A Green v3를 기준으로 합니다. 컴포넌트에서는 용도에 맞는 변수를 참조합니다.

| 용도 | CSS 변수 | 단계 |
| --- | --- | --- |
| 브랜드 기본 → 마우스 올림 → 누름 | `--brand`, `--brand-hover`, `--brand-pressed` | EPV 500 → 600 → 700 |
| 선택 후보 배경, 약한 강조, 강조 테두리 | `--tint`, `--brand-weak`, `--brand-border` | EPV 50, 100, 200 |
| 흰 글자를 넣는 주요 버튼 | `--action`, `--action-hover`, `--action-pressed` | EPV 700 → 800 → 900 |
| 키보드 초점 | `--focus` | EPV 900 |
| 기본 글자, 제목, 본문, 보조 글자 | `--ink`, `--heading`, `--text`, `--secondary` | Grey 900, 800, 700, 600 |
| 작은 보조 글자 | `--muted` | Grey 600에 700을 18% 혼합 |
| 비활성 글자 | `--disabled` | Grey 400 |
| 패널, 옅은 바탕, 일반 바탕 | `--paper`, `--surface-subtle`, `--surface` | 흰색, Grey 50, 100 |
| 구분선, 강조 구분선 | `--line`, `--line-strong` | Grey 200, 300 |

### 시장별 등락

종목 행이나 차트처럼 시장이 결정되는 요소에 `data-market="kr"` 또는 `data-market="us"`를 지정합니다. 생략하면 상위 영역을 따릅니다. 최상위 기본값은 국내 시장입니다.

| 용도 | 상승 / 하락 | 국내 | 미국 |
| --- | --- | --- | --- |
| 글자 | `--positive` / `--negative` | Red 800 / Blue 800 | Green 800 / Red 800 |
| 차트 막대와 표식 | `--positive-fill` / `--negative-fill` | Red 600 / Blue 600 | Green 600 / Red 600 |
| 옅은 배경 | `--positive-weak` / `--negative-weak` | Red 50 / Blue 50 | Green 50 / Red 50 |

보합은 두 시장 모두 `--flat`(Grey 700)을 사용합니다. 매수·매도와 오류는 각각 `--buy`, `--sell`, `--danger`를 사용합니다. 시장을 바꿔도 주문 방향과 오류의 의미는 유지됩니다.

## 토스증권 참고 기준

데스크톱과 모바일을 설계할 때 [토스증권 화면 실측 자료](../../docs/toss-invest.md)를 먼저 참고합니다. 데스크톱에서는 동시에 비교할 정보를 나란히 놓습니다. 모바일에서는 종목과 현재 값을 먼저 보여 주고 차트 가까이에 주기 선택 버튼을 둡니다. 색상과 숫자 표기에는 위의 s3d 기준을 적용합니다.

색상을 정할 때는 [토스증권과 EPV의 색상 계층](../../docs/toss-invest-colors.md)에서 요소의 역할과 상태를 확인합니다. 브랜드, 등락, 주문 동작은 각각 구분합니다. 같은 색도 팔레트에 따라 단계 번호가 다릅니다.
