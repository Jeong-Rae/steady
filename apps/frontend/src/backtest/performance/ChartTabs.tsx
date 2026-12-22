import * as Tabs from '~/Tabs'
import { Chart } from './Chart'
import type { Point } from '../model'

export function ChartTabs({ series, initial }: { series: Point[]; initial: number }) {
  return (
    <Tabs.Root className="chart-area" defaultValue="equity">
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
}
