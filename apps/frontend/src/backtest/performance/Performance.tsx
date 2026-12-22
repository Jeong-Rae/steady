import './Performance.css'
import { ChartTabs } from './ChartTabs'
import { CalendarDays } from 'lucide-react'
import { dateText, amount, strategies, type Conditions, type Result } from '../model'

export function Performance({ request, result }: { request: Conditions; result: Result }) {
  const { cumulativeReturn: r, finalEquity, maxDrawdown } = result
  return (
    <section className="panel summary">
      <div className="row">
        <h2>백테스트 결과</h2>
        <span className="range">
          <CalendarDays size={16} />
          {dateText(request.start)} ~ {dateText(request.end)}
        </span>
      </div>
      <div className="criteria">
        삼성전자 · {strategies[request.strategy]}{' '}
        {request.shortPeriod ? ` ${request.shortPeriod}일 / ${request.longPeriod}일` : ''} ·{' '}
        {amount(request.initialCash)}원
      </div>
      <dl aria-live="polite" aria-atomic="true">
        <div>
          <dt>누적 수익률</dt>
          <dd className={r > 0 ? 'up' : r < 0 ? 'down' : 'flat'}>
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
      <ChartTabs series={result.series} initial={request.initialCash} />
    </section>
  )
}
