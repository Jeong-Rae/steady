import type { ReactNode } from 'react'
import { Panel } from '../../Panel'
import { Money } from '../../Money'
import { Percentage } from '../../Percentage'
import { Text } from '~/Text'
import styles from './Valuation.module.css'
import type { Conditions } from '../../conditions'
import { format } from '../../format'
import type { Result } from '../../result'

type ValuationProps = { className?: string; request: Conditions; result: Result | undefined; pending: boolean }

export function Valuation({ className = '', request, result, pending }: ValuationProps) {
  const profit = result && result.finalEquity - request.initialCash
  const direction = !profit ? 'flat' : profit > 0 ? 'up' : 'down'
  return (
    <Panel className={`${styles.summary} ${className}`} title="평가가치">
      <dl aria-live="polite" aria-atomic="true">
        <InvestmentProfit value={profit} direction={direction} />
        <CumulativeReturn ratio={result?.cumulativeReturn} direction={direction} />
        <Equity value={result?.finalEquity} pending={pending} />
        <MaxDrawdown depth={result?.maxDrawdown} />
      </dl>
    </Panel>
  )
}

type ValuationItemProps = { label: string; className?: string; children: ReactNode }

function ValuationItem({ label, className, children }: ValuationItemProps) {
  return (
    <div>
      <Text as="dt" size="s" weight="medium">{label}</Text>
      <Text as="dd" size="xl" weight="bold" className={className}>{children}</Text>
    </div>
  )
}

type Direction = 'up' | 'down' | 'flat'
type ProfitProps = { value: number | undefined; direction: Direction }
type ReturnProps = { ratio: number | undefined; direction: Direction }
type EquityProps = { value: number | undefined; pending: boolean }
type DrawdownProps = { depth: number | undefined }

function InvestmentProfit({ value, direction }: ProfitProps) {
  return (
    <ValuationItem label="투자 손익" className={direction}>
      <Money value={value} format={format.profit} unitClassName={styles.unit} />
    </ValuationItem>
  )
}

function CumulativeReturn({ ratio, direction }: ReturnProps) {
  return (
    <ValuationItem label="누적 수익률" className={direction}>
      <Percentage ratio={ratio} format={format.returnRate} />
    </ValuationItem>
  )
}

function Equity({ value, pending }: EquityProps) {
  return (
    <ValuationItem label={pending ? '현재 자산' : '최종 자산'}>
      <Money value={value} format={format.equity} unitClassName={styles.unit} />
    </ValuationItem>
  )
}

function MaxDrawdown({ depth }: DrawdownProps) {
  const ratio = depth == null ? undefined : -depth
  return (
    <ValuationItem label="최대 낙폭 (MDD)" className={depth ? 'down' : 'flat'}>
      <Percentage ratio={ratio} format={format.drawdown} />
    </ValuationItem>
  )
}
