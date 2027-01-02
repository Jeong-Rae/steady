import { expect, test } from 'vitest'
import { result } from '@tests/backtestFixture'
import { investmentBreakdown } from '@/backtest/performance/InvestmentSummary/investmentBreakdown'

test('다른 가격으로 매수한 주식의 일부를 팔면 평균 매입 단가로 실현 손익과 평가 손익을 나눈다', () => {
  const data = investmentBreakdown({
    ...result,
    fills: [
      { date: '2025-01-02', side: 'BUY', price: '100', quantity: 2 },
      { date: '2025-01-03', side: 'BUY', price: '160', quantity: 1 },
      { date: '2025-01-06', side: 'SELL', price: '150', quantity: 1 },
    ],
    series: [{ ...result.series[3], equity: '490', cash: '290', totalContributed: '500' }],
    finalEquity: '490',
  }, 400)

  expect(data).toMatchObject({ principal: 500, profit: -10, realized: 30, unrealized: -40 })
})

test('첫 납입 전에는 실현 손익과 평가 손익이 모두 0이다', () => {
  const data = investmentBreakdown({ ...result, series: [], fills: [], finalEquity: '0' }, 0)
  expect(data).toMatchObject({ realized: 0, unrealized: 0 })
})

test('납입금을 제외한 매일 손익으로 최장 구간을 찾고 보합이면 연속 기록을 끊는다', () => {
  const series = [80, 90, 89, 188, 187, 187, 190, 195, 194].map((equity, index) => ({
    candle: result.series[0].candle, equity: String(equity), totalContributed: index < 3 ? '100' : '200',
  }))
  const data = investmentBreakdown({ ...result, series, fills: [], finalEquity: '194' }, 100)

  expect(data.decline).toEqual({ days: 3, start: 2, end: 4, total: -3 })
  expect(data.rise).toEqual({ days: 2, start: 6, end: 7, total: 8 })
})
