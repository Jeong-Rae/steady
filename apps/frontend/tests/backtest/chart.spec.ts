import { test } from './investor'

test('평가 방식을 바꿔도 재요청 없이 선택한 거래일과 손익을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasSelectedSecondDay()


  for (const mode of ['레인지바', '캔들', '영역', '베이스라인']) {
    await investor.canChangeModeWithoutLosingDay(mode, '2025.01.03', '-250,000원')
  }
})

test('확대 화면에서 선택한 주가 탭과 기존 자산 차트의 거래일을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasFirstDayInCandle()


  await investor.canSwitchToPriceInExpandedChart()
})

test('같은 조건으로 한 번만 재실행하고 캔들에서 새 결과를 본다', async ({ investor }) => {
  await investor.hasResult(10_000_000)


  await investor.canRerunWithoutLosingCandle('10,375,000원')
})

test('중간 결과를 표시하고 마지막 거래일까지 차트와 체결을 누적한다', async ({ investor }) => {
  await investor.hasFirstTradingDay()
  await investor.canSeeCompletedStream()
})

for (const feature of ['ReadableStream.asyncIterator', 'TextDecoderStream'] as const) {
  test(`${feature} 없이도 중간 결과부터 마지막 거래일까지 표시한다`, async ({ investor }) => {
    await investor.hasBrowserWithout(feature)
    await investor.hasFirstTradingDay()
    await investor.canSeeCompletedStream()
  })
}

test('완료 표시 없이 응답이 끝나면 오류를 안내한다', async ({ investor }) => {
  await investor.canSeeInterruptedStreamError()
})

test('확대 화면에서 키보드로 영역을 베이스라인으로 바꾸고 축소해도 선택을 유지한다', async ({ investor }) => {
  await investor.hasResult()
  await investor.canChooseBaselineInExpandedChart(['레인지바', '캔들', '영역', '베이스라인'])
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

for (const [mode, explanation] of [
  ['영역', '장이 끝날 때의 자산'],
  ['레인지바', '직전 거래일'],
  ['캔들', '장중 최고·최저 평가액'],
  ['베이스라인', '초기 투자금'],
  ['주가', '거래일별 종가'],
]) {
  test(mode + ' 차트를 선택하면 해당 차트를 읽는 법을 확인할 수 있다', async ({ investor }) => {
    await investor.hasResult()
    await investor.hasChartMode(mode)

    await investor.canReadChartHelp(mode, explanation)
  })
}

test('확대 차트에서 Escape를 누르면 도움말만 닫힌다', async ({ investor }) => {
  await investor.hasResult()
  await investor.hasExpandedChart()

  await investor.canReadChartHelp('영역', '장이 끝날 때의 자산')
})
