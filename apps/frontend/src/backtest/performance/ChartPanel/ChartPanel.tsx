import { ChartModeSelect, type ChartMode } from '@/backtest/performance/ChartPanel/ChartModeSelect'
import { ExpandChartButton } from '@/backtest/performance/ChartPanel/ExpandChartButton'
import { FailureNotice } from '@/backtest/FailureNotice'
import styles from '@/backtest/performance/ChartPanel/ChartPanel.module.css'
import { Panel } from '@/backtest/Panel'
import { lazy, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { Delay, ErrorBoundary, Suspense } from '@suspensive/react'
import { SegmentedControl } from '@/s3d/SegmentedControl'
import { Button } from '@/s3d/Button'
import type { InvestmentConditions } from '@/backtest/conditions'
import type { InvestmentCalculationFailure } from '@/backtest/failure'
import { InvestmentResultBoundary } from '@/backtest/run'

const Chart = lazy(() => import('@/backtest/performance/Chart'))

type ChartPanelProps = {
  request: InvestmentConditions
  cursor: number | undefined
  onCursorChange: (index: number) => void
  indicators: ReactNode
  instrumentName: string
  pending: boolean
  errorFallback: (error: InvestmentCalculationFailure) => ReactNode
}

export function ChartPanel({ indicators, instrumentName, pending, errorFallback, ...chart }: ChartPanelProps) {
  const [mode, setMode] = useState<ChartMode>('area')
  const [metric, setMetric] = useState('equity')
  const [chartTarget, setChartTarget] = useState<HTMLDivElement | null>(null)
  const [rangeTarget, setRangeTarget] = useState<HTMLDivElement | null>(null)

  const displayMode = metric === 'price' ? 'price' : mode
  const chartArea = (
    <div className={styles['chart-area']}>
      <div className={`row ${styles['chart-head']}`}>
        <ChartMetricControl value={metric} onChange={setMetric} />
        {metric === 'equity' && <ChartModeSelect value={mode} onChange={setMode} />}
      </div>
      <div className={styles.plot} data-mode={displayMode} data-recurring={!!chart.request.recurringContribution}>
        <InvestmentResultBoundary
          request={chart.request}
          pending={pending}
          placeholder={<CalculationPending />}
          errorFallback={error => <div className={styles.chart}>{errorFallback(error)}</div>}
        >
          {result => (
            <ErrorBoundary fallback={<ChartError />}>
              <Suspense fallback={<div className={styles.chart} aria-busy="true" />}>
                <Chart
                  result={result}
                  initialCash={chart.request.initialCash}
                  buyOnContribution={!!chart.request.recurringContribution && chart.request.strategy === 'BUY_AND_HOLD'}
                  mode={displayMode}
                  cursor={chart.cursor}
                  onCursorChange={chart.onCursorChange}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </InvestmentResultBoundary>
      </div>
      <small className={styles.attribution}>
        TradingView Lightweight Charts™ Copyright (с) 2025{' '}
        <a href="https://www.tradingview.com/">TradingView, Inc.</a>{' '}
        <a href="/lightweight-charts-LICENSE.txt">Apache 2.0</a>
      </small>
    </div>
  )

  return (
    <Panel
      className={styles['performance-chart']}
      title="차트"
      actions={
        <ExpandChartButton instrumentName={instrumentName} chartRef={setChartTarget} rangeRef={setRangeTarget} />
      }
    >
      {rangeTarget && createPortal(indicators, rangeTarget)}
      {chartTarget ? createPortal(chartArea, chartTarget) : chartArea}
    </Panel>
  )
}

function ChartMetricControl({ value, onChange }: { value: string; onChange: (metric: string) => void }) {
  return (
    <SegmentedControl aria-label="차트 선택" value={value} onChange={onChange}>
      <SegmentedControl.Item value="equity">자산 변화</SegmentedControl.Item>
      <SegmentedControl.Item value="price">주가</SegmentedControl.Item>
    </SegmentedControl>
  )
}

function CalculationPending() {
  return (
    <div className={styles.chart} aria-busy="true">
      <Delay ms={150}>
        <output className={styles.message}>투자 결과를 계산하고 있어요.</output>
      </Delay>
    </div>
  )
}

function ChartError() {
  return (
    <div className={styles.chart}>
      <FailureNotice
        title="차트를 표시할 수 없어요."
        description={<>새로고침하면 <strong>투자 조건이 초기화돼요.</strong></>}
        action={<ReloadButton />}
      />
    </div>
  )
}

function ReloadButton() {
  return <Button variant="weak" onClick={() => window.location.reload()}>새로고침</Button>
}
