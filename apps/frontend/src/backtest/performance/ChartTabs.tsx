import { lazy, useState } from 'react'
import { Suspense } from '@suspensive/react'
import * as Tabs from '~/Tabs'
import { Button } from '~/Button'
import { modes } from './equity'
import type { Result } from '../model'

const Chart = lazy(() => import('./Chart'))

export function ChartTabs({ result, initial }: { result: Result; initial: number }) {
  const [mode, setMode] = useState<keyof typeof modes>('range')
  return (
    <Tabs.Root defaultValue="equity">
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
          <Chart mode={mode} result={result} initial={initial} />
        </Tabs.Content>
        <Tabs.Content value="price">
          <Chart mode="price" result={result} initial={initial} />
        </Tabs.Content>
      </Suspense>
      <small className="attribution">
        TradingView Lightweight Charts™ Copyright (с) 2025{' '}
        <a href="https://www.tradingview.com/">TradingView, Inc.</a>{' '}
        <a href="/lightweight-charts-LICENSE.txt">Apache 2.0</a>
      </small>
    </Tabs.Root>
  )
}
