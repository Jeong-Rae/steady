import { defaults } from '@tests/backtestFixture'
import type { InvestmentConditions } from '@/backtest/conditions'

export const invalidRequests = {
  // @ts-expect-error 이동평균선 교차에는 두 기간이 모두 필요하다
  missingPeriod: { ...defaults, strategy: 'SMA_CROSSOVER', shortPeriod: undefined },
  // @ts-expect-error 매수 후 보유에는 이동평균 기간을 전송할 수 없다
  extraPeriod: { ...defaults, strategy: 'BUY_AND_HOLD', longPeriod: 20 },
} satisfies Record<string, InvestmentConditions>
