import { test } from './investor'

test('응답 전에 매도를 선택하면 요약 항목을 유지하고 매도 체결만 채운다', async ({ investor }) => {
  await investor.canSelectWhileLoading({
    side: '매도',
    headings: ['일별 손익', '원금과 비교', '최대 낙폭과 회복', '주식 보유', '체결가 범위와 평균'],
    dailyProfit: /일별 손익.*4거래일 중 보합 1일/,
    cells: ['2025.01.06', '125', '83,000원', '10,375,000원'],
  })
})

test('거래 구분을 바꾸면 해당 체결과 거래 금액만 표시한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canFilterTrades('매수', ['2025.01.02', '125', '80,000원', '10,000,000원'])
  await investor.canFilterTrades('매도', ['2025.01.06', '125', '83,000원', '10,375,000원'])
  await investor.canSeeAllTrades(2)
})

test('거래 구분을 바꾸면 체결이 있는 연도만 표시한다', async ({ investor }) => {
  await investor.hasTradesAcrossYears('2024-12-30', '2025-01-06')

  const buy = { year: '2024년', dates: ['2024.12.30'] }
  const sell = { year: '2025년', dates: ['2025.01.06'] }
  await investor.canReviewTradeYears('전체', [buy, sell])
  await investor.canReviewTradeYears('매수', [buy])
  await investor.canReviewTradeYears('매도', [sell])
})

test('같은 해에 체결된 거래는 연도 하나로 묶는다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canReviewTradeYears('전체', [{ year: '2025년', dates: ['2025.01.02', '2025.01.06'] }])
})

test('좁은 화면에서 거래 표의 마지막 행과 마지막 열까지 스크롤한다', async ({ investor }) => {
  await investor.hasBuyTrades(15)

  await investor.canScrollTradesAtWidth(320)
})

test('매수만 체결된 경우 매도 탭에 안내를 표시한다', async ({ investor }) => {
  await investor.hasBuyTrades(1)

  await investor.canSeeEmptyTrades('매도', '이 기간에 매도 거래가 없어요.')
})

test('매도만 선택해도 별도 거래 요약 패널에는 전체 기간의 지표를 유지한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canReviewExperienceAfterFiltering('매도', [
    '4거래일 중 보합 1일', '손실 25%', '수익 50%', '-250,000원', '+312,500원',
    '미회복 · 2일 경과', '보유 2일 (50%)', '매수 1회', '매도 1회',
  ])
})

test('처음부터 보이는 연속 손익 구간을 접고 다시 펼칠 수 있다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canToggleStreaks('손실 2025.01.03 ~ 2025.01.03', '수익 2025.01.02 ~ 2025.01.02')
})
