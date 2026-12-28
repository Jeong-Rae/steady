import { Numeral } from '~/Numeral'
import * as Tabs from '~/Tabs'
import type { Fill } from '../result'
import { filters } from './filters'
import { TradeTable } from './TradeTable'
import './Trades.css'

export function Trades({ fills, pending }: { fills: Fill[] | undefined; pending: boolean }) {
  return (
    <section className="panel trades" aria-label="거래 내역">
      <div className="row">
        <h2>
          거래 내역 {fills && <small><Numeral>{fills.length}</Numeral>건</small>}
        </h2>
      </div>
      <Tabs.Root defaultValue="ALL" className="trade-list">
        <Tabs.List aria-label="거래 구분">
          {filters.map(({ value, label }) => (
            <Tabs.Trigger key={value} value={value}>{label}</Tabs.Trigger>
          ))}
        </Tabs.List>
        {filters.map(filter => (
          <Tabs.Content key={filter.value} value={filter.value}>
            {fills && <TradeTable fills={fills} pending={pending} filter={filter} />}
          </Tabs.Content>
        ))}
      </Tabs.Root>
    </section>
  )
}
