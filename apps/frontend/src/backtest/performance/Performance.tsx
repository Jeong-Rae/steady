import './Performance.css'
import { ChartTabs } from './ChartTabs'
import { CalendarDays } from 'lucide-react'
import { dateText, amount, strategies, type Conditions, type Result } from '../model'

type PerformanceProps = { request: Conditions; result: Result }

export function PerformanceChart({ request, result }: PerformanceProps) {
  return (
    <section className="panel performance-chart">
      <div className="row">
        <h2>
          삼성전자 <small>{request.symbol}</small>
        </h2>
        <span className="range">
          <CalendarDays size={16} />
          {dateText(request.start)} ~ {dateText(request.end)}
        </span>
      </div>
      <div className="criteria">
        실행 조건 · {strategies[request.strategy]}{' '}
        {request.shortPeriod ? ` ${request.shortPeriod}일 / ${request.longPeriod}일` : ''} ·{' '}
        {amount(request.initialCash)}원
      </div>
      <ChartTabs series={result.series} initial={request.initialCash} />
    </section>
  )
}

export function Valuation({ request, result }: PerformanceProps) {
  const { cumulativeReturn: r, finalEquity, maxDrawdown } = result
  const profit = finalEquity - request.initialCash
  const direction = profit > 0 ? 'up' : profit < 0 ? 'down' : 'flat'
  return (
    <section className="panel summary">
      <h2>평가가치</h2>
      <dl aria-live="polite" aria-atomic="true">
        <div>
          <dt>투자 손익</dt>
          <dd className={direction}>
            {profit > 0 ? '+' : ''}
            {amount(profit)}
            <span>원</span>
          </dd>
        </div>
        <div>
          <dt>누적 수익률</dt>
          <dd className={direction}>
            {r > 0 ? '+' : ''}
            {(r * 100).toFixed(2)}%
          </dd>
        </div>
        <div>
          <dt>최종 자산</dt>
          <dd>
            {amount(finalEquity)}
            <span>원</span>
          </dd>
        </div>
        <div>
          <dt>최대 낙폭 (MDD)</dt>
          <dd className={maxDrawdown ? 'down' : 'flat'}>{(-maxDrawdown * 100).toFixed(2)}%</dd>
        </div>
      </dl>
    </section>
  )
}
