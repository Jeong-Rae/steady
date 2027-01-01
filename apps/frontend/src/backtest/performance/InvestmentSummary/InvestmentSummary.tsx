import { FinalEquity } from '@/backtest/performance/InvestmentSummary/FinalEquity'
import { useMoneyFormats } from '@/backtest/displayCurrency'
import { InvestmentResultBoundary } from '@/backtest/run'
import type { InvestmentConditions } from '@/backtest/conditions'
import Decimal from 'decimal.js'
import type { ReactNode } from 'react'
import { Panel } from '@/backtest/Panel'
import { Money } from '@/backtest/Money'
import { Percentage } from '@/backtest/Percentage'
import { Text } from '@/s3d/Text'
import styles from '@/backtest/performance/InvestmentSummary/InvestmentSummary.module.css'
import { dateText, format } from '@/backtest/format'
import type { InvestmentResult } from '@/backtest/result'

type InvestmentSummaryProps = { className?: string; request: InvestmentConditions; pending: boolean }

export function InvestmentSummary({ className = '', request, pending }: InvestmentSummaryProps) {
  return (
    <Panel className={`${styles.summary} ${className}`} title="투자 결과 요약">
      <InvestmentResultBoundary
        request={request}
        pending={pending}
        placeholder={<InvestmentSummaryItems request={request} pending={pending} />}
      >
        {result => <InvestmentSummaryItems result={result} request={request} pending={pending} />}
      </InvestmentResultBoundary>
    </Panel>
  )
}

type InvestmentSummaryItemsProps = { result?: InvestmentResult; request: InvestmentConditions; pending: boolean }

function InvestmentSummaryItems({ result, pending, request }: InvestmentSummaryItemsProps) {
  const last = result?.series.at(-1)
  const principal = Number(last?.totalContributed ?? request.initialCash)
  const profit = result && new Decimal(result.finalEquity).minus(principal).toNumber()
  const money = useMoneyFormats(result?.currency ?? 'KRW')
  const assetLabel = pending ? '마감 자산' : '최종 자산'
  const direction = !profit ? 'flat' : profit > 0 ? 'up' : 'down'
  return (
    <dl className={request.recurringContribution && styles.recurring} aria-live="polite" aria-atomic="true">
      <InvestmentSummaryItem label="투자 손익" direction={direction}>
        <Money value={money.profit(profit)} unitClassName={styles.unit} />
      </InvestmentSummaryItem>
      <PeriodReturn ratio={result?.cumulativeReturn} direction={direction} />
      {result && !pending ? (
        <FinalEquity amount={result.finalEquity} from={result.currency} />
      ) : (
        <InvestmentSummaryItem className={styles.pendingAsset} label={pending && last ? dateText(last.candle.date) + ' 기준 자산' : assetLabel}>
          <Money value={money.equity(result && Number(result.finalEquity))} unitClassName={styles.unit} />
        </InvestmentSummaryItem>
      )}
      <MaxDrawdown depth={result?.maxDrawdown} />
      {request.recurringContribution && (
        <>
          <InvestmentSummaryItem label="누적 원금">
            <Money value={money.equity(last && principal)} unitClassName={styles.unit} />
          </InvestmentSummaryItem>
          <InvestmentSummaryItem label="보유 현금">
            <Money value={money.equity(last && Number(last.cash))} unitClassName={styles.unit} />
          </InvestmentSummaryItem>
        </>
      )}
    </dl>
  )
}

type InvestmentSummaryItemProps = { label: string; className?: string; direction?: Direction; children: ReactNode }

function InvestmentSummaryItem({ label, className, direction, children }: InvestmentSummaryItemProps) {
  return (
    <div className={className}>
      <Text as="dt" size="s" weight="medium">{label}</Text>
      <Text as="dd" size="xl" weight="bold" className={direction}>{children}</Text>
    </div>
  )
}

type Direction = 'up' | 'down' | 'flat'
type ReturnProps = { ratio: number | undefined; direction: Direction }
type DrawdownProps = { depth: number | undefined }

function PeriodReturn({ ratio, direction }: ReturnProps) {
  return (
    <InvestmentSummaryItem label="기간 수익률" direction={direction}>
      <Percentage ratio={ratio} format={format.returnRate} />
    </InvestmentSummaryItem>
  )
}

function MaxDrawdown({ depth }: DrawdownProps) {
  const ratio = depth == null ? undefined : -depth
  return (
    <InvestmentSummaryItem label="최고점 대비 최대 하락률" direction={depth ? 'down' : 'flat'}>
      <Percentage ratio={ratio} format={format.drawdown} />
    </InvestmentSummaryItem>
  )
}
