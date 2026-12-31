import emptyDocuments from '@/assets/status/empty-documents.svg'
import { Asset } from '@/s3d/Asset'
import { useState } from 'react'
import type { Conditions } from '@/backtest/conditions'
import { BacktestResult } from '@/backtest/run'
import { ResultSection } from '@/s3d/ResultSection'
import { Panel } from '@/backtest/Panel'
import { TradeFilterControl } from '@/backtest/trades/TradeFilterControl'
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
      <TradeFilterControl value={side} onChange={setSide} />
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
        figure={<Asset src={emptyDocuments} size={48} />}
        title={title}
      />
    </div>
  )
}
