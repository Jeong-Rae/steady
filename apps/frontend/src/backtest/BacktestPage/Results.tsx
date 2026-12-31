import { BacktestError } from '@/backtest/BacktestPage/BacktestError'
import styles from '@/backtest/BacktestPage/Results.module.css'
import type { EditSettings } from '@/backtest/recovery/types'
import { PerformanceChart, Valuation } from '@/backtest/performance'
import { Trades, TradeSummary } from '@/backtest/trades'
import type { Conditions } from '@/backtest/conditions'
import type { Instrument } from '@/backtest/instruments'

type ResultsProps = {
  request: Conditions
  instruments: Instrument[]
  pending: boolean
  onRetry: () => void
  onEdit: EditSettings
}

export function Results({ request, instruments, pending, onRetry, onEdit }: ResultsProps) {
  return (
    <>
      <Valuation className={styles.valuation} request={request} pending={pending} />
      <PerformanceChart
        request={request}
        instruments={instruments}
        pending={pending}
        errorFallback={error => <BacktestError request={request} error={error} onRetry={onRetry} onEdit={onEdit} />}
      />
      <TradeSummary className={styles['trade-summary']} request={request} pending={pending} />
      <Trades request={request} pending={pending} />
    </>
  )
}
