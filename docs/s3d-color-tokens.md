# S3D Color Token Design

**버전:** 3.1.0

**범위:** Light Mode · Standard / Investing

**색상 기준:** OKLCH 원본, sRGB HEX 출력

## 설계 원칙

S3D는 하나의 공통 Base Palette와 Theme별 Semantic 참조 규칙, 공통 Component 참조로 구성합니다. 브랜드와 모드를 변경해도 Base 색상값은 유지됩니다.

- Brand는 브랜드 팔레트만 선택합니다. EPV, S3D Indigo(A3), Deep Indigo, Toss Blue(Reference)를 지원합니다.
- Standard는 Brand 500, Investing은 Brand 600을 기본 Fill로 사용합니다.
- Red, Green, Sky Blue 및 Grey의 Semantic 단계는 같은 Theme 안에서 모든 Brand에 동일합니다. Deep Indigo에 추가 단계 보정을 적용하지 않습니다.
- Fill 전경색은 White, Weak/Ghost는 해당 컬러 계열의 전경색을 사용합니다. 본문과 중립 Surface는 Grey 계열로 구성합니다.
- 단계는 시각적 무게를 기준으로 정의합니다. 대비율에 따라 Base나 Semantic 단계를 자동으로 변경하지 않습니다.
- 원본 OKLCH의 L/H를 보존하고, sRGB 색역을 벗어날 때 C를 감소시킵니다. HEX는 변환·양자화 결과이며 원본은 OKLCH입니다.
- 이번 문서는 라이트모드만 정의합니다. Midnight Slate는 원본 팔레트로 유지합니다.

## Token Architecture

```mermaid
flowchart TD
    B["Base: 공통 팔레트 / OKLCH"]
    T["Theme: Standard / Investing"]
    R["Brand: EPV / Indigo / Deep / Toss Blue"]
    S["Semantic: Target / Role / State·Variant"]
    C["Component: Button / Badge / Form / Chart"]
    B --> S
    T --> S
    R --> S
    S --> C
```

| 계층 | 책임 | 예시 |
|---|---|---|
| Base | 컬러 원본과 단계 | `epv-500` |
| Semantic | 적용 대상·의미·상태 | `fill-brand-weak` |
| Component | 컴포넌트와 상태의 의미 참조 | `button-weak-background` |
| Theme | Semantic 참조 단계 결정 | Standard / Investing |
| Brand | Brand 역할의 팔레트 결정 | `a3` |

## Theme과 Brand

Theme과 Brand를 독립적으로 선택합니다. 2개 Theme × 4개 Brand, 총 8개 조합을 지원합니다.

### Brand 기본 Fill

| Brand | ID | Standard 500 | Investing 600 |
|---|---|---|---|
| EPV | `epv` | `#7B80FF` | `#706EFF` |
| S3D Indigo (A3) | `a3` | `#5769E3` | `#4C59D7` |
| Deep Indigo | `deep` | `#3E488D` | `#374087` |
| Toss Blue (Reference) | `tds` | `#3182F6` | `#2272EB` |

### Palette 역할

| 역할 | 참조 팔레트 | 의미 |
|---|---|---|
| `neutral` | TDS Cool Grey (`grey`) | 중립 Surface·본문·경계 |
| `success` | S3D Green (`green`) | 성공·정상 |
| `danger` | S3D Red (`red`) | 오류·위험 |
| `market-up` | S3D Red (`red`) | 시장 상승·매수 예시 |
| `market-down` | S3D Sky Blue (`sky`) | 시장 하락·매도 예시 |
| `brand` | 현재 Brand | 주요 액션·강조·브랜드 차트 |

시장 방향과 일반 상태는 독립적인 Semantic 역할입니다. Red가 Market Up과 Danger에 함께 사용되더라도 참조 관계는 별개로 유지합니다. Green은 Success에 사용합니다.

### 계좌 화면의 증감 및 주문

계좌 화면에는 거래내역을 표시하지 않습니다. 매수·매도 버튼은 Investing에서만 표시합니다.

| Component | Standard | Investing |
|---|---|---|
| `account-change-increase` | Brand 500 | Red 600 |
| `account-change-decrease` | Brand 500 | Sky Blue 600 |
| 매수 / 매도 버튼 | 숨김 | Market Up / Market Down |

Standard에서는 증가와 감소 모두 현재 Brand의 Primary를 사용하고, + / − 부호로 구분합니다. Investing은 상승에 Red, 하락에 Sky Blue를 적용합니다. Success 및 Danger의 기존 상태 표시 규칙은 유지합니다.

### 핵심 단계

| 역할 | Standard | Investing |
|---|---:|---:|
| Fill | 500 | 600 |
| Hover | 600 | 700 |
| Pressed | 600 | 800 |
| Strong | 600 | 700 |
| Disabled | 300 / 70% | 300 / 70% |
| Weak Default | 300 / 15% | 300 / 15% |
| Weak Hover / Pressed | 300 / 34% | 300 / 34% |
| Weak / Ghost Foreground | 500 | 600 |
| Subtle | 500 / 9% | 600 / 9% |
| On Fill | White | White |
| Chart Line | 500 | 600 |
| Chart Area | 500 / 12% | 600 / 12% |
| Focus | 500 | 600 |

알파는 원본 색상에 적용하며 실제 색상은 Surface와 합성됩니다. 고정된 50 또는 100 단계로 대체하지 않습니다.

## Semantic Tokens

아래 표는 원본 JSON과 StoryBook에서 사용되는 57개 Semantic 토큰 전체입니다. 역할 이름은 위 Palette 역할 표에 따라 실제 Base 팔레트로 해석합니다.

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
| `text-account-increase` | `brand-500` | `market-up-600` |
| `text-account-decrease` | `brand-500` | `market-down-600` |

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
| `account-change-increase` | `text-account-increase` |
| `account-change-decrease` | `text-account-decrease` |

## Base Palette

모든 Theme에서 아래 원본 OKLCH를 공유합니다. 팔레트는 50, 100~900의 10단계를 사용하며, Midnight Slate는 950을 추가로 유지합니다. 11개 팔레트의 수치는 이전 버전과 동일합니다. 표의 OKLCH는 저장된 원본 수치를 생략하지 않고 표기합니다.


### EPV

팔레트 ID: `epv` · Brand 후보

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

팔레트 ID: `a3` · Brand 후보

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

팔레트 ID: `deep` · Brand 후보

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

### Toss Blue (Reference)

팔레트 ID: `tds` · Brand 후보

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#E8F3FF` | 0.9594449527 | 0.0199649642 | 250.3828167 |
| 100 | `#C9E2FF` | 0.9036296673 | 0.0480143056 | 252.21420655 |
| 200 | `#90C2FF` | 0.8019145003 | 0.101897773 | 253.85368461 |
| 300 | `#64A8FF` | 0.7245423479 | 0.1451468083 | 255.3431755 |
| 400 | `#4593FC` | 0.6659527542 | 0.1739315879 | 256.79797132 |
| 500 | `#3182F6` | 0.6201172569 | 0.1905828962 | 258.19814057 |
| 600 | `#2272EB` | 0.5753674207 | 0.1982138427 | 259.2853847 |
| 700 | `#1B64DA` | 0.5320514533 | 0.1942361943 | 260.15741397 |
| 800 | `#1957C2` | 0.4855153423 | 0.1790485705 | 260.76922652 |
| 900 | `#194AA6` | 0.4351099272 | 0.1576431711 | 261.52268945 |

### S3D Red

팔레트 ID: `red` · Palette only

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

팔레트 ID: `green` · Palette only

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

팔레트 ID: `sky` · Palette only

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

### Unified Indigo

팔레트 ID: `unified` · Palette only

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#E8EFFF` | 0.9515691137 | 0.0228237318 | 266.90889362 |
| 100 | `#C9D9FD` | 0.8848565063 | 0.0527306746 | 266.3582611 |
| 200 | `#93B0F9` | 0.7638386637 | 0.1102046069 | 267.19426851 |
| 300 | `#6D8FF4` | 0.6711007782 | 0.154517654 | 268.0615504 |
| 400 | `#5475EC` | 0.6005470265 | 0.1828431049 | 268.70196361 |
| 500 | `#4561E2` | 0.5471900836 | 0.1980523551 | 269.42680433 |
| 600 | `#4459C6` | 0.5097365405 | 0.1707488262 | 270.89136407 |
| 700 | `#4251AA` | 0.4717712264 | 0.1425905363 | 272.56629094 |
| 800 | `#3E488D` | 0.4297685272 | 0.1135496659 | 274.41078176 |
| 900 | `#393F6F` | 0.3863660592 | 0.0815229446 | 276.49316886 |

### Vivid Indigo

팔레트 ID: `vivid` · Palette only

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#E8EFFF` | 0.9515691137 | 0.0228237318 | 266.90889362 |
| 100 | `#C9D9FD` | 0.8848565063 | 0.0527306746 | 266.3582611 |
| 200 | `#93B0F9` | 0.7638386637 | 0.1102046069 | 267.19426851 |
| 300 | `#6D8FF4` | 0.6711007782 | 0.154517654 | 268.0615504 |
| 400 | `#5475EC` | 0.6005470265 | 0.1828431049 | 268.70196361 |
| 500 | `#4561E2` | 0.5471900836 | 0.1980523551 | 269.42680433 |
| 600 | `#3D54DD` | 0.5154520494 | 0.2090590668 | 269.93482214 |
| 700 | `#3749CF` | 0.4809227896 | 0.2053951269 | 270.44075437 |
| 800 | `#3241BC` | 0.4471371506 | 0.1914956295 | 270.82016979 |
| 900 | `#2C39A5` | 0.4084071989 | 0.1723117528 | 271.06151178 |

### TDS Cool Grey

팔레트 ID: `grey` · Palette only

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

### Midnight Slate

팔레트 ID: `slate` · Palette only

| Step | sRGB HEX | OKLCH L | C | H(°) |
|---:|---|---:|---:|---:|
| 50 | `#EEEEF0` | 0.9496854265 | 0.0026650843 | 286.34897772 |
| 100 | `#C6C7CC` | 0.8303688106 | 0.007007042 | 277.14283461 |
| 200 | `#90919B` | 0.6590365695 | 0.0147408303 | 281.42115913 |
| 300 | `#666874` | 0.5197448491 | 0.0189578834 | 278.19702728 |
| 400 | `#4D4F5A` | 0.429851012 | 0.0182800407 | 277.43089624 |
| 500 | `#3B3C47` | 0.3595563343 | 0.0189607937 | 281.28928443 |
| 600 | `#2E2F3A` | 0.3087894327 | 0.0197251492 | 281.08107472 |
| 700 | `#292A35` | 0.2887230971 | 0.0200719224 | 280.97399606 |
| 800 | `#262732` | 0.2765194467 | 0.0202977455 | 280.89958949 |
| 900 | `#1C1D27` | 0.2343059833 | 0.0192635963 | 280.32586031 |
| 950 | `#080811` | 0.139687929 | 0.0198788864 | 283.52697286 |

## 토큰 해석과 배포

### 원본 데이터와 생성 규칙

StoryBook 하단의 [JSON 저장]과 [CSS 저장]으로 실제 적용된 전체 토큰을 내보낼 수 있습니다. JSON을 기준으로 관리하고 CSS는 파생 산출물로 사용합니다.

```json
{
  "brand": "a3",
  "theme": "investing",
  "semantic": {
    "fill-brand": { "role": "brand", "step": 600 },
    "fill-brand-weak": { "role": "brand", "step": 300, "alpha": 0.15 },
    "text-on-brand": { "literal": "#FFFFFF" }
  },
  "component": {
    "button-primary-background": "fill-brand",
    "button-primary-foreground": "text-on-brand",
    "button-weak-background": "fill-brand-weak",
    "button-weak-foreground": "text-brand"
  }
}
```

위 JSON은 해석 구조를 보여 주는 예시입니다. 전체 원본은 StoryBook에서 내보냅니다.

해석 절차:

- Theme에서 Semantic의 역할·단계·Alpha를 읽습니다.
- Brand와 Palette 역할을 통해 실제 Base 팔레트를 찾습니다.
- 해당 단계의 OKLCH를 sRGB로 변환합니다.
- Alpha는 별도의 합성 값으로 출력합니다.
- Component 토큰은 Semantic 참조를 통해 색상을 사용합니다.

### CSS 적용 예시

```html
<link rel="stylesheet" href="s3d-color-tokens.css">
<div data-s3d-theme="investing" data-s3d-brand="a3">
  <button class="primary">확인하기</button>
</div>
```

```css
.primary {
  background: var(--s3d-comp-button-primary-background);
  color: var(--s3d-comp-button-primary-foreground);
}
.primary:hover {
  background: var(--s3d-comp-button-primary-hover);
}
.primary:active {
  background: var(--s3d-comp-button-primary-pressed);
}
.primary:disabled {
  background: var(--s3d-comp-button-primary-disabled);
}
.primary:focus-visible {
  outline: 2px solid var(--s3d-comp-button-primary-focus);
  outline-offset: 3px;
}
```

Theme과 Brand를 같은 컨테이너에 지정합니다. Base 변수는 `--s3d-raw-`, Semantic 변수는 `--s3d-sem-`, Component 변수는 `--s3d-comp-` 접두사를 사용합니다. 팔레트 역할 해석에는 `--s3d-base-` 변수를 사용합니다.

## 검증 기준

- 모든 Brand와 Theme 조합에서 Semantic이 참조하는 Base 단계가 존재합니다.
- Base는 Theme 적용 시 변경되거나 재표본화되지 않습니다.
- 동일한 Theme에서는 Brand에 관계없이 Red, Green, Sky Blue, Grey의 단계·Alpha·색상값이 같습니다.
- Component는 유효한 Semantic 토큰을 참조합니다.
- 팔레트 탐색은 현재 Brand와 Theme을 변경하지 않습니다.
- StoryBook은 가상 계좌 데이터와 예시 상호작용을 사용합니다.

## 설계 근거와 범위

Standard의 Fill 500, Active 600 및 Weak 300 / 15%, Active Weak 300 / 34%, Disabled 300 / 70%는 이전에 제공된 토스페이·토스플레이스 PC CSS 조사 결과를 참고했습니다. Standard Hover는 S3D 제안입니다.

Investing의 600 / 700 / 800 상태 구조는 토스증권 WTS 조사에서 참조했지만, S3D에서는 공통 Base Palette에 직접 매핑합니다. 기존 TW 스케일을 복원하거나 TDS의 모든 내부 토큰을 재현하지 않습니다. Strong, Ghost, Focus, Badge, Form, Chart 및 Investing의 Weak/Disabled는 S3D 확장 규칙입니다.

참고: [TDS 컬러 시스템 업데이트](https://toss.tech/article/tds-color-system-update), [TDS Colors](https://tossmini-docs.toss.im/tds-mobile/foundation/colors/), [TDS Button](https://tossmini-docs.toss.im/tds-mobile/components/button/).
