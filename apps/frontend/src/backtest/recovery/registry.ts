import type { InvestmentConditions } from '@/backtest/conditions'
import { actions, type InvestmentCalculationFailure } from '@/backtest/failure'
import { movingAverageWarmup } from '@/backtest/recovery/movingAverage'
import type { Notice } from '@/backtest/recovery/types'

type Strategy = InvestmentConditions['strategy']
type Policies = {
  [K in Strategy]: Record<string, (request: InvestmentConditions & { strategy: K }, failure: InvestmentCalculationFailure) => Notice | undefined>
}

const policies: Policies = {
  SMA_CROSSOVER: { INSUFFICIENT_WARMUP: movingAverageWarmup },
  BUY_AND_HOLD: {},
}

export function recoveryNotice<K extends Strategy>(request: InvestmentConditions & { strategy: K }, failure: InvestmentCalculationFailure): Notice {
  const rules = policies[request.strategy]
  const { code } = failure
  if (code && Object.hasOwn(rules, code)) {
    const notice = rules[code](request, failure)
    if (notice) return notice
  }

  return {
    title: '투자 결과를 받지 못했어요.',
    reason: failure.message,
    choices: [{ explanation: failure.guidance, command: actions[failure.action] }],
  }
}
