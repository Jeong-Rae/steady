import { useState } from 'react'
import type { Conditions } from '@/backtest/conditions'
import { BacktestResult } from '@/backtest/run'
import { ResultSection } from '@/s3d/ResultSection'
import { Panel } from '@/backtest/Panel'
import { SegmentedControl } from '@/s3d/SegmentedControl'
import type { Result } from '@/backtest/result'
import { filters, type TradeFilter } from '@/backtest/trades/filters'
import { TradeList } from '@/backtest/trades/TradeList'
import styles from '@/backtest/trades/Trades.module.css'

type TradesProps = { request: Conditions; pending: boolean }

export function Trades({ request, pending }: TradesProps) {
  const [side, setSide] = useState('ALL')
  const filter = filters.find(item => item.value === side) ?? filters[0]

  return (
    <Panel className={styles.trades} title="거래 내역">
      <SegmentedControl size="large" aria-label="거래 구분" value={side} onChange={setSide}>
        {filters.map(({ value, label }) => (
          <SegmentedControl.Item key={value} value={value}>{label}</SegmentedControl.Item>
        ))}
      </SegmentedControl>
      <div className={styles.results}>
        <BacktestResult
          request={request}
          pending={pending}
          errorFallback={() => <EmptyTrades title="백테스트가 완료되면 거래 내역이 표시돼요." />}
        >
          {result => <FilteredTrades key={side} result={result} pending={pending} filter={filter} />}
        </BacktestResult>
      </div>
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
