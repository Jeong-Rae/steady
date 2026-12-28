import { portalContainer } from '~/portalContainer'
import { mapValues } from 'es-toolkit'
import { lazy, useState, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { overlay } from 'overlay-kit'
import { ErrorBoundary, Suspense } from '@suspensive/react'
import { SegmentedControl } from '~/SegmentedControl'
import { Button } from '~/Button'
import { Select } from '~/Select'
import { modes } from '../equity'
import type { Result } from '../../result'

const Chart = lazy(() => import('../Chart'))

const up = 'var(--s3d-comp-chart-up-stroke)'
const down = 'var(--s3d-comp-chart-down-stroke)'
const line = 'var(--s3d-comp-chart-line-stroke)'

const shapes = {
  range: (
    <g strokeWidth="4" strokeLinecap="butt">
      <path stroke={up} d="M4 16V8 M14 12V2" />
      <path stroke={down} d="M9 8V12" />
    </g>
  ),
  candle: (
    <>
      <path stroke={up} d="M4 7V16 M14 2V12" />
      <path stroke={down} d="M9 5V14" />
      <path stroke={up} strokeWidth="4" strokeLinecap="butt" d="M4 10V14 M14 4V10" />
      <path stroke={down} strokeWidth="4" strokeLinecap="butt" d="M9 7V12" />
    </>
  ),
  area: (
    <>
      <path fill={line} fillOpacity="0.25" d="M2 12L7 6L11 9L16 3V15H2Z" />
      <path stroke={line} d="M2 12L7 6L11 9L16 3" />
    </>
  ),
  baseline: (
    <>
      <path stroke="var(--s3d-comp-chart-label-fg)" strokeDasharray="2 2" d="M2 9H16" />
      <path stroke={down} d="M2 9L5 14L9 9" />
      <path stroke={up} d="M9 9L13 4L16 7" />
    </>
  ),
}

const icons = mapValues(shapes, shape => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="none"
    strokeWidth="1.6" strokeLinejoin="round" strokeLinecap="round">
    {shape}
  </svg>
))

type ChartTabsProps = {
  result: Result | undefined
  children: ReactNode
  initial: number
  cursor: number | undefined
  setCursor: (index: number) => void
  indicators: ReactNode
}

export function ChartTabs({ result, initial, cursor, setCursor, indicators, children }: ChartTabsProps) {
  const [mode, setMode] = useState<keyof typeof modes>('area')
  const [metric, setMetric] = useState('equity')
  const [target, setTarget] = useState<HTMLDivElement | null>(null)
  const [rangeTarget, setRangeTarget] = useState<HTMLDivElement | null>(null)
  const tabs = (
    <SegmentedControl className="chart-area" value={metric} onChange={setMetric}>
      <div className="row chart-head">
        <SegmentedControl.List aria-label="차트 선택">
          <SegmentedControl.Item value="equity">자산 추이</SegmentedControl.Item>
          <SegmentedControl.Item value="price">주가</SegmentedControl.Item>
        </SegmentedControl.List>
        {metric === 'equity' && (
          <Select label="차트 모양" value={mode} options={modes} icons={icons} onChange={setMode} />
        )}
      </div>
      <SegmentedControl.Content value={metric}>
        {result ? (
          <ErrorBoundary fallback={<div className="chart" role="alert">차트를 표시할 수 없어요.</div>}>
            <Suspense fallback={<div className="chart" aria-busy="true" />}>
              <Chart mode={metric === 'price' ? 'price' : mode} result={result}
                initial={initial} cursor={cursor} setCursor={setCursor} />
            </Suspense>
          </ErrorBoundary>
        ) : (
          <div className="chart">{children}</div>
        )}
      </SegmentedControl.Content>
      <small className="attribution">
        TradingView Lightweight Charts™ Copyright (с) 2025{' '}
        <a href="https://www.tradingview.com/">TradingView, Inc.</a>{' '}
        <a href="/lightweight-charts-LICENSE.txt">Apache 2.0</a>
      </small>
    </SegmentedControl>
  )

  const expand = (
    <Button
      aria-haspopup="dialog"
      onClick={({ currentTarget }) => {
        overlay.open(({ isOpen, unmount }) => (
          <Dialog.Root open={isOpen} onOpenChange={unmount}>
            <Dialog.Portal container={portalContainer(currentTarget)}>
              <Dialog.Overlay className="chart-overlay" />
              <Dialog.Content
                className="panel performance-chart enlarged"
                aria-describedby={undefined}
                onCloseAutoFocus={event => {
                  event.preventDefault()
                  currentTarget.focus()
                }}
              >
                <div className="row chart-title">
                  <Dialog.Title>삼성전자</Dialog.Title>
                  <div className="value-ranges" ref={setRangeTarget} />
                  <Dialog.Close asChild>
                    <Button>차트 축소</Button>
                  </Dialog.Close>
                </div>
                <div className="chart-area" ref={setTarget} />
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        ))
      }}
    >
      차트 확대
    </Button>
  )

  return (
    <>
      <div className="row">
        <h2>차트</h2>
        {expand}
      </div>
      {rangeTarget && createPortal(indicators, rangeTarget)}
      {target ? createPortal(tabs, target) : tabs}
    </>
  )
}
