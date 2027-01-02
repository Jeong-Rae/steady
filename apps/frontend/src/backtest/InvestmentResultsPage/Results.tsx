import { InvestmentCalculationError } from '@/backtest/InvestmentResultsPage/InvestmentCalculationError'
import type { EditSettings } from '@/backtest/recovery/types'
import { PerformanceChart, InvestmentSummary } from '@/backtest/performance'
import { Trades, TradeSummary } from '@/backtest/trades'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { Instrument } from '@/backtest/instruments'

type ResultsProps = {
  requestKey: string
  onCalculate: (value: InvestmentConditions) => void
  request: InvestmentConditions
  instruments: Instrument[]
  pending: boolean
  onRetry: () => void
  onEdit: EditSettings
}

export function Results({ requestKey, onCalculate, request, instruments, pending, onRetry, onEdit }: ResultsProps) {
  return (
    <>
      <InvestmentSummary key={'InvestmentSummary-' + requestKey} request={request} pending={pending} />
      <PerformanceChart
        requestKey={requestKey}
        onCalculate={onCalculate}
        request={request}
        instruments={instruments}
        pending={pending}
        errorFallback={error => <InvestmentCalculationError request={request} error={error} onRetry={onRetry} onEdit={onEdit} />}
      />
      <TradeSummary key={'TradeSummary-' + requestKey} request={request} pending={pending} />
      <Trades key={'Trades-' + requestKey} request={request} pending={pending} />
    </>
  )
}
