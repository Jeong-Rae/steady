import type { ReactNode } from 'react'
import { Panel } from '../../Panel'
import { Numeral } from '~/Numeral'
import { Text } from '~/Text'
import styles from './Valuation.module.css'
import type { Conditions } from '../../conditions'
import { amount } from '../../format'
import type { Result } from '../../result'

type ValuationProps = { className?: string; request: Conditions; result: Result | undefined; pending: boolean }

export function Valuation({ className = '', request, result, pending }: ValuationProps) {
  const profit = result && result.finalEquity - request.initialCash
  const r = result?.cumulativeReturn
  const direction = !profit ? 'flat' : profit > 0 ? 'up' : 'down'
  return (
    <Panel className={`${styles.summary} ${className}`} title="평가가치">
      <dl aria-live="polite" aria-atomic="true">
        <ValuationItem label="투자 손익" className={direction}>
          {profit != null ? (
            <>
              <Numeral>{profit > 0 ? '+' : ''}{amount(profit)}</Numeral>
              <span className={styles.unit}>원</span>
            </>
          ) : '-'}
        </ValuationItem>
        <ValuationItem label="누적 수익률" className={direction}>
          {r != null ? <Numeral>{r > 0 ? '+' : ''}{(r * 100).toFixed(2)}%</Numeral> : '-'}
        </ValuationItem>
        <ValuationItem label={pending ? '현재 자산' : '최종 자산'}>
          {result ? (
            <>
              <Numeral>{amount(result.finalEquity)}</Numeral>
              <span className={styles.unit}>원</span>
            </>
          ) : '-'}
        </ValuationItem>
        <ValuationItem label="최대 낙폭 (MDD)" className={result?.maxDrawdown ? 'down' : 'flat'}>
          {result ? <Numeral>{(-result.maxDrawdown * 100).toFixed(2)}%</Numeral> : '-'}
        </ValuationItem>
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
