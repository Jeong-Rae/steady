import { Panel } from '../Panel'
import { ScrollArea } from '~/ScrollArea'
import { SegmentedControl } from '~/SegmentedControl'
import type { Result } from '../result'
import { filters, type TradeFilter } from './filters'
import { TradeList } from './TradeList'
import styles from './Trades.module.css'

type TradesProps = { result: Result | undefined; pending: boolean }

export function Trades({ result, pending }: TradesProps) {
  return (
    <Panel className={styles.trades} title="거래 내역">
      <SegmentedControl defaultValue="ALL" className={styles.tabs}>
        <SegmentedControl.List aria-label="거래 구분">
          {filters.map(({ value, label }) => (
            <SegmentedControl.Item key={value} value={value}>{label}</SegmentedControl.Item>
          ))}
        </SegmentedControl.List>
        {filters.map(filter => (
          <SegmentedControl.Content key={filter.value} value={filter.value}>
            <FilteredTrades result={result} pending={pending} filter={filter} />
          </SegmentedControl.Content>
        ))}
      </SegmentedControl>
    </Panel>
  )
}

function FilteredTrades({ result, pending, filter }: TradesProps & { filter: TradeFilter }) {
  if (!result) return null
  const { fills, currency } = result

  const rows = filter.value === 'ALL' ? fills : fills.filter(fill => fill.side === filter.value)
  if (!rows.length) return <p className={styles.empty}>{pending ? '아직' : '이 기간에'} {filter.subject}가 없어요.</p>
  return (
    <ScrollArea label="거래 목록">
      <TradeList fills={rows} currency={currency} />
    </ScrollArea>
  )
}
