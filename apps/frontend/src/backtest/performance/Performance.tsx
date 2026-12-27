import { Numeral } from '~/Numeral'
import './Performance.css'
import { ChartTabs } from './ChartTabs'
import { dateText, amount, strategies, type Conditions, type Result } from '../model'

type PerformanceProps = { request: Conditions; result: Result }

export function PerformanceChart({ request, result }: PerformanceProps) {
  return (
    <section className="panel performance-chart">
      <div className="row">
        <h2>
          삼성전자 <small className="numeral">{request.symbol}</small>
        </h2>
      </div>
      <div className="criteria">
        <Numeral>{dateText(request.start)}</Numeral> ~ <Numeral>{dateText(request.end)}</Numeral>
        {' · '}{strategies[request.strategy]}
        {request.shortPeriod ? (
          <>
            {' '}<Numeral>{request.shortPeriod}</Numeral>일 / <Numeral>{request.longPeriod}</Numeral>일
          </>
        ) : null}
        {' · '}<Numeral>{amount(request.initialCash)}</Numeral>원
      </div>
      <ChartTabs result={result} initial={request.initialCash} />
    </section>
  )
}

export function Valuation({ request, result, pending }: PerformanceProps & { pending: boolean }) {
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
