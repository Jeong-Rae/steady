import { useMoneyFormats } from '../../displayCurrency'
import { BacktestResult } from '../../run'
import { PanelBoundary } from '../../Panel/PanelBoundary'
import type { BacktestFailure } from '../../failure'
import { Money } from '../../Money'
import { useMemo, useState, type ReactNode } from 'react'
import { dailyProfit } from '../../daily'
import { ValueRange } from '../../ValueRange'
import { Numeral } from '~/Numeral'
import { Text } from '~/Text'
import styles from './PerformanceChart.module.css'
import { chartRanges } from '../equity'
import { ChartTabs } from '../ChartTabs'
import { strategies, type Conditions } from '../../conditions'
import type { Instrument } from '../../instruments'
import { dateText } from '../../format'
import type { Currency, Result } from '../../result'

type PerformanceChartProps = {
  currencyControls: ReactNode
  request: Conditions
  instrument: Instrument | undefined
  resultCurrency: Currency | undefined
  pending: boolean
  errorFallback: (error: BacktestFailure) => ReactNode
}

export function PerformanceChart({ currencyControls, request, instrument, resultCurrency, pending, errorFallback }: PerformanceChartProps) {
  const initialCash = request.initialCash
  const name = instrument?.name ?? request.symbol
  const currency = instrument?.currency ?? resultCurrency
  const money = useMoneyFormats(currency ?? 'KRW')
  const [cursor, setCursor] = useState<number>()
  const indicators = (
    <PanelBoundary>
      <BacktestResult
        request={request}
        pending={pending}
        placeholder={<Indicators initialCash={initialCash} cursor={cursor} />}
      >
        {result => <Indicators result={result} initialCash={initialCash} cursor={cursor} />}
      </BacktestResult>
    </PanelBoundary>
  )
  return (
    <>
      <section className={styles['instrument-header']} aria-label="종목 정보">
        <div>
          <h2>
            {name} <Text as="small" size="xs" weight="medium"><Numeral>{request.symbol}</Numeral></Text>
          </h2>
          <section className={styles.criteria} aria-label="실행 조건">
            <Text as="div" size="xs" weight="medium">
              <Numeral>{dateText(request.start)}</Numeral> ~ <Numeral>{dateText(request.end)}</Numeral>
              {' · '}{strategies[request.strategy]}
              {request.strategy === 'SMA_CROSSOVER' ? (
                <>
                  {' '}<Numeral>{request.shortPeriod}</Numeral>일 / <Numeral>{request.longPeriod}</Numeral>일
                </>
              ) : null}
              {currency && <> {' · '}<Money value={request.initialCash} format={money.equity} /></>}
            </Text>
          </section>
          {currencyControls}
        </div>
        <div className={styles['value-ranges']}>{indicators}</div>
      </section>
      <ChartTabs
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
  result?: Result
  initialCash: number
  cursor: number | undefined
}

function Indicators({ result, initialCash, cursor }: IndicatorProps) {
  const money = useMoneyFormats(result?.currency ?? 'KRW')
  const ranges = useMemo(() => result && chartRanges(result.series, initialCash), [result, initialCash])
  const last = (result?.series.length ?? 0) - 1
  const index = Math.min(cursor ?? last, last)
  return (
    <>
      <ValueRange label="자산 범위" format={money.assetRange} range={result && ranges && { ...ranges.assets, value: Number(result.series[index].equity) }} />
      <ValueRange label="일일 손익 범위" format={money.dailyProfit} range={result && ranges && { ...ranges.profits, value: dailyProfit(result.series, index, initialCash).toNumber() }} />
    </>
  )
}
