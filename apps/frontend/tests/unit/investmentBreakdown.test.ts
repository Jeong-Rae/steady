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

  expect(data).toMatchObject({ principal: 500, profit: -10, stock: 200, cash: 290, realized: 30, unrealized: -40 })
})

test('첫 납입 전에는 주식과 현금 비중을 계산하지 않는다', () => {
  const data = investmentBreakdown({ ...result, series: [], fills: [], finalEquity: '0' }, 0)
  expect(data.stockShare).toBeUndefined()
})
