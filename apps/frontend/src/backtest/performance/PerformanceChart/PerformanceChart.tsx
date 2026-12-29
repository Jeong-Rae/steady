import { Money } from '../../Money'
import { useMemo, useState, type ReactNode } from 'react'
import { dailyProfit } from '../../daily'
import { ValueRange } from '../../ValueRange'
import { Numeral } from '~/Numeral'
import { Text } from '~/Text'
import styles from './PerformanceChart.module.css'
import { ChartTabs } from '../ChartTabs'
import { strategies, type Conditions } from '../../conditions'
import { dateText, format } from '../../format'
import type { Result } from '../../result'

type PerformanceChartProps = { request: Conditions; result: Result | undefined; children: ReactNode }

export function PerformanceChart({ request, result, children }: PerformanceChartProps) {
  const initialCash = request.initialCash
  const [cursor, setCursor] = useState<number>()
  const ranges = useMemo(() => {
    if (!result) return
    const assets = result.series.map(day => day.equity)
    const profits = assets.map((_, index) => dailyProfit(result.series, index, initialCash))
    return {
      assets: { min: Math.min(...assets), max: Math.max(...assets) },
      profits: { min: Math.min(...profits), max: Math.max(...profits) },
    }
  }, [result, initialCash])
  const last = (result?.series.length ?? 0) - 1
  const index = Math.min(cursor ?? last, last)
  const indicators = (
    <>
      <ValueRange label="자산 범위" format={format.assetRange} range={result && ranges && { ...ranges.assets, value: result.series[index].equity }} />
      <ValueRange label="일일 손익 범위" format={format.dailyProfit} range={result && ranges && { ...ranges.profits, value: dailyProfit(result.series, index, initialCash) }} />
    </>
  )
  return (
    <>
      <section className={styles['instrument-header']} aria-label="종목 정보">
        <div>
          <h2>
            삼성전자 <Text as="small" size="xs" weight="medium"><Numeral>{request.symbol}</Numeral></Text>
          </h2>
          <section className={styles.criteria} aria-label="실행 조건">
            <Text as="div" size="xs" weight="medium">
              <Numeral>{dateText(request.start)}</Numeral> ~ <Numeral>{dateText(request.end)}</Numeral>
              {' · '}{strategies[request.strategy]}
              {request.shortPeriod ? (
                <>
                  {' '}<Numeral>{request.shortPeriod}</Numeral>일 / <Numeral>{request.longPeriod}</Numeral>일
                </>
              ) : null}
              {' · '}<Money value={request.initialCash} format={format.equity} />
            </Text>
          </section>
        </div>
        <div className={styles['value-ranges']}>{indicators}</div>
      </section>
      <ChartTabs result={result} initialCash={initialCash} cursor={cursor} onCursorChange={setCursor} indicators={indicators}>
        {children}
      </ChartTabs>
    </>
  )
}
