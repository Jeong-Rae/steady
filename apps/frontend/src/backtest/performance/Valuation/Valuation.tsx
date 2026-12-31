import { useMoneyFormats } from '@/backtest/displayCurrency'
import { BacktestResult } from '@/backtest/run'
import type { Conditions } from '@/backtest/conditions'
import Decimal from 'decimal.js'
import type { ReactNode } from 'react'
import { Panel } from '@/backtest/Panel'
import { Money } from '@/backtest/Money'
import { Percentage } from '@/backtest/Percentage'
import { Text } from '@/s3d/Text'
import styles from '@/backtest/performance/Valuation/Valuation.module.css'
import { format } from '@/backtest/format'
import type { Result } from '@/backtest/result'

type ValuationProps = { className?: string; request: Conditions; pending: boolean }

export function Valuation({ className = '', request, pending }: ValuationProps) {
  return (
    <Panel className={`${styles.summary} ${className}`} title="평가가치">
      <BacktestResult
        request={request}
        pending={pending}
        placeholder={<ValuationItems request={request} pending={pending} />}
      >
        {result => <ValuationItems result={result} request={request} pending={pending} />}
      </BacktestResult>
    </Panel>
  )
}

type ValuationItemsProps = { result?: Result; request: Conditions; pending: boolean }

function ValuationItems({ result, pending, request }: ValuationItemsProps) {
  const last = result?.series.at(-1)
  const principal = Number(last?.totalContributed ?? request.initialCash)
  const profit = result && new Decimal(result.finalEquity).minus(principal).toNumber()
  const money = useMoneyFormats(result?.currency ?? 'KRW')
  const direction = !profit ? 'flat' : profit > 0 ? 'up' : 'down'
  return (
    <dl className={request.recurringContribution && styles.recurring} aria-live="polite" aria-atomic="true">
      <ValuationItem label="투자 손익" direction={direction}>
        <Money value={money.profit(profit)} unitClassName={styles.unit} />
      </ValuationItem>
      <CumulativeReturn ratio={result?.cumulativeReturn} direction={direction} />
      <ValuationItem label={pending ? '현재 자산' : '최종 자산'}>
        <Money value={money.equity(result && Number(result.finalEquity))} unitClassName={styles.unit} />
      </ValuationItem>
      <MaxDrawdown depth={result?.maxDrawdown} />
      {request.recurringContribution && (
        <>
          <ValuationItem label="누적 원금">
            <Money value={money.equity(last && principal)} unitClassName={styles.unit} />
          </ValuationItem>
          <ValuationItem label="보유 현금">
            <Money value={money.equity(last && Number(last.cash))} unitClassName={styles.unit} />
          </ValuationItem>
        </>
      )}
    </dl>
  )
}

type ValuationItemProps = { label: string; direction?: Direction; children: ReactNode }

function ValuationItem({ label, direction, children }: ValuationItemProps) {
  return (
    <div>
      <Text as="dt" size="s" weight="medium">{label}</Text>
      <Text as="dd" size="xl" weight="bold" className={direction}>{children}</Text>
    </div>
  )
}

type Direction = 'up' | 'down' | 'flat'
type ReturnProps = { ratio: number | undefined; direction: Direction }
type DrawdownProps = { depth: number | undefined }

function CumulativeReturn({ ratio, direction }: ReturnProps) {
  return (
    <ValuationItem label="누적 수익률" direction={direction}>
      <Percentage ratio={ratio} format={format.returnRate} />
    </ValuationItem>
  )
}

function MaxDrawdown({ depth }: DrawdownProps) {
  const ratio = depth == null ? undefined : -depth
  return (
    <ValuationItem label="최대 낙폭 (MDD)" direction={depth ? 'down' : 'flat'}>
      <Percentage ratio={ratio} format={format.drawdown} />
    </ValuationItem>
  )
}
