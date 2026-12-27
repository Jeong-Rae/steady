import { mapValues } from 'es-toolkit'
import { lazy, useState } from 'react'
import { createPortal } from 'react-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { overlay } from 'overlay-kit'
import { Suspense } from '@suspensive/react'
import { SegmentedControl } from '~/SegmentedControl'
import { Button } from '~/Button'
import { Select } from '~/Select'
import { modes } from '../equity'
import type { Result } from '../../result'

const Chart = lazy(() => import('../Chart'))

const shapes = {
  range: 'M3 11h3v7H3z M10 6h3v6h-3z M17 3h3v5h-3z',
  candle: 'M7 2v4m0 10v5M4 6h6v10H4z M17 4v5m0 5v5m-3-10h6v5h-6z',
  area: 'M2 19V14L8 8l5 4 8-9v16z',
  baseline: 'M2 12h3m5 0h4m5 0h3M2 6l6 12 8-14 6 13',
}

const icons = mapValues(shapes, (path, mode) => (
  <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none">
    <path
      d={path}
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinejoin="round"
      strokeLinecap="round"
      fill={mode === 'area' ? 'currentColor' : 'none'}
      fillOpacity="0.18"
    />
  </svg>
))

export function ChartTabs({ result, initial }: { result: Result; initial: number }) {
  const [mode, setMode] = useState<keyof typeof modes>('area')
  const [metric, setMetric] = useState('equity')
  const [target, setTarget] = useState<HTMLDivElement | null>(null)
  const [cursor, setCursor] = useState<number>()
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
      <Suspense fallback={<div className="chart" aria-busy="true" />}>
        <SegmentedControl.Content value="equity">
          <Chart mode={mode} result={result} initial={initial} cursor={cursor} setCursor={setCursor} />
        </SegmentedControl.Content>
        <SegmentedControl.Content value="price">
          <Chart mode="price" result={result} initial={initial} cursor={cursor} setCursor={setCursor} />
        </SegmentedControl.Content>
      </Suspense>
      <small className="attribution">
        TradingView Lightweight Charts™ Copyright (с) 2025{' '}
        <a href="https://www.tradingview.com/">TradingView, Inc.</a>{' '}
        <a href="/lightweight-charts-LICENSE.txt">Apache 2.0</a>
      </small>
    </SegmentedControl>
  )

  return (
    <>
      <Button
        className="expand-chart"
        aria-haspopup="dialog"
        onClick={({ currentTarget }) => {
          overlay.open(({ isOpen, unmount }) => (
            <Dialog.Root open={isOpen} onOpenChange={unmount}>
              <Dialog.Portal>
                <Dialog.Overlay className="chart-overlay" />
                <Dialog.Content
                  className="panel performance-chart enlarged"
                  aria-describedby={undefined}
                  onCloseAutoFocus={event => {
                    event.preventDefault()
                    currentTarget.focus()
                  }}
                >
                  <div className="row">
                    <Dialog.Title>삼성전자</Dialog.Title>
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
      {target ? createPortal(tabs, target) : tabs}
    </>
  )
}
