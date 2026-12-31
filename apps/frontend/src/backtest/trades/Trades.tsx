import type { Conditions } from '../conditions'
import { BacktestResult } from '../run'
import { ResultSection } from '~/ResultSection'
import { Panel } from '../Panel'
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
        <SegmentedControl.List size="large" aria-label="거래 구분">
          {filters.map(({ value, label }) => (
            <SegmentedControl.Item key={value} value={value}>{label}</SegmentedControl.Item>
          ))}
        </SegmentedControl.List>
        {filters.map(filter => (
          <SegmentedControl.Content key={filter.value} value={filter.value}>
            <BacktestResult
              request={request}
              pending={pending}
              errorFallback={() => <EmptyTrades title="백테스트가 완료되면 거래 내역이 표시돼요." />}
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
  if (!rows.length) return <EmptyTrades title={`${pending ? '아직' : '이 기간에'} ${filter.subject}가 없어요.`} />
  return <TradeList fills={rows} currency={currency} />
}

function EmptyTrades({ title }: { title: string }) {
  return (
    <div className={styles.empty}>
      <ResultSection
        figure={
          <svg width="48" height="48" viewBox="0 0 48 48" fill="none">
            <rect x="7" y="7" width="29" height="36" rx="5" fill="currentColor" opacity=".1" transform="rotate(-9 21 25)" />
            <rect x="12" y="4" width="29" height="36" rx="5" fill="currentColor" opacity=".15" />
            <path d="M19 14h15M19 21h15M19 28h8" stroke="currentColor" strokeWidth="3" strokeLinecap="round" opacity=".5" />
          </svg>
        }
        title={title}
      />
    </div>
  )
}
