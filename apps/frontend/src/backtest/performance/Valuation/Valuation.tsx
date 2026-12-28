import { Panel } from '../../Panel'
import { Numeral } from '~/Numeral'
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
        <div>
          <dt>투자 손익</dt>
          <dd className={direction}>
            {profit != null ? (
              <>
                <Numeral>{profit > 0 ? '+' : ''}{amount(profit)}</Numeral>
                <span className={styles.unit}>원</span>
              </>
            ) : '-'}
          </dd>
        </div>
        <div>
          <dt>누적 수익률</dt>
          <dd className={direction}>
            {r != null ? <Numeral>{r > 0 ? '+' : ''}{(r * 100).toFixed(2)}%</Numeral> : '-'}
          </dd>
        </div>
        <div>
          <dt>{pending ? '현재 자산' : '최종 자산'}</dt>
          <dd>
            {result ? (
              <>
                <Numeral>{amount(result.finalEquity)}</Numeral>
                <span className={styles.unit}>원</span>
              </>
            ) : '-'}
          </dd>
        </div>
        <div>
          <dt>최대 낙폭 (MDD)</dt>
          <dd className={result?.maxDrawdown ? 'down' : 'flat'}>
            {result ? <Numeral>{(-result.maxDrawdown * 100).toFixed(2)}%</Numeral> : '-'}
          </dd>
        </div>
      </dl>
    </Panel>
  )
}
