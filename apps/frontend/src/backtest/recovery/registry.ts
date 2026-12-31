import type { Conditions } from '@/backtest/conditions'
import { actions, type BacktestFailure } from '@/backtest/failure'
import { movingAverageWarmup } from '@/backtest/recovery/movingAverage'
import type { Notice } from '@/backtest/recovery/types'

type Strategy = Conditions['strategy']
type Policies = {
  [K in Strategy]: Record<string, (request: Conditions & { strategy: K }, failure: BacktestFailure) => Notice | undefined>
}

const policies: Policies = {
  SMA_CROSSOVER: { INSUFFICIENT_WARMUP: movingAverageWarmup },
  BUY_AND_HOLD: {},
}

export function recoveryNotice<K extends Strategy>(request: Conditions & { strategy: K }, failure: BacktestFailure): Notice {
  const rules = policies[request.strategy]
  const { code } = failure
  if (code && Object.hasOwn(rules, code)) {
    const notice = rules[code](request, failure)
    if (notice) return notice
  }

  return {
    title: '백테스트를 완료하지 못했어요.',
    reason: failure.message,
    choices: [{ explanation: failure.guidance, command: actions[failure.action] }],
  }
}
