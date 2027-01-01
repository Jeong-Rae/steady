import { expect, test } from 'vitest'
import { InvestmentCalculationFailure } from '@/backtest/failure'
import { recoveryNotice } from '@/backtest/recovery/registry'
import { defaults } from '@tests/backtestFixture'

function warmup(availableDays: number, earliestStart?: string) {
  return new InvestmentCalculationFailure('일봉 부족', 'DELAY_START', '시작일을 조정해 주세요.', 'INSUFFICIENT_WARMUP', {
    availableDays, earliestStart,
  })
}

test.each([0, 5])('일봉이 %i개이면 단기 5일을 유지할 수 없어 시작일과 전략 변경을 제안한다', availableDays => {
  const notice = recoveryNotice(defaults, warmup(availableDays, '2025-02-01'))
  expect(notice.choices.map(choice => choice.command)).toEqual([
    { kind: 'suggest', field: 'start', value: '2025-02-01', label: '시작일 수정' },
    { kind: 'edit', field: 'strategy', label: '투자 전략 변경' },
  ])
})

test.each([undefined, '2025-01-01', '2026-01-01'])('추천일이 %s이고 일봉이 6개이면 장기 6일만 제안한다', date => {
  const notice = recoveryNotice(defaults, warmup(6, date))
  expect(notice.choices.map(choice => choice.command)).toEqual([
    { kind: 'suggest', field: 'longPeriod', value: 6, label: '장기 이동평균 수정' },
  ])
})

test('추천일이 없고 장기 기간도 줄일 수 없으면 투자 기간과 전략 변경을 제안한다', () => {
  const notice = recoveryNotice(defaults, warmup(0))
  expect(notice.choices.map(choice => choice.command.label)).toEqual(['투자 기간 수정', '투자 전략 변경'])
})

test('같은 오류라도 매수 후 보유에는 이동평균 수정값을 적용하지 않는다', () => {
  const { symbol, start, end, initialCash } = defaults
  const notice = recoveryNotice({ symbol, start, end, initialCash, strategy: 'BUY_AND_HOLD' }, warmup(12))
  expect(notice.choices).toEqual([{
    explanation: '시작일을 조정해 주세요.',
    command: { kind: 'edit', field: 'start', label: '시작일 수정' },
  }])
})

test.each(['UNKNOWN', 'toString', '__proto__'])('등록되지 않은 %s 오류는 공통 안내를 사용한다', code => {
  const failure = new InvestmentCalculationFailure('연결 실패', 'RETRY', '잠시 후 다시 시도해 주세요.', code)
  expect(recoveryNotice(defaults, failure).choices).toEqual([{
    explanation: failure.guidance,
    command: { kind: 'retry', label: '다시 시도' },
  }])
})
