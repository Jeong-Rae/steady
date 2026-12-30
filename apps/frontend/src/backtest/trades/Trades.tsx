import type { Conditions } from '../conditions'
import { BacktestResult } from '../run'
import { ResultSection } from '~/ResultSection'
import { Panel } from '../Panel'
import { ScrollArea } from '~/ScrollArea'
import { SegmentedControl } from '~/SegmentedControl'
import type { Result } from '../result'
import { filters, type TradeFilter } from './filters'
import { TradeList } from './TradeList'
import styles from './Trades.module.css'

type TradesProps = { request: Conditions; pending: boolean }

export function Trades({ request, pending }: TradesProps) {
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
            <BacktestResult
              request={request}
              pending={pending}
              errorFallback={() => <ResultSection title="거래 내역을 불러오지 못했어요." />}
            >
              {result => <FilteredTrades result={result} pending={pending} filter={filter} />}
            </BacktestResult>
          </SegmentedControl.Content>
        ))}
      </SegmentedControl>
    </Panel>
  )
}

function FilteredTrades({ result, pending, filter }: { result: Result; pending: boolean; filter: TradeFilter }) {
  const { fills, currency } = result

  const rows = filter.value === 'ALL' ? fills : fills.filter(fill => fill.side === filter.value)
  if (!rows.length) return <ResultSection title={`${pending ? '아직' : '이 기간에'} ${filter.subject}가 없어요.`} />
  return (
    <ScrollArea label="거래 목록">
      <TradeList fills={rows} currency={currency} />
    </ScrollArea>
  )
}
