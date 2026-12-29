import { Panel } from '../Panel'
import { ScrollArea } from '~/ScrollArea'
import { SegmentedControl } from '~/SegmentedControl'
import type { Fill } from '../result'
import { filters, type TradeFilter } from './filters'
import { TradeList } from './TradeList'
import styles from './Trades.module.css'

type TradesProps = { fills: Fill[] | undefined; pending: boolean }

export function Trades({ fills, pending }: TradesProps) {
  return (
    <Panel className={styles.trades} title="거래 내역" actions={<small>분할 반영</small>}>
      <SegmentedControl defaultValue="ALL" className={styles.tabs}>
        <SegmentedControl.List aria-label="거래 구분">
          {filters.map(({ value, label }) => (
            <SegmentedControl.Item key={value} value={value}>{label}</SegmentedControl.Item>
          ))}
        </SegmentedControl.List>
        {filters.map(filter => (
          <SegmentedControl.Content key={filter.value} value={filter.value}>
            <FilteredTrades fills={fills} pending={pending} filter={filter} />
          </SegmentedControl.Content>
        ))}
      </SegmentedControl>
    </Panel>
  )
}

function FilteredTrades({ fills, pending, filter }: TradesProps & { filter: TradeFilter }) {
  if (!fills) return null

  const rows = filter.value === 'ALL' ? fills : fills.filter(fill => fill.side === filter.value)
  if (!rows.length) return <p className={styles.empty}>{pending ? '아직' : '이 기간에'} {filter.subject}가 없어요.</p>
  return (
    <ScrollArea label="거래 목록">
      <TradeList fills={rows} />
    </ScrollArea>
  )
}
