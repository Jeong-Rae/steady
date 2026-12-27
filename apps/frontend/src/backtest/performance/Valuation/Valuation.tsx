import { Numeral } from '~/Numeral'
import './Valuation.css'
import type { Conditions } from '../../conditions'
import { amount } from '../../format'
import type { Result } from '../../result'

type ValuationProps = { request: Conditions; result: Result; pending: boolean }

export function Valuation({ request, result, pending }: ValuationProps) {
  const { cumulativeReturn: r, finalEquity, maxDrawdown } = result
  const profit = finalEquity - request.initialCash
  const direction = profit > 0 ? 'up' : profit < 0 ? 'down' : 'flat'
  return (
    <section className="panel summary">
      <div className="row">
        <h2>평가가치</h2>
      </div>
      <dl aria-live="polite" aria-atomic="true">
        <div>
          <dt>투자 손익</dt>
          <dd className={direction}>
            <Numeral>{profit > 0 ? '+' : ''}{amount(profit)}</Numeral>
            <span className="unit">원</span>
          </dd>
        </div>
        <div>
          <dt>누적 수익률</dt>
          <dd className={direction}>
            <Numeral>{r > 0 ? '+' : ''}{(r * 100).toFixed(2)}%</Numeral>
          </dd>
        </div>
        <div>
          <dt>{pending ? '현재 자산' : '최종 자산'}</dt>
          <dd>
            <Numeral>{amount(finalEquity)}</Numeral>
            <span className="unit">원</span>
          </dd>
        </div>
        <div>
          <dt>최대 낙폭 (MDD)</dt>
          <dd className={maxDrawdown ? 'down' : 'flat'}>
            <Numeral>{(-maxDrawdown * 100).toFixed(2)}%</Numeral>
          </dd>
        </div>
      </dl>
    </section>
  )
}
