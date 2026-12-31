import { FailureNotice } from '../../FailureNotice'
import { restoreFocus } from '../../dialog'
import dialogStyles from '../../dialog.module.css'
import styles from './ChartPanel.module.css'
import { Panel } from '../../Panel'
import { portalContainer } from '~/portalContainer'
import { chartIcons } from './chartIcons'
import { lazy, useState, type MouseEvent, type ReactNode, type Ref } from 'react'
import { createPortal } from 'react-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { overlay } from 'overlay-kit'
import { Delay, ErrorBoundary, Suspense } from '@suspensive/react'
import { SegmentedControl } from '~/SegmentedControl'
import { Button } from '~/Button'
import { Select } from '~/Select'
import { modes } from '../equity'
import type { Conditions } from '../../conditions'
import type { BacktestFailure } from '../../failure'
import { BacktestResult } from '../../run'

const Chart = lazy(() => import('../Chart'))

const descriptions = {
  range: '직전 거래일과 자산을 비교해요. 막대 길이가 하루 손익을 나타내요.',
  candle: '몸통은 시작·마감 평가액을, 꼬리는 최고·최저를 나타내요.',
  area: '매일 장 마감 평가액을 연결했어요. 자산의 흐름을 볼 수 있어요.',
  baseline: '평가액이 초기 투자금보다 높았던 기간과 낮았던 기간을 보여 줘요.',
}

type ChartPanelProps = {
  request: Conditions
  cursor: number | undefined
  onCursorChange: (index: number) => void
  indicators: ReactNode
  instrumentName: string
  pending: boolean
  errorFallback: (error: BacktestFailure) => ReactNode
}

export function ChartPanel({ indicators, instrumentName, pending, errorFallback, ...chart }: ChartPanelProps) {
  const [mode, setMode] = useState<keyof typeof modes>('area')
  const [metric, setMetric] = useState('equity')
  const [chartTarget, setChartTarget] = useState<HTMLDivElement | null>(null)
  const [rangeTarget, setRangeTarget] = useState<HTMLDivElement | null>(null)

  function expandChart({ currentTarget }: MouseEvent<HTMLButtonElement>) {
    overlay.open(({ isOpen, unmount }) => (
      <ExpandedChartDialog
        open={isOpen}
        onClose={unmount}
        trigger={currentTarget}
        chartRef={setChartTarget}
        rangeRef={setRangeTarget}
        instrumentName={instrumentName}
      />
    ))
  }

  const chartArea = (
    <div className={styles['chart-area']}>
      <div className={`row ${styles['chart-head']}`}>
        <SegmentedControl aria-label="차트 선택" value={metric} onChange={setMetric}>
          <SegmentedControl.Item value="equity">자산 추이</SegmentedControl.Item>
          <SegmentedControl.Item value="price">주가</SegmentedControl.Item>
        </SegmentedControl>
        {metric === 'equity' && (
          <Select
            label="차트 모양"
            value={mode}
            options={modes}
            icons={chartIcons}
            descriptions={descriptions}
            onChange={setMode}
          />
        )}
      </div>
      <div className={styles.plot} data-mode={metric === 'price' ? 'price' : mode}>
        <BacktestResult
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
                  mode={metric === 'price' ? 'price' : mode}
                  cursor={chart.cursor}
                  onCursorChange={chart.onCursorChange}
                />
              </Suspense>
            </ErrorBoundary>
          )}
        </BacktestResult>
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
      actions={<Button aria-haspopup="dialog" onClick={expandChart}>차트 확대</Button>}
    >
      {rangeTarget && createPortal(indicators, rangeTarget)}
      {chartTarget ? createPortal(chartArea, chartTarget) : chartArea}
    </Panel>
  )
}

function CalculationPending() {
  return (
    <div className={styles.chart} aria-busy="true">
      <Delay ms={150}>
        <output className={styles.message}>백테스트 결과를 계산하고 있어요.</output>
      </Delay>
    </div>
  )
}

function ChartError() {
  return (
    <div className={styles.chart}>
      <FailureNotice
        title="차트를 표시할 수 없어요."
        description={<>새로고침하면 <strong>백테스트 설정이 초기화돼요.</strong></>}
        action={<Button variant="weak" onClick={() => window.location.reload()}>새로고침</Button>}
      />
    </div>
  )
}

type ExpandedChartDialogProps = {
  instrumentName: string
  open: boolean
  onClose: () => void
  trigger: HTMLButtonElement
  chartRef: Ref<HTMLDivElement>
  rangeRef: Ref<HTMLDivElement>
}

function ExpandedChartDialog({ open, onClose, trigger, chartRef, rangeRef, instrumentName }: ExpandedChartDialogProps) {
  return (
    <Dialog.Root open={open} onOpenChange={onClose}>
      <Dialog.Portal container={portalContainer(trigger)}>
        <Dialog.Overlay className={dialogStyles.overlay} />
        <Dialog.Content
          className={`panel ${styles['performance-chart']} ${styles.enlarged}`}
          aria-describedby={undefined}
          onCloseAutoFocus={restoreFocus(trigger)}
        >
          <div className={`row ${styles['chart-title']}`}>
            <Dialog.Title>{instrumentName}</Dialog.Title>
            <div className={styles['value-ranges']} ref={rangeRef} />
            <Dialog.Close asChild>
              <Button>차트 축소</Button>
            </Dialog.Close>
          </div>
          <div className={styles['chart-area']} ref={chartRef} />
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
