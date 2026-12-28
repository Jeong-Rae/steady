import { Numeral } from '~/Numeral'
import { SegmentedControl } from '~/SegmentedControl'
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
      <SegmentedControl defaultValue="ALL" className="trade-list">
        <SegmentedControl.List aria-label="거래 구분">
          {filters.map(({ value, label }) => (
            <SegmentedControl.Item key={value} value={value}>{label}</SegmentedControl.Item>
          ))}
        </SegmentedControl.List>
        {filters.map(filter => (
          <SegmentedControl.Content key={filter.value} value={filter.value}>
            {fills && <TradeTable fills={fills} pending={pending} filter={filter} />}
          </SegmentedControl.Content>
        ))}
      </SegmentedControl>
    </section>
  )
}
