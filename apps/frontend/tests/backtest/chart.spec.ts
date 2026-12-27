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
