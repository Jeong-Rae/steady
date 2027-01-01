import emptyDocuments from '@/assets/status/empty-documents.svg'
import { Asset } from '@/s3d/Asset'
import { useState } from 'react'
import type { InvestmentConditions } from '@/backtest/conditions'
import { InvestmentResultBoundary } from '@/backtest/run'
import { ResultSection } from '@/s3d/ResultSection'
import { Panel } from '@/backtest/Panel'
import { TradeFilterControl } from '@/backtest/trades/TradeFilterControl'
import type { InvestmentResult } from '@/backtest/result'
import { filters, type TradeFilter } from '@/backtest/trades/filters'
import { TradeList } from '@/backtest/trades/TradeList'
import styles from '@/backtest/trades/Trades.module.css'

type TradesProps = { request: InvestmentConditions; pending: boolean }

export function Trades({ request, pending }: TradesProps) {
  const [side, setSide] = useState('ALL')
  const filter = filters.find(item => item.value === side) ?? filters[0]

  return (
    <Panel className={styles.trades} title="거래 내역">
      <TradeFilterControl value={side} onChange={setSide} />
      <div className={styles.results}>
        <InvestmentResultBoundary
          request={request}
          pending={pending}
          errorFallback={() => <EmptyTrades title="투자 결과를 받으면 거래 내역을 볼 수 있어요." />}
        >
          {result => <FilteredTrades key={side} result={result} pending={pending} filter={filter} />}
        </InvestmentResultBoundary>
      </div>
    </Panel>
  )
}

function FilteredTrades({ result, pending, filter }: { result: InvestmentResult; pending: boolean; filter: TradeFilter }) {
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
