import { useState } from 'react'
import * as Dialog from '@radix-ui/react-dialog'
import { Button } from '~/Button'
import * as Tabs from '~/Tabs'
import { Chart } from './Chart'
import type { Point } from '../model'

export function ChartTabs({ series, initial }: { series: Point[]; initial: number }) {
  const [expanded, setExpanded] = useState(false)
  const [metric, setMetric] = useState('equity')
  const tabs = (
    <Tabs.Root className="chart-area" value={metric} onValueChange={setMetric}>
      <div className="row chart-head">
        <Tabs.List aria-label="차트 선택">
          <Tabs.Trigger value="equity">자산 추이</Tabs.Trigger>
          <Tabs.Trigger value="price">주가</Tabs.Trigger>
        </Tabs.List>
        <div className="legend">
          <span>평가 자산</span>
          <span>초기 투자금</span>
        </div>
      </div>
      {(['equity', 'price'] as const).map((name) => (
        <Tabs.Content key={name} value={name}>
          <Chart metric={name} series={series} initial={initial} />
        </Tabs.Content>
      ))}
    </Tabs.Root>
  )

  return (
    <Dialog.Root open={expanded} onOpenChange={setExpanded}>
      <Dialog.Trigger asChild>
        <Button className="expand-chart">차트 확대</Button>
      </Dialog.Trigger>
      {!expanded && tabs}
      <Dialog.Portal>
        <Dialog.Overlay className="chart-overlay" />
        <Dialog.Content className="panel performance-chart enlarged" aria-describedby={undefined}>
          <div className="row">
            <Dialog.Title>삼성전자</Dialog.Title>
            <Dialog.Close asChild>
              <Button>차트 축소</Button>
            </Dialog.Close>
          </div>
          {tabs}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  )
}
