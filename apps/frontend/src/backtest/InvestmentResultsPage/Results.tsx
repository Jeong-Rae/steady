import { InvestmentCalculationError } from '@/backtest/InvestmentResultsPage/InvestmentCalculationError'
import styles from '@/backtest/InvestmentResultsPage/Results.module.css'
import type { EditSettings } from '@/backtest/recovery/types'
import { PerformanceChart, InvestmentSummary } from '@/backtest/performance'
import { Trades, TradeSummary } from '@/backtest/trades'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { Instrument } from '@/backtest/instruments'

type ResultsProps = {
  request: InvestmentConditions
  instruments: Instrument[]
  pending: boolean
  onRetry: () => void
  onEdit: EditSettings
}

export function Results({ request, instruments, pending, onRetry, onEdit }: ResultsProps) {
  return (
    <>
      <InvestmentSummary className={styles.valuation} request={request} pending={pending} />
      <PerformanceChart
        request={request}
        instruments={instruments}
        pending={pending}
        errorFallback={error => <InvestmentCalculationError request={request} error={error} onRetry={onRetry} onEdit={onEdit} />}
      />
      <TradeSummary className={styles['trade-summary']} request={request} pending={pending} />
      <Trades request={request} pending={pending} />
    </>
  )
}
