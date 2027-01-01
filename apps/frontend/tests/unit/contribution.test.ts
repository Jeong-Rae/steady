import { expect, test } from 'vitest'
import { createDraft, requestConditions } from '@/backtest/run/draft'
import { defaults } from '@tests/backtestFixture'

const samsung = {
  symbol: '005930', name: '삼성전자', currency: 'KRW',
  firstDate: '2016-12-29', lastDate: '2026-12-29',
} as const

test('달러 투자금과 월 납입액을 입력한 금액 그대로 제출한다', () => {
  const draft = createDraft(defaults, 'KRW')
  draft.setState({
    currency: 'USD', initialCash: 500,
    recurringContribution: { amount: 100, frequency: 'MONTHLY' },
  })


  const request = requestConditions(draft.getState(), samsung)


  expect(request).toEqual({ ...defaults, currency: 'USD', initialCash: 500, recurringContribution: { amount: 100, frequency: 'MONTHLY' } })
})
