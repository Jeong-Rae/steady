import { widths } from '@tests/viewports'
import { test } from '@tests/backtest/investor'

const sellDetails = ['1월 6일', '125주', '83,000원', '10,375,000원'] as const

test('응답 전에 매도를 선택하면 요약 항목을 유지하고 매도 체결만 채운다', async ({ investor }) => {
  await investor.canSelectWhileLoading({
    side: '매도',
    headings: ['하루 손익', '시작 투자금과 비교', '최대 하락과 회복', '주식 보유', '거래 가격 범위와 평균'],
    dailyProfit: /하루 손익.*4거래일 중 변동 없음 1일/,
    details: sellDetails,
  })
})

test('거래 구분을 바꾸면 해당 체결과 거래 금액만 표시한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canFilterTrades('매수', ['1월 2일', '125주', '80,000원', '10,000,000원'])
  await investor.canFilterTrades('매도', sellDetails)
  await investor.canSeeAllTrades(2)
})

test('거래 구분을 바꾸면 체결이 있는 달만 표시한다', async ({ investor }) => {
  await investor.hasTradesAcrossMonths('2024-12-30', '2025-01-06')

  const buy = { month: '2024년 12월', dates: ['12월 30일'] }
  const sell = { month: '2025년 1월', dates: ['1월 6일'] }
  await investor.canReviewTradeMonths('전체', [buy, sell])
  await investor.canReviewTradeMonths('매수', [buy])
  await investor.canReviewTradeMonths('매도', [sell])
})

test('같은 해에도 월이 바뀌면 새 라벨로 거래를 구분한다', async ({ investor }) => {
  await investor.hasTradesAcrossMonths('2025-01-02', '2025-02-03')

  await investor.canReviewTradeMonths('전체', [
    { month: '2025년 1월', dates: ['1월 2일'] },
    { month: '2025년 2월', dates: ['2월 3일'] },
  ])
})

test('같은 달에 체결된 거래는 월별 라벨 하나로 묶는다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canReviewTradeMonths('전체', [{ month: '2025년 1월', dates: ['1월 2일', '1월 6일'] }])
})

test('좁은 화면에서 가로 스크롤 없이 마지막 거래와 금액을 확인한다', async ({ investor }) => {
  await investor.hasBuyTrades(15)

  await investor.canScrollTradesAtWidth(widths.narrowMobile, '1월 24일', '10,000,000원')
})

test('매수만 체결된 경우 매도를 선택하면 안내를 표시한다', async ({ investor }) => {
  await investor.hasBuyTrades(1)

  await investor.canSeeEmptyTrades('매도', '이 기간에 매도 거래가 없어요.')
})

test('매도만 선택해도 별도 거래 요약 패널에는 전체 기간의 지표를 유지한다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canReviewExperienceAfterFiltering('매도', [
    '4거래일 중 변동 없음 1일', '손실 25%', '수익 50%', '-250,000원', '+312,500원',
    '미회복 · 2일 경과', '보유 2일 (50%)', '매수 1회', '매도 1회',
  ])
})

test('처음부터 보이는 연속 손익 구간을 접고 다시 펼칠 수 있다', async ({ investor }) => {
  await investor.hasResult()

  await investor.canToggleStreaks('손실 2025.01.03 ~ 2025.01.03', '수익 2025.01.02 ~ 2025.01.02')
})

test('스크롤이 필요한 매수 목록과 한 건인 매도 목록을 오가도 열 위치가 유지된다', async ({ investor }) => {
  await investor.hasBuyTrades(20, true)

  await investor.canKeepTradeLayout('매수', '매도')
})

test('거래 요약만 표시하지 못하면 선택한 거래 구분을 유지하고 재요청 없이 요약을 복구한다', async ({ investor }) => {
  await investor.hasTradeSummaryError()

  await investor.canRestoreSummaryWithoutRerun('매도', '4거래일 중 변동 없음 1일')
})

test('표시 통화를 바꾸면 재계산 없이 평가액과 거래 내역을 같은 환율로 환산한다', async ({ investor }) => {
  await investor.hasResult()


  await investor.canDisplayDollars('1250', '8,300달러', '64달러', '8,000달러')
})
