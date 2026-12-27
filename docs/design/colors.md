# Steady 색상 시스템

`Brand × Theme`에서 Brand는 팔레트를 고르고 Theme은 색상 단계를 정합니다. 기본값은 `a3 × investing`이며 두 모드는 밝은 화면에 적용합니다.

| Brand | ID | Standard 500 | Investing 600 |
|---|---|---|---|
| EPV | `epv` | `#7B80FF` | `#706EFF` |
| S3D Indigo (A3) | `a3` | `#5769E3` | `#4C59D7` |
| Deep Indigo | `deep` | `#3E488D` | `#374087` |

## 팔레트 역할과 시장 색상

| 역할 | 참조 팔레트 | 의미 |
|---|---|---|
| `neutral` | TDS Cool Grey (`grey`) | 중립 Surface·본문·경계 |
| `success` | S3D Green (`green`) | 성공·정상 |
| `danger` | S3D Red (`red`) | 오류·위험 |
| `market-up` | S3D Red (`red`) | 국내 시장 상승·매수 |
| `market-down` | S3D Sky Blue (`sky`) | 국내 시장 하락·매도 |
| `brand` | 현재 Brand | 주요 액션·강조·브랜드 차트 |

| 시장 | 상승 | 하락 | 보합 |
| --- | --- | --- | --- |
| 국내 · `data-market="kr"` | Red | Sky Blue | 중립 글자색 |
| 미국 · `data-market="us"` | Green | Red | 중립 글자색 |

| 적용 대상 | 색상 규칙 |
| --- | --- |
| 손익 | 방향 색상과 부호를 함께 표시 |
| 매수·매도 배지 | 각각 Red·Sky Blue 역할 사용 |
| 오류 | 시장 방향과 별개의 `danger` 역할 사용 |

## Semantic 참조표

표는 색상 역할의 설계 기준입니다. 현재 화면에서 사용하는 값과 화면에서 추가한 역할은 CSS에서 확인할 수 있습니다. [theme.css](../../apps/frontend/src/s3d/theme.css)

| Semantic token | Standard | Investing |
|---|---|---|
| `surface-canvas` | `neutral-100` | `neutral-100` |
| `surface-default` | `#FFFFFF` | `#FFFFFF` |
| `surface-raised` | `#FFFFFF` | `#FFFFFF` |
| `text-primary` | `neutral-900` | `neutral-900` |
| `text-secondary` | `neutral-700` | `neutral-700` |
| `text-tertiary` | `neutral-600` | `neutral-600` |
| `text-placeholder` | `neutral-500` | `neutral-500` |
| `border-default` | `neutral-200` | `neutral-200` |
| `border-input` | `neutral-300` | `neutral-300` |
| `fill-brand` | `brand-500` | `brand-600` |
| `fill-brand-hover` | `brand-600` | `brand-700` |
| `fill-brand-pressed` | `brand-600` | `brand-800` |
| `fill-brand-disabled` | `brand-300` / 70% | `brand-300` / 70% |
| `fill-brand-strong` | `brand-600` | `brand-700` |
| `fill-brand-weak` | `brand-300` / 15% | `brand-300` / 15% |
| `fill-brand-weak-hover` | `brand-300` / 34% | `brand-300` / 34% |
| `fill-brand-weak-pressed` | `brand-300` / 34% | `brand-300` / 34% |
| `fill-brand-subtle` | `brand-500` / 9% | `brand-600` / 9% |
| `text-brand` | `brand-500` | `brand-600` |
| `text-on-brand` | `#FFFFFF` | `#FFFFFF` |
| `fill-transparent` | `transparent` | `transparent` |
| `border-brand-focus` | `brand-500` | `brand-600` |
| `fill-neutral` | `neutral-100` | `neutral-100` |
| `fill-neutral-hover` | `neutral-200` | `neutral-200` |
| `text-on-neutral` | `neutral-700` | `neutral-700` |
| `chart-brand` | `brand-500` | `brand-600` |
| `chart-brand-area` | `brand-500` / 12% | `brand-600` / 12% |
| `fill-success` | `success-500` | `success-600` |
| `fill-success-hover` | `success-600` | `success-700` |
| `fill-success-pressed` | `success-600` | `success-800` |
| `fill-success-weak` | `success-300` / 15% | `success-300` / 15% |
| `text-success` | `success-500` | `success-600` |
| `text-on-success` | `#FFFFFF` | `#FFFFFF` |
| `chart-success` | `success-500` | `success-600` |
| `fill-danger` | `danger-500` | `danger-600` |
| `fill-danger-hover` | `danger-600` | `danger-700` |
| `fill-danger-pressed` | `danger-600` | `danger-800` |
| `fill-danger-weak` | `danger-300` / 15% | `danger-300` / 15% |
| `text-danger` | `danger-500` | `danger-600` |
| `text-on-danger` | `#FFFFFF` | `#FFFFFF` |
| `chart-danger` | `danger-500` | `danger-600` |
| `fill-market-up` | `market-up-500` | `market-up-600` |
| `fill-market-up-hover` | `market-up-600` | `market-up-700` |
| `fill-market-up-pressed` | `market-up-600` | `market-up-800` |
| `fill-market-up-weak` | `market-up-300` / 15% | `market-up-300` / 15% |
| `text-market-up` | `market-up-500` | `market-up-600` |
| `text-on-market-up` | `#FFFFFF` | `#FFFFFF` |
| `chart-market-up` | `market-up-500` | `market-up-600` |
| `fill-market-down` | `market-down-500` | `market-down-600` |
| `fill-market-down-hover` | `market-down-600` | `market-down-700` |
| `fill-market-down-pressed` | `market-down-600` | `market-down-800` |
| `fill-market-down-weak` | `market-down-300` / 15% | `market-down-300` / 15% |
| `text-market-down` | `market-down-500` | `market-down-600` |
| `text-on-market-down` | `#FFFFFF` | `#FFFFFF` |
| `chart-market-down` | `market-down-500` | `market-down-600` |

## Component Tokens

Component 토큰은 두 Theme에서 동일한 Semantic을 참조합니다.

| Component token | Semantic 참조 |
|---|---|
| `button-primary-background` | `fill-brand` |
| `button-primary-hover` | `fill-brand-hover` |
| `button-primary-pressed` | `fill-brand-pressed` |
| `button-primary-disabled` | `fill-brand-disabled` |
| `button-primary-foreground` | `text-on-brand` |
| `button-primary-focus` | `border-brand-focus` |
| `button-strong-background` | `fill-brand-strong` |
| `button-strong-foreground` | `text-on-brand` |
| `button-strong-focus` | `border-brand-focus` |
| `button-weak-background` | `fill-brand-weak` |
| `button-weak-hover` | `fill-brand-weak-hover` |
| `button-weak-pressed` | `fill-brand-weak-pressed` |
| `button-weak-foreground` | `text-brand` |
| `button-weak-focus` | `border-brand-focus` |
| `button-ghost-background` | `fill-transparent` |
| `button-ghost-hover` | `fill-brand-weak` |
| `button-ghost-foreground` | `text-brand` |
| `button-ghost-focus` | `border-brand-focus` |
| `button-secondary-background` | `fill-neutral` |
| `button-secondary-hover` | `fill-neutral-hover` |
| `button-secondary-foreground` | `text-on-neutral` |
| `badge-weak-background` | `fill-brand-weak` |
| `badge-weak-foreground` | `text-brand` |
| `badge-fill-background` | `fill-brand` |
| `badge-fill-foreground` | `text-on-brand` |
| `button-follow-background` | `fill-brand-subtle` |
| `button-follow-foreground` | `text-brand` |
| `form-background` | `surface-default` |
| `form-foreground` | `text-primary` |
| `form-placeholder` | `text-placeholder` |
| `form-border` | `border-input` |
| `form-focus` | `border-brand-focus` |
| `chart-line` | `chart-brand` |
| `chart-area` | `chart-brand-area` |
| `chart-up` | `chart-market-up` |
| `chart-down` | `chart-market-down` |
| `button-success-background` | `fill-success` |
| `button-success-hover` | `fill-success-hover` |
| `button-success-pressed` | `fill-success-pressed` |
| `button-success-foreground` | `text-on-success` |
| `button-danger-background` | `fill-danger` |
| `button-danger-hover` | `fill-danger-hover` |
| `button-danger-pressed` | `fill-danger-pressed` |
| `button-danger-foreground` | `text-on-danger` |
| `button-market-up-background` | `fill-market-up` |
| `button-market-up-hover` | `fill-market-up-hover` |
| `button-market-up-pressed` | `fill-market-up-pressed` |
| `button-market-up-foreground` | `text-on-market-up` |
| `button-market-down-background` | `fill-market-down` |
| `button-market-down-hover` | `fill-market-down-hover` |
| `button-market-down-pressed` | `fill-market-down-pressed` |
| `button-market-down-foreground` | `text-on-market-down` |

## Base 팔레트

| 단계 | 처리 |
| --- | --- |
| 저장 | OKLCH의 밝기·채도·색상각 보존 |
| sRGB 색역 초과 | 밝기·색상각 고정, 채도 감소 |
| CSS 적용 | 변환된 sRGB HEX 사용 |

### EPV

팔레트 ID: `epv` · 브랜드

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#EFF2FF` | 0.9626544102 | 0.0176868545 | 275.64450271 |
| 100 | `#DAE1FF` | 0.913713025 | 0.0416242191 | 275.14415489 |
| 200 | `#B5C0FF` | 0.8216718648 | 0.0896037585 | 276.57148105 |
| 300 | `#9AA6FF` | 0.7514519677 | 0.12863585 | 276.98267516 |
| 400 | `#8892FF` | 0.7003741624 | 0.1585454308 | 277.51570974 |
| 500 | `#7B80FF` | 0.657831092 | 0.1846487078 | 278.33132834 |
| 600 | `#706EFF` | 0.6183852672 | 0.2096159723 | 278.94496864 |
| 700 | `#665AFF` | 0.5789970558 | 0.2351716552 | 279.3547147 |
| 800 | `#5C4AF1` | 0.5363238269 | 0.2375903537 | 279.59205941 |
| 900 | `#5243D2` | 0.4910979559 | 0.2096252395 | 280.08539421 |

### S3D Indigo (A3)

팔레트 ID: `a3` · 브랜드

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#ECF1FF` | 0.959 | 0.019286364599274755 | 270.5889291298557 |
| 100 | `#D4DEFF` | 0.904 | 0.04617502515622436 | 271.0389291298557 |
| 200 | `#A7BBFF` | 0.802 | 0.0992569445842796 | 271.4889291298557 |
| 300 | `#879FFF` | 0.725 | 0.14224953077188102 | 271.93892912985575 |
| 400 | `#7188FE` | 0.665 | 0.175 | 272.38892912985574 |
| 500 | `#5769E3` | 0.572864995650485 | 0.18474627389178935 | 272.8389291298557 |
| 600 | `#4C59D7` | 0.527864995650485 | 0.19213612484746093 | 273.2889291298557 |
| 700 | `#424BC7` | 0.482864995650485 | 0.19028866210854303 | 273.7389291298557 |
| 800 | `#393FB1` | 0.437864995650485 | 0.17735642293611778 | 274.18892912985575 |
| 900 | `#313598` | 0.392864995650485 | 0.15703433280802095 | 274.63892912985574 |

### Deep Indigo

팔레트 ID: `deep` · 브랜드

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#E6EAF3` | 0.9366122787 | 0.0128792322 | 266.69741578 |
| 100 | `#C8CFE4` | 0.8555983467 | 0.030106175 | 271.04928203 |
| 200 | `#929EC8` | 0.7047604198 | 0.0631202904 | 272.2820044 |
| 300 | `#6B78B1` | 0.5857171816 | 0.0889721775 | 273.54373809 |
| 400 | `#505D9E` | 0.4982646164 | 0.104755918 | 273.48052977 |
| 500 | `#3E488D` | 0.4297685272 | 0.1135496659 | 274.41078176 |
| 600 | `#374087` | 0.4036513112 | 0.1177498484 | 274.43565675 |
| 700 | `#32387F` | 0.3773330722 | 0.1184288492 | 275.52847021 |
| 800 | `#2D3273` | 0.3516667039 | 0.1102376137 | 275.84734357 |
| 900 | `#272C64` | 0.3223305503 | 0.0974833846 | 275.64897966 |

### S3D Red

팔레트 ID: `red` · 공통 팔레트

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#FFEEEE` | 0.9625681053 | 0.018456269 | 17.47827856 |
| 100 | `#FFD7D9` | 0.913451559 | 0.0448238799 | 14.5989601 |
| 200 | `#FFAAB0` | 0.8222591888 | 0.1004615114 | 14.86967843 |
| 300 | `#FF838C` | 0.7514657202 | 0.1506877968 | 16.84265686 |
| 400 | `#FC6470` | 0.6994312357 | 0.185452904 | 18.61310736 |
| 500 | `#F74957` | 0.6576254654 | 0.2094539216 | 20.82280022 |
| 600 | `#F71034` | 0.6189893195 | 0.2454535432 | 23.5688383 |
| 700 | `#E4002B` | 0.5793553914 | 0.2342916523 | 23.92636625 |
| 800 | `#CE0026` | 0.5368456568 | 0.2170806822 | 23.88415043 |
| 900 | `#B60423` | 0.490890443 | 0.1965661348 | 23.42786143 |

### S3D Green

팔레트 ID: `green` · 공통 팔레트

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#EBF6EE` | 0.9627015262 | 0.0157029796 | 154.47243566 |
| 100 | `#CFEBD6` | 0.9138784848 | 0.0408398342 | 153.09363249 |
| 200 | `#98D6AC` | 0.8225721368 | 0.0866296865 | 154.48247816 |
| 300 | `#68C58D` | 0.7509851549 | 0.1212497401 | 155.57488301 |
| 400 | `#3BB877` | 0.6979711635 | 0.1456413437 | 156.27531336 |
| 500 | `#00AD69` | 0.6578484807 | 0.1569031416 | 156.90587265 |
| 600 | `#009F62` | 0.6185435965 | 0.1456776155 | 157.61152317 |
| 700 | `#00915A` | 0.578397749 | 0.1351771975 | 158.05167375 |
| 800 | `#008351` | 0.5373244823 | 0.1254202057 | 158.124211 |
| 900 | `#007448` | 0.4925713451 | 0.114130004 | 158.55349738 |

### S3D Sky Blue

팔레트 ID: `sky` · 공통 팔레트

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#EAF4FF` | 0.9628750307 | 0.0182320955 | 250.58826222 |
| 100 | `#CFE5FF` | 0.9137964509 | 0.0426928664 | 252.64736095 |
| 200 | `#9CC8FF` | 0.8214313323 | 0.0909880977 | 254.32221237 |
| 300 | `#74B1FF` | 0.7511725838 | 0.1298742014 | 255.13631004 |
| 400 | `#589EFF` | 0.6981811708 | 0.1597577737 | 256.99237684 |
| 500 | `#428FFF` | 0.6583880867 | 0.1829922132 | 258.10544202 |
| 600 | `#3380F9` | 0.6185850016 | 0.1961976208 | 259.41860482 |
| 700 | `#176FFA` | 0.5789488071 | 0.222294687 | 260.23301245 |
| 800 | `#1262E7` | 0.5370988152 | 0.2143991949 | 260.80586222 |
| 900 | `#1756CC` | 0.4913762813 | 0.1936363786 | 261.60441799 |

### TDS Cool Grey

팔레트 ID: `grey` · 공통 팔레트

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#F9FAFB` | 0.9846253095 | 0.0017060416 | 247.83892134 |
| 100 | `#F2F4F6` | 0.9661973527 | 0.0034284165 | 247.85840221 |
| 200 | `#E5E8EB` | 0.929560243 | 0.0051927686 | 247.87993173 |
| 300 | `#D1D6DB` | 0.8736939401 | 0.0087901116 | 247.92657043 |
| 400 | `#B0B8C1` | 0.7790682408 | 0.0156108445 | 251.19261725 |
| 500 | `#8B95A1` | 0.6656649222 | 0.0212257443 | 252.94882267 |
| 600 | `#6B7684` | 0.5615592457 | 0.0254252188 | 254.48952015 |
| 700 | `#4E5968` | 0.4601706895 | 0.0281490884 | 256.19271589 |
| 800 | `#333D4B` | 0.3567757524 | 0.0278337978 | 256.82311745 |
| 900 | `#191F28` | 0.2374441489 | 0.0195227674 | 258.35478562 |
