import { expect, test } from 'vitest'
import { createDraft, requestConditions } from '@/backtest/run/draft'
import { defaults } from '@tests/backtestFixture'

const samsung = {
  symbol: '005930', name: '삼성전자', currency: 'KRW',
  firstDate: '2016-12-29', lastDate: '2026-12-29',
} as const

test('초기 투자금은 원화로 두고 달러로 입력한 월 납입액만 원화로 환산한다', () => {
  const draft = createDraft(defaults, 'KRW')
  draft.setState({
    currency: 'USD', rate: '1300',
    recurringContribution: { amount: 100, currency: 'USD', frequency: 'MONTHLY' },
  })


  const request = requestConditions(draft.getState(), samsung)


  expect(request).toEqual({ ...defaults, recurringContribution: { amount: 130000, frequency: 'MONTHLY' } })
})
