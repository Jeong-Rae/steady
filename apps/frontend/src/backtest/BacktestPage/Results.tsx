import { BacktestError } from './BacktestError'
import styles from './Results.module.css'
import type { EditSettings } from '../recovery/types'
import { PerformanceChart, Valuation } from '../performance'
import { Trades, TradeSummary } from '../trades'
import type { Conditions } from '../conditions'
import type { Instrument } from '../instruments'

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
