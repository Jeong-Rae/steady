import { dailyProfit } from '../../daily'
import { mapValues } from 'es-toolkit'
import { lazy, useMemo, useState } from 'react'
import { createPortal } from 'react-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { overlay } from 'overlay-kit'
import { Suspense } from '@suspensive/react'
import * as Tabs from '~/Tabs'
import { Button } from '~/Button'
import { Select } from '~/Select'
import { ValueRange } from '../../ValueRange'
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
  const ranges = useMemo(() => {
    const assets = result.series.map(day => day.equity)
    const profits = assets.map((_, index) => dailyProfit(result.series, index, initial))
    return {
      assets: { min: Math.min(...assets), max: Math.max(...assets) },
      profits: { min: Math.min(...profits), max: Math.max(...profits) },
    }
  }, [result, initial])
  const last = result.series.length - 1
  const index = Math.min(cursor ?? last, last)
  const tabs = (
    <Tabs.Root className="chart-area" value={metric} onValueChange={setMetric}>
      <div className="value-ranges">
        <ValueRange label="자산 범위" range={{ ...ranges.assets, value: result.series[index].equity }} />
        <ValueRange label="일일 손익 범위" signed range={{ ...ranges.profits, value: dailyProfit(result.series, index, initial) }} />
      </div>
      <div className="row chart-head">
        <Tabs.List aria-label="차트 선택">
          <Tabs.Trigger value="equity">자산 추이</Tabs.Trigger>
          <Tabs.Trigger value="price">주가</Tabs.Trigger>
        </Tabs.List>
        {metric === 'equity' && (
          <Select label="차트 모양" value={mode} options={modes} icons={icons} onChange={setMode} />
        )}
      </div>
      <Suspense fallback={<div className="chart" aria-busy="true" />}>
        <Tabs.Content value="equity">
          <Chart mode={mode} result={result} initial={initial} cursor={cursor} setCursor={setCursor} />
        </Tabs.Content>
        <Tabs.Content value="price">
          <Chart mode="price" result={result} initial={initial} cursor={cursor} setCursor={setCursor} />
        </Tabs.Content>
      </Suspense>
      <small className="attribution">
        TradingView Lightweight Charts™ Copyright (с) 2025{' '}
        <a href="https://www.tradingview.com/">TradingView, Inc.</a>{' '}
        <a href="/lightweight-charts-LICENSE.txt">Apache 2.0</a>
      </small>
    </Tabs.Root>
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
