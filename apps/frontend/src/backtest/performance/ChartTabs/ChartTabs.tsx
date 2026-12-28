import { dailyProfit } from '../../daily'
import { portalContainer } from '~/portalContainer'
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
