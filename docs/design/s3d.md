# S3D 디자인 시스템과 Steady 컴포넌트 레이어

프런트엔드 컴포넌트를 만들거나 수정할 때 이 문서를 기준으로 용어, 책임, 코드 위치와 의존 방향을 결정합니다. **S3D**는 Steady의 디자인 시스템으로, 공통 시각 기준과 UI 동작을 제공합니다. **Steady**는 그 UI에 제품 데이터와 규칙을 연결해 사용자가 기능을 실행할 수 있게 합니다.

## 용어와 구조

| 소속 | 공식 용어 | 책임 | 예시 |
| --- | --- | --- | --- |
| S3D | Foundation · 디자인 기초 | 색상, 서체, 간격과 크기를 정의하고 토큰으로 제공합니다. | [색상](/docs/design/colors.md), [토큰](/docs/design/tokens.md) |
| S3D | Primitive · 기본 UI | 하나의 표시나 조작에 필요한 스타일과 상호작용을 제공합니다. | `Text`, `Button`, `Input` |
| S3D | Composition · 조합 UI | 여러 요소의 배치, 초점 이동, 키보드 조작과 접근성 관계를 구성합니다. | `Field`, `TextField`, `Select`, `DatePicker` |
| Steady | Service · 서비스 컴포넌트 | 기능별 데이터와 상태를 연결하고 입력 제한, 검증, 제출과 결과 표시를 결정합니다. | `InitialCashField`, `StrategyFields`, `Settings` |

**UI 컴포넌트**는 Primitive와 Composition을 함께 가리킵니다. Foundation은 두 레이어가 공유하는 디자인 기준입니다. 이 문서에서 Service는 프런트엔드의 제품 기능을 담당하는 컴포넌트를 뜻합니다.

## 레이어를 고르는 순서

1. **제품 규칙을 알아야 하나요?** 투자금 상한, 거래 가능일, 실행 요청처럼 기능에 따라 바뀌는 규칙이 있으면 Service에 둡니다. 여러 화면에서 재사용해도 같은 기준을 적용합니다.
2. **여러 요소 사이의 관계를 정하나요?** 라벨과 입력란을 연결하거나 선택 목록에서 초점을 이동하면 Composition에 둡니다.
3. **하나의 표시나 조작을 제공하나요?** 글자, 버튼, 입력란 같은 기본 요소는 Primitive에 둡니다.

JSX의 자식 수로 레이어를 결정하지 않습니다. `Input`은 단위를 표시할 때 `Text`를 사용해도 하나의 입력을 담당합니다. `Settings`는 필드를 조합하면서 백테스트 제출 조건을 결정하므로 Service입니다.

## 의존 방향과 코드 위치

화살표는 왼쪽 코드가 오른쪽 코드를 사용할 수 있다는 뜻입니다.

```mermaid
flowchart LR
  subgraph Steady
    Service
  end
  subgraph S3D
    Composition --> Primitive
    Composition --> Foundation
    Primitive --> Foundation
  end
  Service --> Composition
  Service --> Primitive
```

- **S3D**는 [apps/frontend/src/s3d](/apps/frontend/src/s3d)에 컴포넌트별로 둡니다. 같은 레이어의 요소도 사용할 수 있습니다. Primitive는 Composition을 가져오지 않습니다. 두 레이어 모두 Steady의 API, 저장소, 도메인 타입을 가져오지 않습니다.
- **Steady**는 [apps/frontend/src/backtest](/apps/frontend/src/backtest)처럼 기능별로 묶습니다. 필요한 UI를 `@/s3d/Input`, `@/s3d/TextField`처럼 공개 진입점에서 가져옵니다. 제품에서 결정한 값과 안내 문구를 속성으로 전달하고 이벤트를 받아 상태를 갱신합니다.

## 입력 필드에 적용하기

`Field`는 화면 너비에 따라 라벨 위치를 정합니다. 입력 중에도 라벨을 유지하고 도움말과 오류 안내는 입력란 아래에 표시합니다.

| 화면 너비 | 라벨 위치 |
| --- | --- |
| 모바일(640px 이하) | 입력란 위에 왼쪽 정렬 |
| 태블릿·데스크톱(640px 초과) | 입력란 왼쪽에 세로 중앙 정렬 |

| 변경할 동작 | 담당 컴포넌트 |
| --- | --- |
| 텍스트 입력, 단위 표시, 초점과 오류 테두리 | [Input](/apps/frontend/src/s3d/Input/Input.tsx) |
| 라벨과 입력란 연결, 도움말을 입력란의 설명으로 제공 | [Field](/apps/frontend/src/s3d/Field/Field.tsx), [TextField](/apps/frontend/src/s3d/TextField/TextField.tsx) |
| 통화별 단위 선택, 투자금 상한 검증, 편집 종료 시 금액 표시 | [InitialCashField](/apps/frontend/src/backtest/run/InitialCashField/InitialCashField.tsx) |
| 투자 통화와 최종 자산 통화 선택 | [CurrencyControl](/apps/frontend/src/backtest/run/InitialCashField/CurrencyControl.tsx), [FinalEquity](/apps/frontend/src/backtest/performance/InvestmentSummary/FinalEquity.tsx) |

오류가 발생하는 조건과 문구는 Steady가 정합니다. S3D는 전달받은 오류 상태를 화면에 표시하고 보조 기술이 읽을 수 있도록 입력란과 설명을 연결합니다.

## 하단 작업에 적용하기

토스의 [BottomCTA](https://tossmini-docs.toss.im/tds-mobile/components/BottomCTA/check-first/)에서 CTA(Call to Action)는 사용자의 행동을 유도하는 버튼을 뜻합니다. S3D는 [닫기]와 [취소]까지 함께 배치하는 영역을 `BottomActions`라고 부릅니다. [TextField](/apps/frontend/src/s3d/TextField/TextField.tsx)의 `actions`와 같은 의미입니다.

한 단계에서 동시에 실행할 수 있는 작업 수로 배치를 고릅니다. [Button](/apps/frontend/src/s3d/Button/Button.meta.ts)은 크기와 강조 수준, 처리 중 표시를 담당합니다. [BottomActions](/apps/frontend/src/s3d/BottomActions/BottomActions.meta.ts)는 전달받은 버튼을 배치합니다.

| 상황 | 구성 | Steady 예시 |
| --- | --- | --- |
| 한 가지 작업 | `BottomActions.Single` 안에 `fill` 버튼 | 모바일 달력에서 연월을 고를 때 [선택], 날짜를 확정할 때 [확인] |
| 두 가지 작업 | `BottomActions.Double`의 왼쪽에 `weak`, 오른쪽에 `fill` 버튼 | 달력 팝오버의 [닫기]와 [확인] |
| 페이지를 스크롤해도 작업 유지 | `FixedBottomActions` 또는 `FixedBottomActions.Double` | 페이지 끝에 배치하고 하단 안전 영역 확보 |

바텀시트에서는 `footer`가 작업 영역을 유지하므로 `BottomActions`를 사용합니다. [DatePicker](/apps/frontend/src/s3d/DatePicker/DatePicker.tsx)는 [확인]을 누를 때 선택한 날짜를 전달합니다. [PeriodField](/apps/frontend/src/backtest/run/PeriodField/PeriodField.tsx)는 거래 가능 기간에 맞춰 날짜 범위를 정합니다.

[CalculateInvestmentResultButton](/apps/frontend/src/backtest/run/CalculateInvestmentResultButton/CalculateInvestmentResultButton.tsx)은 입력 오류를 `disabled`로, 계산 대기를 `loading`으로 전달합니다. 두 상태 모두 실행을 막고 처리 중에만 진행 표시를 보여 줍니다.

토스의 [Button](https://tossmini-docs.toss.im/tds-mobile/components/button/)과 [Single](https://tossmini-docs.toss.im/tds-mobile/components/BottomCTA/Single/), [Double](https://tossmini-docs.toss.im/tds-mobile/components/BottomCTA/Double/), [FixedBottomCTA](https://tossmini-docs.toss.im/tds-mobile/components/BottomCTA/fixed-bottom-cta/)를 참고했습니다. S3D에서는 대화상자의 닫기와 초점 복원 동작을 유지하도록 Single에도 버튼 요소를 전달합니다.

## 등록과 검증

- S3D의 `*.meta.ts`에서 `component.layer`는 `Primitive` 또는 `Composition`으로 지정합니다. `component.type`은 UI의 용도에 따라 `input`, `display`, `interactive` 중 하나를 선택합니다. 레이어는 [컴포넌트 목록](/apps/frontend/src/s3d/index.json)과 [Storybook 메뉴](/apps/frontend/README.md#s3d-storybook)에 반영됩니다.
- S3D의 초점, 선택, 비활성 등 UI 동작은 [상태 전이 테스트](/apps/frontend/src/s3d/README.md)로 검증합니다. Steady의 입력과 제출, 요청과 응답에 따른 화면 변화는 [사용자 시나리오](/.agents/guides/frontend/화면_테스트를_사용자_행동으로_작성하기/content.md)로 검증합니다.
