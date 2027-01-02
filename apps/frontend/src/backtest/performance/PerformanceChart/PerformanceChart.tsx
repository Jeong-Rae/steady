import { useMoneyFormats } from '@/backtest/displayCurrency'
import { InvestmentResultBoundary, InstrumentSelect } from '@/backtest/run'
import { PanelBoundary } from '@/backtest/Panel/PanelBoundary'
import type { InvestmentCalculationFailure } from '@/backtest/failure'
import { useMemo, useState, type ReactNode } from 'react'
import { dailyProfit } from '@/backtest/daily'
import { ValueRange } from '@/backtest/ValueRange'
import styles from '@/backtest/performance/PerformanceChart/PerformanceChart.module.css'
import { chartRanges } from '@/backtest/performance/equity'
import { ChartPanel } from '@/backtest/performance/ChartPanel'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { Instrument } from '@/backtest/instruments'
import type { InvestmentResult } from '@/backtest/result'

type PerformanceChartProps = {
  requestKey: string
  onCalculate: (value: InvestmentConditions) => void
  request: InvestmentConditions
  instruments: Instrument[]
  pending: boolean
  errorFallback: (error: InvestmentCalculationFailure) => ReactNode
}

export function PerformanceChart({ requestKey, onCalculate, request, instruments, pending, errorFallback }: PerformanceChartProps) {
  const initialCash = request.initialCash
  const instrument = instruments.find(item => item.symbol === request.symbol)
  const name = instrument?.name ?? request.symbol
  const [cursor, setCursor] = useState<number>()
  const [previousRequest, setPreviousRequest] = useState(requestKey)
  if (previousRequest !== requestKey) {
    setPreviousRequest(requestKey)
    setCursor(undefined)
  }
  const indicators = (
    <PanelBoundary key={requestKey}>
      <InvestmentResultBoundary
        request={request}
        pending={pending}
        placeholder={<Indicators initialCash={initialCash} cursor={cursor} />}
      >
        {result => <Indicators result={result} initialCash={initialCash} cursor={cursor} />}
      </InvestmentResultBoundary>
    </PanelBoundary>
  )
  return (
    <>
      <section className={styles['instrument-header']} aria-label="종목 정보">
        <div>
          <InstrumentSelect instruments={instruments} submitted={request.symbol} resultName={name} onCalculate={onCalculate} />
        </div>
        <div className={styles['value-ranges']}>{indicators}</div>
      </section>
      <ChartPanel
        key={requestKey}
        instrumentName={name}
        request={request}
        pending={pending}
        errorFallback={errorFallback}
        cursor={cursor}
        onCursorChange={setCursor}
        indicators={indicators}
      />
    </>
  )
}

type IndicatorProps = {
  result?: InvestmentResult
  initialCash: number
  cursor: number | undefined
}

function Indicators({ result, initialCash, cursor }: IndicatorProps) {
  const money = useMoneyFormats(result)
  const ranges = useMemo(() => result && chartRanges(result.series, initialCash), [result, initialCash])
  const last = (result?.series.length ?? 0) - 1
  const index = Math.min(cursor ?? last, last)
  return (
    <>
      <ValueRange label="자산 범위" formatValue={money.assetRange} range={result && ranges && { ...ranges.assets, value: Number(result.series[index].equity) }} />
      <ValueRange label="매일 손익 범위" formatValue={money.dailyProfit} range={result && ranges && { ...ranges.profits, value: dailyProfit(result.series, index, initialCash).toNumber() }} />
    </>
  )
}
