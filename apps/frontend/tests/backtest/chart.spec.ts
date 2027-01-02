import { narrowMobile, representativeViewports, widths } from '@tests/viewports'
import { test } from '@tests/backtest/investor'

const chartModes = ['누적 손익', '영역', '캔들', '하루 손익'] as const
const streamHeight = 850
const streamViewports = [
  ...representativeViewports,
  { width: widths.mobile, height: streamHeight },
  { width: widths.desktopMin, height: streamHeight },
  { width: widths.laptop, height: streamHeight },
] as const

test('평가 방식을 바꿔도 재요청 없이 선택한 거래일과 손익을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasSelectedSecondDay()


  for (const mode of chartModes) {
    const profit = mode === '누적 손익' ? '누적 손익 +250,000원 (+2.50%)' : '매일 손익 -250,000원'
    await investor.canChangeModeWithoutLosingDay(mode, '2025.01.03', profit)
  }
})

test('확대 화면에서 선택한 주가와 기존 자산 차트의 거래일을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasFirstDayInCandle()


  await investor.canSwitchToPriceInExpandedChart()
})

test('같은 조건으로 한 번만 재계산하고 캔들에서 새 결과를 본다', async ({ investor }) => {
  await investor.hasResult(10_000_000)


  await investor.canRerunWithoutLosingCandle('10,375,000원')
})

for (const viewport of streamViewports) {
  test(`${viewport.width}×${viewport.height}에서 첫 거래일부터 계산 완료까지 패널 위치와 높이를 유지한다`, async ({ investor }) => {
    await investor.hasPendingCalculation(viewport)
    await investor.canSeeFirstTradingDay()
    await investor.canSeeCompletedStream()
  })
}

for (const feature of ['ReadableStream.asyncIterator', 'TextDecoderStream'] as const) {
  test(`${feature} 없이도 중간 결과부터 마지막 거래일까지 표시한다`, async ({ investor }) => {
    await investor.hasBrowserWithout(feature)
    await investor.hasPendingCalculation({ width: widths.desktop, height: streamHeight })
    await investor.canSeeFirstTradingDay()
    await investor.canSeeCompletedStream()
  })
}

test('완료 표시 없이 응답이 끝나면 오류를 안내한다', async ({ investor }) => {
  await investor.canSeeInterruptedStreamError()
})

test('확대 화면에서 키보드로 영역을 누적 손익으로 바꾸고 축소해도 선택을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.canChooseBaselineInExpandedChart(chartModes)
})

test('주가로 전환해도 선택한 둘째 날의 전략 자산과 손익을 범위에 표시한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasSelectedSecondDay()

  await investor.canInspectStrategyOnPriceChart('10,250,000원', '-250,000원')
})

test('분할 전후 거래일을 이동하면 환산 종가와 당시 주문 단위를 표시한다', async ({ investor }) => {
  await investor.hasSplitPrices()

  await investor.canInspectSplitPrices('2018-04-27 53,000원 분할 반영 · 50주 단위', '2018-05-04 51,900원 분할 반영')
})

test('차트 모양을 고르기 전에 각 항목의 설명을 비교하고 선택할 수 있다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canCompareChartModes({
    '누적 손익': '누적 원금',
    영역: '마감 자산',
    캔들: '최고·최저',
    '하루 손익': '매일 손익',
  }, '캔들')
})

test.describe('터치 화면', () => {
  test.use({ hasTouch: true, viewport: narrowMobile })

  test('물음표를 눌러 차트 모양을 바꾸지 않고 설명을 확인한다', async ({ investor }) => {
    await investor.hasResult()

    await investor.canPreviewChartMode('캔들', '최고·최저', '영역')
  })
})

test('차트를 불러오지 못하면 새로고침으로 자산 변화를 다시 표시한다', async ({ investor }) => {
  await investor.hasChartLoadFailure()

  await investor.canReloadChart()
})

test('영역을 확대하고 캔들로 바꿔도 같은 구간을 본다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasZoomedEquity()

  await investor.canKeepZoomAfterModeChange('캔들')
})

test('주가를 확인하고 돌아오면 확대했던 자산 구간을 본다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasZoomedEquity()

  await investor.canReturnToZoomedEquity()
})

test('추가 납입 전후에 누적 손익이 같아도 손익률은 그날까지의 원금으로 계산한다', async ({ investor }) => {
  await investor.hasAdditionalDeposit()

  await investor.canInspectCumulativeProfit('누적 손익 -1,000,000원 (-6.67%)', '누적 손익 +1,000,000원')
})
