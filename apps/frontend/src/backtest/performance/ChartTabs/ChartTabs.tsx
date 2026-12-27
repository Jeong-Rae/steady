import { lazy, useState } from 'react'
import { createPortal } from 'react-dom'
import * as Dialog from '@radix-ui/react-dialog'
import { overlay } from 'overlay-kit'
import { Suspense } from '@suspensive/react'
import * as Tabs from '~/Tabs'
import { Button } from '~/Button'
import { modes } from '../equity'
import type { Result } from '../../model'

const Chart = lazy(() => import('../Chart'))

export function ChartTabs({ result, initial }: { result: Result; initial: number }) {
  const [mode, setMode] = useState<keyof typeof modes>('range')
  const [metric, setMetric] = useState('equity')
  const [target, setTarget] = useState<HTMLDivElement | null>(null)
  const [cursor, setCursor] = useState<number>()
  const tabs = (
    <Tabs.Root className="chart-area" value={metric} onValueChange={setMetric}>
      <div className="row chart-head">
        <Tabs.List aria-label="차트 선택">
          <Tabs.Trigger value="equity">자산 추이</Tabs.Trigger>
          <Tabs.Trigger value="price">주가</Tabs.Trigger>
        </Tabs.List>
        <div className="chart-mode">
          {(Object.keys(modes) as (keyof typeof modes)[]).map((key) => (
            <Button key={key} appearance="soft" aria-pressed={mode === key} onClick={() => setMode(key)}>
              {modes[key]}
            </Button>
          ))}
        </div>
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
